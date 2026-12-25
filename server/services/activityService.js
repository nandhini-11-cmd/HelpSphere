
import mongoose from "mongoose";
import Activity from "../models/Activity.js";
import Ticket from "../models/Ticket.js";
import ApiError from "../utils/ApiError.js";

const ACTIVITY_ACTIONS = [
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
];

// Create an activity record
const createActivity = async ({
  actor,
  ticket = null,
  action,
  description,
  metadata = {}
}) => {
  if (!actor || !action || !description) {
    throw new ApiError(400, "Actor, action and description are required.");
  }

  if (!ACTIVITY_ACTIONS.includes(action)) {
    throw new ApiError(400, "Invalid activity action.");
  }

  return Activity.create({
    actor,
    ticket,
    action,
    description,
    metadata
  });
};

// Get activities based on the logged-in user's role
const getActivities = async (user, filters = {}) => {
  const page = Math.max(1, Number.parseInt(filters.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(filters.limit, 10) || 20)
  );

  const query = {};

  if (filters.action) {
    if (!ACTIVITY_ACTIONS.includes(filters.action)) {
      throw new ApiError(400, "Invalid activity action filter.");
    }

    query.action = filters.action;
  }

  if (user.role === "admin") {
    // Admin can view global activities and all ticket activities.
  } else if (user.role === "employee" || user.role === "technician") {
    const ticketFilter =
      user.role === "employee"
        ? { createdBy: user.id }
        : { assignedTo: user.id };

    const accessibleTickets = await Ticket.find(ticketFilter).distinct("_id");

    query.ticket = { $in: accessibleTickets };

    // Employees must not see internal-note activity entries.
    if (user.role === "employee") {
      query.action = {
        ...(query.action ? { $eq: query.action } : {}),
        $ne: "internal_note_added"
      };
    }
  } else {
    throw new ApiError(403, "You do not have permission to view activities.");
  }

  if (filters.ticketId) {
    if (!mongoose.isValidObjectId(filters.ticketId)) {
      throw new ApiError(400, "Invalid ticket ID.");
    }

    if (user.role === "admin") {
      query.ticket = filters.ticketId;
    } else {
      query.ticket = {
        ...query.ticket,
        $in: query.ticket.$in.filter(
          (id) => id.toString() === filters.ticketId
        )
      };
    }
  }

  const [activities, totalActivities] = await Promise.all([
    Activity.find(query)
      .populate("actor", "fullName role")
      .populate("ticket", "ticketNumber title")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Activity.countDocuments(query)
  ]);

  return {
    activities,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalActivities / limit),
      totalActivities,
      limit
    }
  };
};

export { createActivity, getActivities };
