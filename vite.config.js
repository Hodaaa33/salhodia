import { defineConfig, loadEnv } from "vite";
import { labReportHandler } from "./server/labReport.mjs";

// While developing, "npm run dev" also answers /api/lab-report
// (the same code as server/index.mjs), so one command runs everything.
// The API key is read from server/.env and never sent to the browser.
export default defineConfig(({ mode }) => {
  const serverEnv = loadEnv(mode, "server", "");
  return {
    plugins: [
      {
        name: "salhodia-api",
        configureServer(server) {
          server.middlewares.use("/api/lab-report", labReportHandler(() => serverEnv.ANTHROPIC_API_KEY));
        },
      },
    ],
  };
});
