import Task from "../models/Task.js";

// --- 1. PRIORITY DETECTION ---
export const detectPriority = (title, description = "") => {
  const text = `${title} ${description}`.toLowerCase();

  // High Priority Keywords
  if (text.match(/\b(bill|urgent|emergency|asap|deadline|fix|leak)\b/)) {
    return "high";
  }
  // Medium Priority Keywords
  if (text.match(/\b(clean|buy|groceries|organize|wash|sweep|mop)\b/)) {
    return "medium";
  }
  // Default Fallback
  return "low";
};

// --- 2. RECURRING TASK DETECTION ---
export const detectRecurringPattern = async (homeId) => {
  const tasks = await Task.find({ home: homeId, status: "completed" }).sort({
    completedAt: 1,
  });
  const groupedTasks = {};

  tasks.forEach((t) => {
    const title = t.title.toLowerCase().trim();
    if (!groupedTasks[title]) groupedTasks[title] = [];
    groupedTasks[title].push(new Date(t.completedAt).getTime());
  });

  const suggestions = [];

  for (const [title, dates] of Object.entries(groupedTasks)) {
    if (dates.length >= 2) {
      let totalDiff = 0;
      for (let i = 1; i < dates.length; i++) {
        totalDiff += dates[i] - dates[i - 1];
      }

      const avgDiffMs = totalDiff / (dates.length - 1);
      const avgDays = avgDiffMs / (1000 * 60 * 60 * 24);

      let pattern = null;
      if (avgDays > 0.8 && avgDays <= 1.5) pattern = "daily";
      else if (avgDays >= 6 && avgDays <= 8) pattern = "weekly";
      else if (avgDays >= 13 && avgDays <= 15) pattern = "bi-weekly";
      else if (avgDays >= 28 && avgDays <= 32) pattern = "monthly";

      if (pattern) {
        suggestions.push({
          title: title.charAt(0).toUpperCase() + title.slice(1),
          pattern,
          avgDaysBetween: Math.round(avgDays),
          confidence: dates.length > 3 ? "High" : "Medium",
        });
      }
    }
  }
  return suggestions;
};

// --- 3. WORKLOAD BALANCING ---
export const analyzeWorkload = async (homeId) => {
  // Fetch all completed tasks that were actually assigned to someone
  const tasks = await Task.find({
    home: homeId,
    status: "completed",
    assignedTo: { $ne: null },
  }).populate("assignedTo", "name");

  const totalCompleted = tasks.length;
  if (totalCompleted === 0)
    return {
      isImbalanced: false,
      insight: "Not enough data to calculate workload.",
      details: [],
    };

  // Count how many tasks each user has completed
  const userCounts = {};
  tasks.forEach((t) => {
    const userName = t.assignedTo.name;
    userCounts[userName] = (userCounts[userName] || 0) + 1;
  });

  let isImbalanced = false;
  let heavilyBurdenedUser = null;
  const details = [];

  // Calculate percentages
  for (const [name, count] of Object.entries(userCounts)) {
    const percentage = (count / totalCompleted) * 100;

    // Flag if someone is doing more than 60% of the work
    if (percentage > 60) {
      isImbalanced = true;
      heavilyBurdenedUser = name;
    }
    details.push({ name, count, percentage: Math.round(percentage) });
  }

  // Sort by who is doing the most work
  details.sort((a, b) => b.percentage - a.percentage);

  let insight =
    "Workload is currently reasonably balanced among household members.";
  if (isImbalanced) {
    insight = `⚠️ Workload Imbalance Detected: ${heavilyBurdenedUser} is carrying over 60% of the completed tasks. Consider redistributing upcoming chores to prevent burnout.`;
  }

  return {
    isImbalanced,
    insight,
    details,
  };
};

// --- 4. PRIORITY ALERTS ---
export const getPriorityAlerts = async (homeId) => {
  const alerts = [];

  // Check for a pile-up of high-priority tasks
  const highPriorityTasks = await Task.find({
    home: homeId,
    status: "pending",
    priority: "high",
  });
  if (highPriorityTasks.length >= 3) {
    alerts.push(
      `🚨 You have ${highPriorityTasks.length} pending high-priority tasks. Consider tackling these first!`,
    );
  } else if (highPriorityTasks.length > 0) {
    alerts.push(
      `You have ${highPriorityTasks.length} high-priority task(s) on your radar.`,
    );
  }

  // Check for overdue tasks
  const overdueTasks = await Task.find({
    home: homeId,
    status: "pending",
    scheduledTime: { $lt: new Date() },
  });

  if (overdueTasks.length > 0) {
    alerts.push(
      `⚠️ You have ${overdueTasks.length} task(s) past their scheduled time.`,
    );
  }

  return alerts;
};
