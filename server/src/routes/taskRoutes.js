import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = express.Router();

function pickTaskFields(body) {
  const allowed = ["title", "description", "priority", "status", "dueDate"];
  const picked = {};
  for (const key of allowed) {
    if (body[key] !== undefined) {
      picked[key] = body[key];
    }
  }
  return picked;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function handleError(res, error) {
  if (error.name === "ValidationError") {
    const firstMessage = Object.values(error.errors)[0]?.message || "Invalid task data";
    return res.status(400).json({ message: firstMessage });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid task ID" });
  }
  console.error("Task API error:", error.message);
  return res.status(500).json({ message: "Internal server error" });
}

// GET /api/tasks (supports optional ?status=Pending&priority=High&q=express)
router.get("/", async (req, res) => {
  try {
    const filter = {};
    const { status, priority, q } = req.query;

    if (status && status !== "All") {
      filter.status = status;
    }
    if (priority && priority !== "All") {
      filter.priority = priority;
    }
    if (q && String(q).trim()) {
      const pattern = new RegExp(escapeRegex(String(q).trim()), "i");
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (error) {
    return handleError(res, error);
  }
});

// GET /api/tasks/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.json(task);
  } catch (error) {
    return handleError(res, error);
  }
});

// POST /api/tasks
router.post("/", async (req, res) => {
  try {
    const data = pickTaskFields(req.body ?? {});
    const task = await Task.create(data);
    return res.status(201).json(task);
  } catch (error) {
    return handleError(res, error);
  }
});

// PATCH /api/tasks/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const updates = pickTaskFields(req.body ?? {});
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields provided to update" });
    }

    const task = await Task.findByIdAndUpdate(id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.json(task);
  } catch (error) {
    return handleError(res, error);
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.json({ message: "Task deleted", id: deleted._id });
  } catch (error) {
    return handleError(res, error);
  }
});

export default router;