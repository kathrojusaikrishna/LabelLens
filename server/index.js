import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import scans from "./routes/scans.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/scans", scans);
app.use((err, _req, res, _next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Something went wrong" });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(process.env.PORT || 5001, () => console.log("LabelLens API ready"));
