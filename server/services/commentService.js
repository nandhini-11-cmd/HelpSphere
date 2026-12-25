
import Comment from "../models/Comment.js";
import Ticket from "../models/Ticket.js";
import ApiError from "../utils/ApiError.js";

import { recordFirstResponse } from "./slaService.js";
import { createActivity } from "./activityService.js";
import { createNotifications } from "./notificationService.js";

// Send notifications without affecting the main operation.
const sendNotificationSafely = async (notificationTask) => {
  try {
    await notificationTask();
  } catch (error) {
    console.error("Notification delivery failed:", error.message);
  }
};

// Check whether the user can access the ticket.
const checkTicketAccess = (ticket, user) => {
  if (user.role === "admin") {
    return;
  }

  if (user.role === "employee") {
    if (ticket.createdBy.toString() !== user.id) {
      throw new ApiError(
        403,
        "You do not have permission to access this ticket."
      );
    }
    return;
  }

  if (user.role === "technician") {
    if (
      !ticket.assignedTo ||
      ticket.assignedTo.toString() !== user.id
    ) {
      throw new ApiError(
        403,
        "You can only access tickets assigned to you."
      );
    }
    return;
  }

  throw new ApiError(
    403,
    "You do not have permission to access this ticket."
  );
};

// Get comments for a ticket.
const getTicketComments = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found.");
  }

  checkTicketAccess(ticket, user);

  const filter = {
    ticket: ticketId
  };

  // Employees must not see internal notes.
  if (user.role === "employee") {
    filter.isInternal = false;
  }

  return Comment.find(filter)
    .populate("author", "fullName role")
    .sort({ createdAt: 1 });
};

// Add a public comment or internal note.
const addComment = async (ticketId, user, commentData) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found.");
  }

  checkTicketAccess(ticket, user);

  const {
    message,
    isInternal = false
  } = commentData;

  // Employees cannot add internal notes.
  if (isInternal && user.role === "employee") {
    throw new ApiError(
      403,
      "Employees are not allowed to add internal notes."
    );
  }

  const comment = await Comment.create({
    ticket: ticketId,
    author: user.id,
    message,
    isInternal
  });

  // Record the technician's first public response for SLA.
  if (user.role === "technician" && !isInternal) {
    await recordFirstResponse(ticketId);
  }

  // Record comment activity.
  await createActivity({
    actor: user.id,
    ticket: ticket._id,
    action: isInternal
      ? "internal_note_added"
      : "comment_added",
    description: isInternal
      ? `An internal note was added to ticket ${ticket.ticketNumber}`
      : `A public comment was added to ticket ${ticket.ticketNumber}`,
    metadata: {
      isInternal,
      authorRole: user.role
    }
  });

  // Notify other ticket participants about public comments only.
  // Internal notes never generate these notifications.
  if (!isInternal) {
    const recipientIds = [];

    if (user.role === "employee") {
      // Notify the assigned technician.
      if (ticket.assignedTo) {
        recipientIds.push(ticket.assignedTo);
      }
    } else if (user.role === "technician") {
      // Notify the employee who created the ticket.
      recipientIds.push(ticket.createdBy);
    } else if (user.role === "admin") {
      // Notify the employee and assigned technician.
      recipientIds.push(ticket.createdBy);

      if (ticket.assignedTo) {
        recipientIds.push(ticket.assignedTo);
      }
    }

    await sendNotificationSafely(() =>
      createNotifications({
        recipientIds,
        actor: user.id,
        ticket: ticket._id,
        type: "ticket_commented",
        title: "New ticket comment",
        message: `A new comment was added to ticket ${ticket.ticketNumber}.`
      })
    );
  }

  return Comment.findById(comment._id)
    .populate("author", "fullName role");
};

export {
  getTicketComments,
  addComment
};
