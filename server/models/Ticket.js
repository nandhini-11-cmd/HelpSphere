
import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
      immutable: true
    },

    title: {
      type: String,
      required: [true, "Ticket title is required"],
      trim: true,
      minlength: 5,
      maxlength: 150
    },

    description: {
      type: String,
      required: [true, "Ticket description is required"],
      trim: true,
      minlength: 10,
      maxlength: 3000
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    priority: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      default: "medium",
      required: true
    },

    status: {
      type: String,
      enum: [
        "open",
        "assigned",
        "in_progress",
        "resolved",
        "closed"
      ],
      default: "open"
    },

    // Employee who created the ticket.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Currently assigned technician.
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Admin who performed the latest assignment.
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    assignedAt: {
      type: Date,
      default: null
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null
    },

    resolvedAt: {
      type: Date,
      default: null
    },

    closedAt: {
      type: Date,
      default: null
    },

    reopenedAt: {
      type: Date,
      default: null
    },

    // SLA tracking information.
    sla: {
      responseDeadline: {
        type: Date,
        default: null
      },

      resolutionDeadline: {
        type: Date,
        default: null
      },

      firstRespondedAt: {
        type: Date,
        default: null
      },

      resolvedAt: {
        type: Date,
        default: null
      },

      responseBreached: {
        type: Boolean,
        default: false
      },

      resolutionBreached: {
        type: Boolean,
        default: false
      },

      // Maintains resolution SLA history after reopening.
      resolutionCycles: [
        {
          startedAt: {
            type: Date,
            required: true
          },

          deadline: {
            type: Date,
            required: true
          },

          resolvedAt: {
            type: Date,
            default: null
          },

          breached: {
            type: Boolean,
            default: false
          }
        }
      ]
    },

    // Maintains ticket status transition history.
    statusHistory: [
      {
        status: {
          type: String,
          enum: [
            "open",
            "assigned",
            "in_progress",
            "resolved",
            "closed"
          ],
          required: true
        },

        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true
        },

        note: {
          type: String,
          trim: true,
          maxlength: 500,
          default: ""
        },

        changedAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Ticket lookup indexes.
ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ category: 1, priority: 1 });
ticketSchema.index({ status: 1, createdAt: -1 });

// SLA deadline lookup indexes.
ticketSchema.index({
  status: 1,
  "sla.responseDeadline": 1
});

ticketSchema.index({
  status: 1,
  "sla.resolutionDeadline": 1
});

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
