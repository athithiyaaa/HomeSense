import User from "../models/User.js";

// @desc    Get household leaderboard
// @route   GET /api/gamification/leaderboard
// @access  Private
export const getLeaderboard = async (req, res) => {
  try {
    // 1. Security Check: Ensure user belongs to a home
    if (!req.user.home) {
      return res.status(403).json({
        message: "You must join a household to view the leaderboard.",
      });
    }

    // 2. Find all users in the SAME home
    // Select only the fields we need (name, karmaPoints, role)
    // Sort descending (-1) so the highest points are at the top
    const users = await User.find({ home: req.user.home })
      .select("name karmaPoints role")
      .sort({ karmaPoints: -1 });

    // 3. Map through the sorted array to assign a rank based on their position
    const leaderboard = users.map((user, index) => ({
      _id: user._id,
      name: user.name,
      role: user.role,
      karmaPoints: user.karmaPoints,
      rank: index + 1, // +1 because array indexes start at 0
    }));

    // 4. Send the data back to React!
    res.status(200).json(leaderboard);
  } catch (error) {
    console.error("Leaderboard Error:", error.message);
    res
      .status(500)
      .json({ message: "Server error while fetching leaderboard" });
  }
};
