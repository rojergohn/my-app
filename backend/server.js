const express = require("express");
const pool = require("./db");
const taskRoutes = require("./routes/tasks");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "taskflow-backend" });
});

app.get("/ready", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ready", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "not-ready", database: "unavailable" });
  }
});

app.use("/api/tasks", taskRoutes);

app.use((err, req, res, next) => {
  console.error("Unhandled application error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TaskFlow API listening on port ${PORT}`);
});
