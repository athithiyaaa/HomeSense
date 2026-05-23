import {
  detectRecurringPattern,
  analyzeWorkload,
  getPriorityAlerts,
} from "../utils/aiLogic.js";

// @desc    Get comprehensive AI recommendations (Priority, Recurring, Workload)
// @route   GET /api/ai/recommendations
// @access  Private
export const getAiRecommendations = async (req, res) => {
  try {
    if (!req.user.home) {
      return res
        .status(403)
        .json({ message: "You must join a home to get AI recommendations." });
    }

    const homeId = req.user.home;

    // Run all AI analyses in parallel for maximum speed!
    const [recurringSuggestions, workloadInsights, priorityAlerts] =
      await Promise.all([
        detectRecurringPattern(homeId),
        analyzeWorkload(homeId),
        getPriorityAlerts(homeId),
      ]);

    res.status(200).json({
      priorityAlerts,
      recurringSuggestions,
      workloadInsights,
    });
  } catch (error) {
    console.error("AI Recommendation Error:", error.message);
    res
      .status(500)
      .json({ message: "Server error while generating AI recommendations" });
  }
};
