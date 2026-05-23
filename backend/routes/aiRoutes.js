import express from "express";
import { getAiRecommendations } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Get AI recommendations (priority, recurring, workload)
// @route   GET /api/ai/recommendations
// @access  Private
router.get("/recommendations", protect, getAiRecommendations);

export default router;
