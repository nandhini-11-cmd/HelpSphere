
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // User who receives the notification.
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Related ticket, if applicable.
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      default: null
    },

    // User or system action that triggered the notification.
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Notification category.
    type: {
      type: String,
      enum: [
        "ticket_created",
        "ticket_assigned",
        "ticket_reassigned",
        "ticket_commented",
        "ticket_resolved",
        "ticket_closed",
        "ticket_reopened",
        "status_updated",
        "sla_response_approaching",
        "sla_response_breached",
        "sla_resolution_approaching",
        "sla_resolution_breached"
      ],
      required: true
    },

    // Short notification heading.
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    // Notification details.
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    // Unique identifier for preventing duplicate SLA alerts.
    dedupeKey: {
      type: String,
      default: null
    },

    // Notification read status.
    isRead: {
      type: Boolean,
      default: false
    },

    // Date when the notification was read.
    readAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Retrieve notifications for a user.
notificationSchema.index({
  recipient: 1,
  createdAt: -1
});

// Retrieve unread notifications efficiently.
notificationSchema.index({
  recipient: 1,
  isRead: 1
});

// Prevent duplicate SLA alerts for the same recipient and deadline.
notificationSchema.index(
  { dedupeKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      dedupeKey: { $type: "string" }
    }
  }
);

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
