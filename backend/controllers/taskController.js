import Task from "../models/Task.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import { detectPriority } from "../utils/aiLogic.js";

export const createTask = async (req, res) => {
  try {
    if (!req.user.home)
      return res
        .status(403)
        .json({ message: "You must join a home to create tasks." });

    let finalPriority = req.body.priority;
    if (!finalPriority || finalPriority === "auto") {
      finalPriority = detectPriority(req.body.title, req.body.description);
    }

    const taskData = {
      ...req.body,
      priority: finalPriority,
      home: req.user.home,
    };
    const task = await Task.create(taskData);
    res.status(201).json(task);
  } catch (error) {
    console.error("Create Task Error:", error.message);
    res.status(500).json({ message: "Server error while creating task" });
  }
};

export const getTasks = async (req, res) => {
  try {
    if (!req.user.home)
      return res
        .status(403)
        .json({ message: "You must join a home to view tasks." });

    let query = { home: req.user.home };
    if (req.query.status && req.query.status !== "all")
      query.status = req.query.status;
    if (req.query.priority && req.query.priority !== "all")
      query.priority = req.query.priority;
    if (req.query.assignedTo && req.query.assignedTo !== "all") {
      query.assignedTo =
        req.query.assignedTo === "unassigned" ? null : req.query.assignedTo;
    }

    const tasks = await Task.find(query)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    console.error("Get Tasks Error:", error.message);
    res.status(500).json({ message: "Server error while fetching tasks" });
  }
};

export const getCalendarTasks = async (req, res) => {
  try {
    if (!req.user.home)
      return res
        .status(403)
        .json({ message: "You must join a home to view the calendar." });

    const { startDate, endDate } = req.query;
    if (!startDate || !endDate)
      return res
        .status(400)
        .json({ message: "Please provide both startDate and endDate." });

    const tasks = await Task.find({
      home: req.user.home,
      scheduledTime: { $gte: new Date(startDate), $lte: new Date(endDate) },
    })
      .populate("assignedTo", "name")
      .sort({ scheduledTime: 1 });

    res.status(200).json(tasks);
  } catch (error) {
    console.error("Calendar Tasks Error:", error.message);
    res
      .status(500)
      .json({ message: "Server error while fetching calendar tasks" });
  }
};

export const getTaskConflicts = async (req, res) => {
  try {
    if (!req.user.home)
      return res
        .status(403)
        .json({ message: "You must join a home to view conflicts." });

    const homeId = new mongoose.Types.ObjectId(req.user.home);
    const conflicts = await Task.aggregate([
      {
        $match: {
          home: homeId,
          status: { $ne: "completed" },
          effortLevel: "high",
          scheduledTime: { $ne: null },
          location: { $ne: null, $ne: "" },
        },
      },
      {
        $group: {
          _id: { scheduledTime: "$scheduledTime", location: "$location" },
          conflictingTasks: {
            $push: { _id: "$_id", title: "$title", assignedTo: "$assignedTo" },
          },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ]);

    const formattedConflicts = conflicts.map((conflict) => ({
      scheduledTime: conflict._id.scheduledTime,
      location: conflict._id.location,
      tasks: conflict.conflictingTasks,
      suggestion: `⚠️ Bottleneck Warning: Multiple high-effort tasks are scheduled in the ${conflict._id.location} at the exact same time. Consider staggering these tasks or delegating to prevent burnout.`,
    }));

    res.status(200).json(formattedConflicts);
  } catch (error) {
    console.error("Conflict Detection Error:", error.message);
    res.status(500).json({ message: "Server error while detecting conflicts" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.home.toString() !== req.user.home.toString())
      return res.status(401).json({ message: "Not authorized" });

    if (req.body.status === "completed" && task.status !== "completed") {
      req.body.completedAt = Date.now();
      const userToReward = task.assignedTo ? task.assignedTo : req.user._id;

      let points = 0;
      if (task.priority === "high") points = 20;
      else if (task.priority === "medium") points = 10;
      else if (task.priority === "low") points = 5;

      const hoursSinceCreation =
        (Date.now() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60);
      if (hoursSinceCreation <= 24) points += 5;

      await User.findByIdAndUpdate(userToReward, {
        $inc: { karmaPoints: points },
      });

      // --- 🔁 THE RECURRING TASK GENERATOR ---
      if (task.recurrencePattern && task.recurrencePattern !== "none") {
        const nextDate = new Date();
        if (task.recurrencePattern === "daily")
          nextDate.setDate(nextDate.getDate() + 1);
        if (task.recurrencePattern === "weekly")
          nextDate.setDate(nextDate.getDate() + 7);
        if (task.recurrencePattern === "bi-weekly")
          nextDate.setDate(nextDate.getDate() + 14);
        if (task.recurrencePattern === "monthly")
          nextDate.setMonth(nextDate.getMonth() + 1);

        await Task.create({
          title: task.title,
          description: task.description,
          priority: task.priority,
          assignedTo: task.assignedTo,
          home: task.home,
          location: task.location,
          effortLevel: task.effortLevel,
          recurrencePattern: task.recurrencePattern,
          scheduledTime: nextDate,
        });
      }
      // ----------------------------------------

      const io = req.app.get("io");
      if (io) io.to(task.home.toString()).emit("leaderboardUpdated");
    } else if (req.body.status === "pending" && task.status === "completed") {
      req.body.completedAt = null;
      const userToDeduct = task.assignedTo ? task.assignedTo : req.user._id;

      let pointsToDeduct = 0;
      if (task.priority === "high") pointsToDeduct = 20;
      else if (task.priority === "medium") pointsToDeduct = 10;
      else if (task.priority === "low") pointsToDeduct = 5;

      const hoursSinceCreation =
        (new Date(task.completedAt).getTime() -
          new Date(task.createdAt).getTime()) /
        (1000 * 60 * 60);
      if (hoursSinceCreation <= 24) pointsToDeduct += 5;

      await User.findByIdAndUpdate(userToDeduct, {
        $inc: { karmaPoints: -pointsToDeduct },
      });

      const io = req.app.get("io");
      if (io) io.to(task.home.toString()).emit("leaderboardUpdated");
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("assignedTo", "name");
    res.status(200).json(updatedTask);
  } catch (error) {
    console.error("Update Task Error:", error.message);
    res.status(500).json({ message: "Server error while updating task" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.home.toString() !== req.user.home.toString())
      return res.status(401).json({ message: "Not authorized" });

    await task.deleteOne();
    res.status(200).json({ message: "Task removed", id: req.params.id });
  } catch (error) {
    console.error("Delete Task Error:", error.message);
    res.status(500).json({ message: "Server error while deleting task" });
  }
};
