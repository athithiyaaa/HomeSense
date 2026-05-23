import express from "express";
import {
  createTask,
  getTasks,
  getCalendarTasks,
  getTaskConflicts,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Standard CRUD endpoints
router.route("/").get(getTasks).post(createTask);

// MUST be placed before the /:id route!
router.get("/calendar", getCalendarTasks);
router.get("/conflicts", getTaskConflicts);

// ID-specific endpoints
router.route("/:id").put(updateTask).delete(deleteTask);

export default router;
