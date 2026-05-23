import Home from "../models/Home.js";
import User from "../models/User.js";
import crypto from "crypto";

// Helper function to generate a 6-character invite code
const generateInviteCode = () => {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
};

// @desc    Create a new household
// @route   POST /api/homes
// @access  Private
export const createHome = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user._id;

    // 1. Check if the user already belongs to a home
    if (req.user.home) {
      return res
        .status(400)
        .json({ message: "You are already part of a household." });
    }

    if (!name) {
      return res
        .status(400)
        .json({ message: "Please provide a household name." });
    }

    // 2. Generate a unique invite code
    let inviteCode = generateInviteCode();
    let codeExists = await Home.findOne({ inviteCode });

    // Ensure the code is strictly unique
    while (codeExists) {
      inviteCode = generateInviteCode();
      codeExists = await Home.findOne({ inviteCode });
    }

    // 3. Create the Home
    const home = await Home.create({
      name,
      inviteCode,
      admin: userId,
      members: [userId], // Admin is automatically the first member
    });

    // 4. Update the User's profile to reflect their new Home and Admin status
    await User.findByIdAndUpdate(userId, {
      home: home._id,
      role: "admin",
    });

    res.status(201).json(home);
  } catch (error) {
    console.error("Create Home Error:", error.message);
    res.status(500).json({ message: "Server error while creating household" });
  }
};

// @desc    Join an existing household using an invite code
// @route   POST /api/homes/join
// @access  Private
export const joinHome = async (req, res) => {
  try {
    const { inviteCode } = req.body;
    const userId = req.user._id;

    // 1. Check if user already has a home
    if (req.user.home) {
      return res
        .status(400)
        .json({ message: "You are already part of a household." });
    }

    if (!inviteCode) {
      return res
        .status(400)
        .json({ message: "Please provide an invite code." });
    }

    // 2. Find the home by the code
    const home = await Home.findOne({ inviteCode: inviteCode.toUpperCase() });

    if (!home) {
      return res
        .status(404)
        .json({ message: "Invalid invite code. Household not found." });
    }

    // 3. Add user to the home's member array (avoid duplicates just in case)
    if (!home.members.includes(userId)) {
      home.members.push(userId);
      await home.save();
    }

    // 4. Update the User's profile
    await User.findByIdAndUpdate(userId, {
      home: home._id,
      role: "member", // They join as a standard member
    });

    res.status(200).json({ message: `Successfully joined ${home.name}`, home });
  } catch (error) {
    console.error("Join Home Error:", error.message);
    res.status(500).json({ message: "Server error while joining household" });
  }
};

// @desc    Get current user's household details
// @route   GET /api/homes
// @access  Private
export const getMyHome = async (req, res) => {
  try {
    if (!req.user.home) {
      return res
        .status(404)
        .json({ message: "You are not part of any household yet." });
    }

    // Find the home and populate the members array with actual user data (name, email, karmaPoints)
    const home = await Home.findById(req.user.home)
      .populate("admin", "name email")
      .populate("members", "name email karmaPoints role");

    res.status(200).json(home);
  } catch (error) {
    console.error("Get Home Error:", error.message);
    res
      .status(500)
      .json({ message: "Server error while fetching household details" });
  }
};
