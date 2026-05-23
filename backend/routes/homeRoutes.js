import express from "express";
import {
  createHome,
  joinHome,
  getMyHome,
} from "../controllers/homeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").post(protect, createHome).get(protect, getMyHome);

router.post("/join", protect, joinHome);

export default router;
