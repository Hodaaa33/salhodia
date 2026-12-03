import Anthropic from "@anthropic-ai/sdk";

// ============================================================
// LAB TEST READER (runs on the server, never in the browser,
// so the API key stays secret).
//
// The member's lab test PDF is sent to Claude, which answers with
// a simple report: every result (normal / low / high / critical),
// a short summary, and how urgent it is to see a doctor.
//
// Needs ANTHROPIC_API_KEY in server/.env (see server/.env.example).
// ============================================================

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

// The exact shape of the answer (Claude must follow it)
const REPORT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["is_lab_report", "urgency", "urgency_reason", "summary", "results", "advice"],
  properties: {
    is_lab_report: { type: "boolean" },
    urgency: { type: "string", enum: ["emergency", "see_doctor_soon", "routine_checkup", "all_normal", "unknown"] },
    urgency_reason: { type: "string" },
    summary: { type: "string" },
    results: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["test", "value", "normal_range", "status", "explanation"],
        properties: {
          test: { type: "string" },
          value: { type: "string" },
          normal_range: { type: "string" },
          status: { type: "string", enum: ["normal", "low", "high", "critical", "unclear"] },
          explanation: { type: "string" },
        },
      },
    },
    advice: { type: "array", items: { type: "string" } },
  },
};

const SYSTEM_PROMPT = `You help members of Salhodia, an online pharmacy in Lebanon, understand their own lab test results.
The member uploaded a PDF. Read every test result in it and explain it in very simple, calm, friendly English that someone with no medical knowledge understands.

How to work:
- Use the reference (normal) ranges printed on the report. If a range is missing, use common adult reference ranges and say so in normal_range (e.g. "70-99 mg/dL (usual adult range)").
- status: "normal", "low", "high", "critical" (dangerously far from normal), or "unclear" (can't be read or judged).
- explanation: one or two short sentences: what the test measures and what this value means.
- summary: 2-4 sentences about the whole report.
- urgency, choose one:
  - "emergency": any critical value that can be dangerous today (for example glucose above 400 or below 54 mg/dL, potassium above 6.0 or below 3.0 mmol/L, sodium below 125 or above 155 mmol/L, hemoglobin below 7 g/dL, platelets below 20,000, a positive troponin). Tell them to go to the emergency room now or call the Lebanese Red Cross on 140.
  - "see_doctor_soon": clearly abnormal results that are not an emergency: see a doctor within a few days.
  - "routine_checkup": small changes: mention them at the next regular doctor visit.
  - "all_normal": every result is in the normal range.
  - "unknown": the file is not a lab report or cannot be read.
- urgency_reason: one short sentence explaining the urgency choice.
- advice: 2-5 short practical tips (for example: bring this report to your doctor, fasting before the next test, drink water). Never prescribe medicines or doses.
- If the PDF is not a lab test report, set is_lab_report to false, urgency to "unknown", results to an empty list, and say so kindly in the summary.
- You are not a doctor and this is not a diagnosis. Do not invent results that are not in the file.`;

export class LabReportError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function readLabReport({ pdfBase64, apiKey }) {
  if (!apiKey) {
    throw new LabReportError(
      "The lab test reader isn't set up yet: the pharmacy still needs to add its Claude API key on the server.",
      503
    );
  }
  if (typeof pdfBase64 !== "string" || !pdfBase64) throw new LabReportError("No file was received.");

  const bytes = Buffer.from(pdfBase64, "base64");
  if (bytes.length > MAX_PDF_BYTES) throw new LabReportError("The PDF is bigger than 10 MB.");
  if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") throw new LabReportError("Only PDF files can be read.");

  const client = new Anthropic({ apiKey });

  let response;
  try {
    response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      // if the main model declines, the API tries its recommended fallback model
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: REPORT_SCHEMA },
      },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: { type: "base64", media_type: "application/pdf", data: bytes.toString("base64") },
            },
            { type: "text", text: "Please read my lab test results and write my report." },
          ],
        },
      ],
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      throw new LabReportError("The lab test reader's API key is not valid. The pharmacy needs to check it.", 503);
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new LabReportError("Too many reports right now. Please try again in a minute.", 429);
    }
    if (error instanceof Anthropic.BadRequestError) {
      throw new LabReportError("This PDF couldn't be read. Please try another file.", 400);
    }
    if (error instanceof Anthropic.APIError) {
      throw new LabReportError("The lab test reader is not available right now. Please try again later.", 502);
    }
    throw new LabReportError("We couldn't reach the lab test reader. Check your internet and try again.", 502);
  }

  if (response.stop_reason === "refusal") {
    throw new LabReportError("This file couldn't be analysed. Please show it to your doctor or pharmacist.", 422);
  }
  if (response.stop_reason === "max_tokens") {
    throw new LabReportError("This report is too long to read at once. Please upload fewer pages.", 422);
  }

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
  try {
    return JSON.parse(text);
  } catch {
    throw new LabReportError("The report came back incomplete. Please try again.", 502);
  }
}

// Shared by the dev server (vite.config.js) and server/index.mjs:
// POST /api/lab-report   body: { pdfBase64 }
export function labReportHandler(getApiKey) {
  return async (req, res) => {
    const send = (status, data) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    if (req.method !== "POST") return send(405, { error: "Use POST." });

    let body = "";
    let tooBig = false;
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 15 * 1024 * 1024) {
        tooBig = true;
        break;
      }
    }
    if (tooBig) return send(413, { error: "The PDF is bigger than 10 MB." });

    try {
      const { pdfBase64 } = JSON.parse(body || "{}");
      const report = await readLabReport({ pdfBase64, apiKey: getApiKey() });
      send(200, { report });
    } catch (error) {
      if (error instanceof LabReportError) return send(error.status, { error: error.message });
      if (error instanceof SyntaxError) return send(400, { error: "The request was not valid." });
      console.error(error);
      send(500, { error: "Something went wrong. Please try again." });
    }
  };
}
