import mongoose from "mongoose";

const homeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name for your household"],
      trim: true,
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true, // e.g., "A1B2C3"
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("Home", homeSchema);
