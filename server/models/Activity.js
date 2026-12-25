
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    // User who performed the action.
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Related ticket. Null for general system activities.
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      default: null
    },

    // Type of activity performed.
    action: {
      type: String,
      enum: [
        "ticket_created",
        "ticket_assigned",
        "ticket_reassigned",
        "ticket_status_updated",
        "ticket_resolved",
        "ticket_closed",
        "ticket_reopened",
        "comment_added",
        "internal_note_added",
        "user_created",
        "user_status_updated",
        "user_password_reset",
        "category_created",
        "category_updated",
        "sla_policy_updated"
      ],
      required: true
    },

    // Human-readable activity description.
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    // Additional information related to the activity.
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Retrieve activities belonging to a ticket.
activitySchema.index({
  ticket: 1,
  createdAt: -1
});

// Retrieve activities performed by a user.
activitySchema.index({
  actor: 1,
  createdAt: -1
});

// Filter activities by action.
activitySchema.index({
  action: 1,
  createdAt: -1
});

// Retrieve latest system-wide activities.
activitySchema.index({
  createdAt: -1
});

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
