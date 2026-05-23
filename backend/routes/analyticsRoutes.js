import express from "express";
import { getSummary } from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Get productivity analytics summary
// @route   GET /api/analytics/summary
// @access  Private (Requires token)
router.get("/summary", protect, getSummary);

export default router;
