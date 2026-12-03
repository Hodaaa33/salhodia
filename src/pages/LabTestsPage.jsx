import React, { useRef, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  ChevronRight,
  FileText,
  FlaskConical,
  Lock,
  Phone,
  Printer,
  RotateCcw,
  Stethoscope,
  Upload,
  X,
} from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { analyzeLabTest } from "../services/api.js";

const MAX_MB = 10;

// How each urgency level looks and what it tells the member (rule 1 — clarity)
const URGENCY = {
  emergency: {
    tone: "red",
    title: "Go to the emergency room now",
    text: "Some results are dangerously far from normal. Go to the nearest emergency room or call the Red Cross.",
  },
  see_doctor_soon: {
    tone: "orange",
    title: "See a doctor in the next few days",
    text: "Some results are outside the normal range. Book a visit with your doctor soon and bring this report.",
  },
  routine_checkup: {
    tone: "yellow",
    title: "Mention it at your next check-up",
    text: "A few results are slightly outside the normal range. It's not urgent.",
  },
  all_normal: {
    tone: "green",
    title: "Your results look normal",
    text: "All the results we found are inside the normal range.",
  },
  unknown: {
    tone: "grey",
    title: "We couldn't judge this file",
    text: "Please check that you uploaded your lab test results.",
  },
};

const STATUS_LABEL = { normal: "Normal", low: "Low", high: "High", critical: "Critical", unclear: "Unclear" };

