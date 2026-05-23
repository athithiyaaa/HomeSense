import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Please add a task title"] },
    description: { type: String },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    home: { type: mongoose.Schema.Types.ObjectId, ref: "Home", required: true },
    scheduledTime: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    location: { type: String, default: "General" },
    effortLevel: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    // --- NEW FIELD FOR AUTOMATION ---
    recurrencePattern: {
      type: String,
      enum: ["none", "daily", "weekly", "bi-weekly", "monthly"],
      default: "none",
    },
  },
  { timestamps: true },
);

const Task = mongoose.model("Task", taskSchema);
export default Task;
