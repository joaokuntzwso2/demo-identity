import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { healthRouter } from "./routes/health.js";
import { apiRouter } from "./routes/api.js";

const app = express();
app.disable("x-powered-by");

app.use(
  cors({
    origin: config.corsOrigin,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type", "Accept"],
    credentials: false
  })
);

app.use(express.json());
app.use(healthRouter);
app.use(apiRouter);

app.get("/", (_req, res) => {
  res.type("text").send(
    [
      "Marketplace Protected API",
      "",
      "Endpoints:",
      "  GET /health",
      "  GET /api/me (Bearer JWT required)",
      "  GET /api/admin (Bearer JWT + admin role required)"
    ].join("\n")
  );
});

app.listen(config.port, "0.0.0.0", () => {
  console.log(`API listening on http://localhost:${config.port}`);
});