import Task from "../models/Task.js";
import mongoose from "mongoose";

// @desc    Get weekly/monthly productivity summary
// @route   GET /api/analytics/summary
// @access  Private
export const getSummary = async (req, res) => {
  try {
    if (!req.user.home) {
      return res
        .status(403)
        .json({ message: "You must join a household to view analytics." });
    }

    const homeId = new mongoose.Types.ObjectId(req.user.home);
    const days = req.query.timeframe === "monthly" ? 30 : 7;
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    // --- MONGODB AGGREGATION PIPELINE ---
    const stats = await Task.aggregate([
      {
        $match: {
          home: homeId,
          createdAt: { $gte: dateLimit },
        },
      },
      {
        $facet: {
          // Pipeline A: Total Completed & Average Time
          completionStats: [
            { $match: { status: "completed" } },
            {
              $group: {
                _id: null,
                totalCompleted: { $sum: 1 },
                avgCompletionTimeMs: {
                  $avg: { $subtract: ["$completedAt", "$createdAt"] },
                },
              },
            },
          ],
          // Pipeline B: Most Active User
          mostActiveUser: [
            { $match: { status: "completed", assignedTo: { $ne: null } } },
            {
              $group: {
                _id: "$assignedTo",
                completedCount: { $sum: 1 },
              },
            },
            { $sort: { completedCount: -1 } },
            { $limit: 1 },
            {
              $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "userDetails",
              },
            },
            { $unwind: "$userDetails" },
          ],
          // Pipeline C: Most Delayed Tasks
          mostDelayedTasks: [
            { $match: { status: "completed" } },
            {
              $project: {
                title: 1,
                timeTakenMs: { $subtract: ["$completedAt", "$createdAt"] },
              },
            },
            { $sort: { timeTakenMs: -1 } },
            { $limit: 5 },
          ],
          // Pipeline D: REAL CHART DATA (Group by Day of Week)
          activityChart: [
            { $match: { status: "completed", completedAt: { $ne: null } } },
            {
              $group: {
                // $dayOfWeek returns 1 (Sun) to 7 (Sat)
                _id: { $dayOfWeek: "$completedAt" },
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const result = stats[0];

    const totalCompleted = result.completionStats[0]?.totalCompleted || 0;

    const avgTimeMs = result.completionStats[0]?.avgCompletionTimeMs || 0;
    const avgCompletionHours = (avgTimeMs / (1000 * 60 * 60)).toFixed(1);

    const mostActive = result.mostActiveUser[0]
      ? {
          name: result.mostActiveUser[0].userDetails.name,
          tasksCompleted: result.mostActiveUser[0].completedCount,
        }
      : null;

    const delayedTasks = result.mostDelayedTasks.map((task) => ({
      _id: task._id,
      title: task.title,
      hoursTaken: (task.timeTakenMs / (1000 * 60 * 60)).toFixed(1),
    }));

    // --- FORMAT CHART DATA FOR REACT ---
    // Create an empty week structure so days with 0 tasks still show up on the chart
    const chartData = [
      { day: "Mon", count: 0 },
      { day: "Tue", count: 0 },
      { day: "Wed", count: 0 },
      { day: "Thu", count: 0 },
      { day: "Fri", count: 0 },
      { day: "Sat", count: 0 },
      { day: "Sun", count: 0 },
    ];

    // Map MongoDB's number (1=Sun, 2=Mon) to our array
    const dayMap = {
      2: "Mon",
      3: "Tue",
      4: "Wed",
      5: "Thu",
      6: "Fri",
      7: "Sat",
      1: "Sun",
    };

    if (result.activityChart) {
      result.activityChart.forEach((item) => {
        const dayName = dayMap[item._id];
        const dayIndex = chartData.findIndex((d) => d.day === dayName);
        if (dayIndex !== -1) {
          chartData[dayIndex].count = item.count;
        }
      });
    }

    res.status(200).json({
      timeframe: req.query.timeframe || "weekly",
      totalCompleted,
      avgCompletionHours,
      mostActiveUser: mostActive,
      mostDelayedTasks: delayedTasks,
      activityChart: chartData, // Send the real chart data!
    });
  } catch (error) {
    console.error("Analytics Error:", error.message);
    res.status(500).json({ message: "Server error while fetching analytics" });
  }
};
