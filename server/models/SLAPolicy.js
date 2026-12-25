
import mongoose from "mongoose";

const slaPolicySchema = new mongoose.Schema(
  {
    // Ticket priority associated with this SLA policy.
    priority: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      required: [true, "Priority is required"],
      unique: true
    },

    // Maximum allowed time for the first response.
    responseTimeMinutes: {
      type: Number,
      required: [true, "Response time is required"],
      min: [1, "Response time must be at least 1 minute"]
    },

    // Maximum allowed time for ticket resolution.
    resolutionTimeMinutes: {
      type: Number,
      required: [true, "Resolution time is required"],
      min: [1, "Resolution time must be at least 1 minute"]
    },

    // Whether this SLA policy is currently active.
    isActive: {
      type: Boolean,
      default: true
    },

    // Admin who last updated the policy.
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

const SLAPolicy = mongoose.model(
  "SLAPolicy",
  slaPolicySchema
);

export default SLAPolicy;
