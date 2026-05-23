import express from "express";
import { getLeaderboard } from "../controllers/gamificationController.js";
import { protect } from "../middleware/authMiddleware.js"; // Make sure to import your auth middleware!

const router = express.Router();

// @desc    Get household leaderboard
// @route   GET /api/gamification/leaderboard
// @access  Private (Requires the user to be logged in with a token)
router.get("/leaderboard", protect, getLeaderboard);

export default router;
