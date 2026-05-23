import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide all required fields" });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: "member", // Default assignment
    });

    // Return user data (excluding password) and JWT
    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        home: user.home,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "Invalid user data received" });
    }
  } catch (error) {
    console.error("Registration Error:", error.message);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }

    // Find user by email
    const user = await User.findOne({ email }).select("+password");

    // 1. Check if the user actually exists FIRST
    if (user) {
      // 2. NOW it is safe to check the password
      const isMatch = await user.matchPassword(password);

      console.log("--- DEBUG INFO ---");
      console.log("Attempted Email:", email);
      console.log("Did it match the database hash?:", isMatch);
      console.log("------------------");

      if (isMatch) {
        // Success!
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          home: user.home,
          token: generateToken(user._id),
        });
      }
    }

    // If user doesn't exist OR password doesn't match, send 401
    res.status(401).json({ message: "Invalid email or password" });
  } catch (error) {
    console.error("Login Error:", error.message);
    res.status(500).json({ message: "Server error during login" });
  }
};
