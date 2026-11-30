const express = require("express");
const pool = require("../db");
const router = express.Router();

// GET /api/tasks - list all tasks
router.get("/", async (req, res, next) => {
  try {
    const [tasks] = await pool.query(
      "SELECT id, title, completed, created_at FROM tasks ORDER BY created_at DESC"
    );
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

// POST /api/tasks - create a task
router.post("/", async (req, res, next) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (!title || title.length > 200) {
      return res.status(400).json({ error: "Task title must be between 1 and 200 characters" });
    }

    const [result] = await pool.execute(
      "INSERT INTO tasks (title) VALUES (?)",
      [title]
    );
    const [rows] = await pool.execute(
      "SELECT id, title, completed, created_at FROM tasks WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ task: rows[0] });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/tasks/:id - update completion status
router.patch("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || typeof req.body.completed !== "boolean") {
      return res.status(400).json({ error: "A valid task ID and boolean completed value are required" });
    }

    const [result] = await pool.execute(
      "UPDATE tasks SET completed = ? WHERE id = ?",
      [req.body.completed, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const [rows] = await pool.execute(
      "SELECT id, title, completed, created_at FROM tasks WHERE id = ?",
      [id]
    );
    res.json({ task: rows[0] });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tasks/:id - delete a task
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "Invalid task ID" });
    }

    const [result] = await pool.execute("DELETE FROM tasks WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
