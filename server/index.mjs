import http from "node:http";
import { labReportHandler } from "./labReport.mjs";

// ============================================================
// Small server for the real website (after "npm run build").
// Start it with:  npm run server
// It answers POST /api/lab-report. Later (step 3) it can also
// serve orders, accounts and prescriptions from PostgreSQL.
// ============================================================

const PORT = Number(process.env.PORT) || 5181;
const handleLabReport = labReportHandler(() => process.env.ANTHROPIC_API_KEY);

http
  .createServer((req, res) => {
    if (req.url === "/api/lab-report") return handleLabReport(req, res);
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Not found" }));
  })
  .listen(PORT, () => console.log(`Salhodia server on http://localhost:${PORT}`));