// ============================================================
// LAB TESTS page — a benefit for members only:
//   not signed in → explains the benefit + Sign in / Register
//   signed in     → upload a PDF → Claude reads it → simple report
//                   with an urgency level (see a doctor or not)
// ============================================================
export default function LabTestsPage() {
  const { member, setAuthOpen } = useStore();
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | reading | done | failed
  const [report, setReport] = useState(null);
  const [failMessage, setFailMessage] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  // Rule 1 — clarity: only PDFs, at most 10 MB, said before it fails
  const choose = (picked) => {
    if (!picked) return;
    const isPdf = picked.type === "application/pdf" || /\.pdf$/i.test(picked.name);
    if (!isPdf) return setFileError("Only PDF files can be read. Please choose the PDF your lab sent you.");
    if (picked.size > MAX_MB * 1024 * 1024) return setFileError(`This PDF is bigger than ${MAX_MB} MB.`);
    setFileError("");
    setFile(picked);
    setReport(null);
    setStatus("idle");
  };

  const read = async () => {
    setStatus("reading");
    setFailMessage("");
    try {
      setReport(await analyzeLabTest(file));
      setStatus("done");
    } catch (err) {
      setFailMessage(err.message);
      setStatus("failed");
    }
  };

  const startOver = () => {
    setFile(null);
    setReport(null);
    setStatus("idle");
    setFileError("");
  };

  return (
    <section className="listing-page lab-page">
      {/* ---- Title banner (same style as the other pages) ---- */}
      <div className="page-hero cat-lab-tests">
        <div className="container page-hero-inner">
          <div className="page-hero-text">
            <nav className="breadcrumb" aria-label="You are here">
              <a href="#/">Home</a>
              <ChevronRight size={14} />
              <span aria-current="page">Lab Tests</span>
            </nav>
            <h1>Lab Tests</h1>
            <p>Upload your lab test results (PDF) and get a simple explanation in seconds — and whether you should see a doctor.</p>
            <span className="page-hero-count">Members only · free</span>
          </div>
          <span className="page-hero-icon" aria-hidden="true">
            <FlaskConical size={64} strokeWidth={1.5} />
          </span>
        </div>
      </div>

      <div className="container lab-wrap">
        {!member ? (
          /* ---- not signed in ---- */
          <div className="lab-card lab-locked">
            <span className="lab-lock" aria-hidden="true">
              <Lock size={26} />
            </span>
            <h2>A free benefit for Salhodia members</h2>
            <p>Sign in or create a free account to upload your lab test results and read them in simple words.</p>
            <ul className="lab-steps">
              <li><span>1</span> Upload the PDF your lab sent you</li>
              <li><span>2</span> We explain every result: normal, low or high</li>
              <li><span>3</span> We tell you if you should see a doctor, and how soon</li>
            </ul>
            <button type="button" className="btn-primary inline" onClick={() => setAuthOpen(true)}>
              Sign in / Register
            </button>
          </div>
        ) : status === "done" && report ? (
          <LabReport report={report} fileName={file?.name} onAgain={startOver} />
        ) : (
          /* ---- upload ---- */
          <div className="lab-card">
            <h2>Upload your lab test</h2>
            <p className="lab-muted">PDF only · up to {MAX_MB} MB · one report at a time</p>

            {!file ? (
              <div
                className={`lab-drop ${dragOver ? "over" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  choose(e.dataTransfer.files?.[0]);
                }}
              >
                <Upload size={30} aria-hidden="true" />
                <strong>Drag your PDF here</strong>
                <span>or</span>
                <button type="button" className="btn-primary inline" onClick={() => inputRef.current?.click()}>
                  <FileText size={16} /> Choose PDF
                </button>
              </div>
            ) : (
              <div className="lab-file">
                <span className="rx-file-icon" aria-hidden="true">
                  <FileText size={22} />
                </span>
                <div className="rx-file-info">
                  <strong>{file.name}</strong>
                  <span>{(file.size / 1024 / 1024).toFixed(1)} MB · PDF</span>
                </div>
                {status !== "reading" && (
                  <button type="button" className="link-btn danger" onClick={startOver} aria-label="Remove file">
                    <X size={16} /> Remove
                  </button>
                )}
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              hidden
              onChange={(e) => {
                choose(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {fileError && (
              <p className="field-error lab-error" role="alert">
                <CircleAlert size={14} /> {fileError}
              </p>
            )}

            {status === "failed" && (
              <p className="form-note" role="alert">
                {failMessage}
              </p>
            )}

            {file && (
              <button type="button" className="btn-primary lab-go" disabled={status === "reading"} onClick={read}>
                {status === "reading" ? (
                  <>
                    <span className="lab-spinner" aria-hidden="true" /> Reading your results… (up to a minute)
                  </>
                ) : status === "failed" ? (
                  <>
                    <RotateCcw size={16} /> Try again
                  </>
                ) : (
                  <>
                    <FlaskConical size={16} /> Read my results
                  </>
                )}
              </button>
            )}

            <p className="lab-privacy">
              Your PDF is only used to write your report; we don't keep it. This is not a medical diagnosis.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

// ---- The report shown after reading ----
function LabReport({ report, fileName, onAgain }) {
  const level = URGENCY[report.urgency] || URGENCY.unknown;
  return (
    <div className="lab-report">
      <div className={`lab-urgency ${level.tone}`} role="status">
        <span className="lab-urgency-icon" aria-hidden="true">
          {report.urgency === "all_normal" ? <CircleCheck size={26} /> : report.urgency === "emergency" ? <CircleAlert size={26} /> : <Stethoscope size={26} />}
        </span>
        <div>
          <h2>{level.title}</h2>
          <p>{report.urgency_reason || level.text}</p>
          {report.urgency === "emergency" && (
            <a className="lab-call" href="tel:140">
              <Phone size={16} /> Call the Red Cross: 140
            </a>
          )}
        </div>
      </div>

      <div className="lab-card">
        <h3>Summary</h3>
        {fileName && <p className="lab-muted">From: {fileName}</p>}
        <p>{report.summary}</p>
      </div>

      {report.results?.length > 0 && (
        <div className="lab-card">
          <h3>Your results ({report.results.length})</h3>
          <div className="lab-results">
            {report.results.map((r, i) => (
              <div className={`lab-result ${r.status}`} key={`${r.test}-${i}`}>
                <div className="lab-result-top">
                  <strong>{r.test}</strong>
                  <span className={`lab-chip ${r.status}`}>{STATUS_LABEL[r.status] || r.status}</span>
                </div>
                <div className="lab-result-values">
                  <span>
                    Your value: <b>{r.value}</b>
                  </span>
                  <span>Normal: {r.normal_range}</span>
                </div>
                <p>{r.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {report.advice?.length > 0 && (
        <div className="lab-card">
          <h3>What you can do</h3>
          <ul className="lab-advice">
            {report.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="lab-privacy">
        This report was written automatically to help you understand your results. It is not a diagnosis — always
        follow your doctor's advice. If you feel very unwell, call 140 or go to the emergency room.
      </p>

      <div className="btn-row lab-actions">
        <button type="button" className="btn-ghost" onClick={() => window.print()}>
          <Printer size={16} /> Print
        </button>
        <button type="button" className="btn-primary" onClick={onAgain}>
          <Upload size={16} /> Read another test
        </button>
      </div>
    </div>
  );
}
