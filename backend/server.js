import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
// <-- Add this!

import http from "http";
import { Server } from "socket.io";

// Route Imports
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
// We will uncomment these as we build them!
import homeRoutes from "./routes/homeRoutes.js";
import gamificationRoutes from "./routes/gamificationRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Your React dev server URL
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

app.set("io", io);
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Listen for users joining their specific household room
  socket.on("joinHome", (homeId) => {
    socket.join(homeId);
    console.log(`User joined Home Room: ${homeId}`);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// --- Middleware ---
// Allow cross-origin requests (so your React frontend running on port 5173 can talk to this server on port 5000)
app.use(cors());
// Parse incoming JSON payloads in the request body
app.use(express.json());

// --- Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/homes", homeRoutes);
app.use("/api/tasks", taskRoutes);

app.use("/api/ai", aiRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/gamification", gamificationRoutes);

// Base route for testing if the API is alive
app.get("/", (req, res) => {
  res.send("HomeSense API is running...");
});

// --- Global Error Handling Middleware ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    // Only show the stack trace if we are in development mode
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

// --- Start the Server ---
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `HomeSense Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
  );
});
