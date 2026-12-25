
import Ticket from "../models/Ticket.js";
import Category from "../models/Category.js";
import User from "../models/User.js";

import ApiError from "../utils/ApiError.js";
import generateTicketNumber from "../utils/generateTicketNumber.js";

import {
  initializeTicketSLA,
  recordTicketResolution,
  restartResolutionSLA
} from "./slaService.js";

import { createActivity } from "./activityService.js";

import {
  createNotifications,
  notifyAdmins
} from "./notificationService.js";

// Send notifications without affecting the main operation.
const sendNotificationSafely = async (notificationTask) => {
  try {
    await notificationTask();
  } catch (error) {
    console.error("Notification delivery failed:", error.message);
  }
};

// Create ticket
const createTicket = async (ticketData, employeeId) => {
  const { title, description, category, priority } = ticketData;

  const categoryExists = await Category.findOne({
    _id: category,
    isActive: true
  });

  if (!categoryExists) {
    throw new ApiError(400, "Selected category is invalid or inactive");
  }

  const ticket = await Ticket.create({
    ticketNumber: generateTicketNumber(),
    title,
    description,
    category,
    priority,
    status: "open",
    createdBy: employeeId,
    statusHistory: [
      {
        status: "open",
        changedBy: employeeId,
        note: "Ticket created"
      }
    ]
  });

  // Initialize SLA deadlines after ticket creation.
  await initializeTicketSLA(ticket);

  // Record ticket creation activity.
  await createActivity({
    actor: employeeId,
    ticket: ticket._id,
    action: "ticket_created",
    description: `Ticket ${ticket.ticketNumber} was created`,
    metadata: {
      ticketNumber: ticket.ticketNumber,
      priority: ticket.priority,
      category: ticket.category
    }
  });

  // Notify all active admins.
  await sendNotificationSafely(() =>
    notifyAdmins({
      actor: employeeId,
      ticket: ticket._id,
      type: "ticket_created",
      title: "New ticket created",
      message: `A new ticket ${ticket.ticketNumber} has been created.`
    })
  );

  return ticket;
};

// Get employee's own tickets
const getMyTickets = async (employeeId) => {
  return Ticket.find({ createdBy: employeeId })
    .populate("category", "name")
    .populate("assignedTo", "fullName email employeeId")
    .sort({ createdAt: -1 });
};

// Get technician's assigned tickets
const getAssignedTickets = async (technicianId) => {
  return Ticket.find({ assignedTo: technicianId })
    .populate("category", "name")
    .populate("createdBy", "fullName email employeeId")
    .sort({ createdAt: -1 });
};

// Admin gets all tickets
const getAllTickets = async () => {
  return Ticket.find()
    .populate("category", "name")
    .populate("createdBy", "fullName email employeeId")
    .populate("assignedTo", "fullName email employeeId")
    .populate("assignedBy", "fullName")
    .sort({ createdAt: -1 });
};

// Get individual ticket with role-based access
const getTicketById = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId)
    .populate("category", "name")
    .populate("createdBy", "fullName email employeeId")
    .populate("assignedTo", "fullName email employeeId")
    .populate("assignedBy", "fullName")
    .populate("statusHistory.changedBy", "fullName role");

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  if (
    user.role === "employee" &&
    ticket.createdBy._id.toString() !== user.id
  ) {
    throw new ApiError(403, "You cannot access another employee's ticket");
  }

  if (
    user.role === "technician" &&
    ticket.assignedTo?._id.toString() !== user.id
  ) {
    throw new ApiError(403, "This ticket is not assigned to you");
  }

  return ticket;
};

// Employee updates an unassigned ticket
const updateTicket = async (ticketId, employeeId, updateData) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  if (ticket.createdBy.toString() !== employeeId) {
    throw new ApiError(403, "You cannot update another employee's ticket");
  }

  if (ticket.assignedTo) {
    throw new ApiError(403, "Assigned tickets cannot be edited by employees");
  }

  if (ticket.status !== "open") {
    throw new ApiError(400, "Only open tickets can be edited");
  }

  if (updateData.category) {
    const category = await Category.findOne({
      _id: updateData.category,
      isActive: true
    });

    if (!category) {
      throw new ApiError(400, "Selected category is invalid or inactive");
    }
  }

  const priorityChanged =
    updateData.priority &&
    updateData.priority !== ticket.priority;

  Object.assign(ticket, updateData);

  await ticket.save();

  // Recalculate SLA if priority changes before assignment.
  if (priorityChanged) {
    await initializeTicketSLA(ticket);
  }

  return ticket;
};

// Admin assigns or reassigns technician
const assignTicket = async (ticketId, technicianId, adminId) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  const technician = await User.findOne({
    _id: technicianId,
    role: "technician",
    status: "active"
  });

  if (!technician) {
    throw new ApiError(400, "Selected technician is invalid or inactive");
  }

  if (ticket.status === "closed") {
    throw new ApiError(400, "Closed tickets cannot be assigned");
  }

  const previousTechnicianId = ticket.assignedTo
    ? ticket.assignedTo.toString()
    : null;

  const isReassignment = Boolean(ticket.assignedTo);

  ticket.assignedTo = technician._id;
  ticket.assignedBy = adminId;
  ticket.assignedAt = new Date();

  if (ticket.status === "open") {
    ticket.status = "assigned";
  }

  ticket.statusHistory.push({
    status: ticket.status,
    changedBy: adminId,
    note: isReassignment
      ? `Ticket reassigned to ${technician.fullName}`
      : `Ticket assigned to ${technician.fullName}`
  });

  await ticket.save();

  // Record assignment or reassignment activity.
  await createActivity({
    actor: adminId,
    ticket: ticket._id,
    action: isReassignment
      ? "ticket_reassigned"
      : "ticket_assigned",
    description: isReassignment
      ? `Ticket ${ticket.ticketNumber} was reassigned to ${technician.fullName}`
      : `Ticket ${ticket.ticketNumber} was assigned to ${technician.fullName}`,
    metadata: {
      previousTechnicianId,
      newTechnicianId: technician._id
    }
  });

  // Notify technician, previous technician (if reassigned),
  // and employee.
  await sendNotificationSafely(() =>
    createNotifications({
      recipientIds: [
        technician._id,
        previousTechnicianId,
        ticket.createdBy
      ],
      actor: adminId,
      ticket: ticket._id,
      type: isReassignment
        ? "ticket_reassigned"
        : "ticket_assigned",
      title: isReassignment
        ? "Ticket reassigned"
        : "New ticket assigned",
      message: isReassignment
        ? `Ticket ${ticket.ticketNumber} has been reassigned to ${technician.fullName}.`
        : `Ticket ${ticket.ticketNumber} has been assigned to you.`
    })
  );

  return ticket;
};

// Technician updates ticket status
const updateTicketStatus = async (
  ticketId,
  technicianId,
  updateData
) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  if (ticket.assignedTo?.toString() !== technicianId) {
    throw new ApiError(403, "This ticket is not assigned to you");
  }

  if (ticket.status === "closed" || ticket.status === "resolved") {
    throw new ApiError(
      400,
      "This ticket cannot be updated in its current status"
    );
  }

  const { status, resolutionNotes } = updateData;
  const previousStatus = ticket.status;

  if (
    status === "in_progress" &&
    ticket.status !== "assigned" &&
    ticket.status !== "in_progress"
  ) {
    throw new ApiError(
      400,
      "Ticket must be assigned before work can begin"
    );
  }

  if (status === "resolved" && ticket.status !== "in_progress") {
    throw new ApiError(
      400,
      "Ticket must be in progress before it can be resolved"
    );
  }

  ticket.status = status;

  if (status === "resolved") {
    ticket.resolutionNotes = resolutionNotes;
    ticket.resolvedAt = new Date();

    // Record SLA resolution time and breach status.
    await recordTicketResolution(ticket);
  }

  ticket.statusHistory.push({
    status,
    changedBy: technicianId,
    note: status === "resolved"
      ? resolutionNotes
      : "Technician started working on the ticket"
  });

  await ticket.save();

  // Record status change or resolution activity.
  await createActivity({
    actor: technicianId,
    ticket: ticket._id,
    action: status === "resolved"
      ? "ticket_resolved"
      : "ticket_status_updated",
    description: status === "resolved"
      ? `Ticket ${ticket.ticketNumber} was resolved`
      : `Ticket ${ticket.ticketNumber} status changed from ${previousStatus} to ${status}`,
    metadata: {
      previousStatus,
      newStatus: status
    }
  });

  // Notify employee when ticket is resolved.
  if (status === "resolved") {
    await sendNotificationSafely(() =>
      createNotifications({
        recipientIds: [ticket.createdBy],
        actor: technicianId,
        ticket: ticket._id,
        type: "ticket_resolved",
        title: "Ticket resolved",
        message: `Your ticket ${ticket.ticketNumber} has been resolved.`
      })
    );
  }

  return ticket;
};

// Employee closes resolved ticket
const closeTicket = async (ticketId, employeeId, note = "") => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  if (ticket.createdBy.toString() !== employeeId) {
    throw new ApiError(403, "You cannot close another employee's ticket");
  }

  if (ticket.status !== "resolved") {
    throw new ApiError(400, "Only resolved tickets can be closed");
  }

  const previousStatus = ticket.status;

  ticket.status = "closed";
  ticket.closedAt = new Date();

  ticket.statusHistory.push({
    status: "closed",
    changedBy: employeeId,
    note: note || "Employee confirmed that the issue is resolved"
  });

  await ticket.save();

  // Record ticket closure activity.
  await createActivity({
    actor: employeeId,
    ticket: ticket._id,
    action: "ticket_closed",
    description: `Ticket ${ticket.ticketNumber} was closed by the employee`,
    metadata: {
      previousStatus,
      newStatus: "closed"
    }
  });

  // Notify assigned technician.
  await sendNotificationSafely(() =>
    createNotifications({
      recipientIds: [ticket.assignedTo],
      actor: employeeId,
      ticket: ticket._id,
      type: "ticket_closed",
      title: "Ticket closed",
      message: `Ticket ${ticket.ticketNumber} has been closed by the employee.`
    })
  );

  return ticket;
};

// Employee or admin reopens a closed ticket.
const reopenTicket = async (ticketId, user, reason) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  if (!["employee", "admin"].includes(user.role)) {
    throw new ApiError(
      403,
      "You do not have permission to reopen tickets"
    );
  }

  if (
    user.role === "employee" &&
    ticket.createdBy.toString() !== user.id
  ) {
    throw new ApiError(
      403,
      "You cannot reopen another employee's ticket"
    );
  }

  if (ticket.status !== "closed") {
    throw new ApiError(
      400,
      "Only closed tickets can be reopened"
    );
  }

  // Keep the previous technician assignment only when it is still valid.
  const assignedTechnician = ticket.assignedTo
    ? await User.findOne({
        _id: ticket.assignedTo,
        role: "technician",
        status: "active"
      }).select("_id")
    : null;

  const newStatus = assignedTechnician ? "assigned" : "open";
  const reopenedAt = new Date();

  // Start a fresh resolution SLA cycle while retaining previous cycles.
  await restartResolutionSLA(ticket);

  const reopenNote =
    `Ticket reopened by ${user.fullName} (${user.role}). ` +
    `Reason: ${reason}`;

  const ownershipFilter =
    user.role === "employee"
      ? { createdBy: user.id }
      : {};

  // Atomically ensure the ticket is still closed before appending history.
  const reopenedTicket = await Ticket.findOneAndUpdate(
    {
      _id: ticketId,
      status: "closed",
      ...ownershipFilter
    },
    {
      $set: {
        status: newStatus,
        assignedTo: assignedTechnician
          ? ticket.assignedTo
          : null,
        assignedBy: assignedTechnician
          ? ticket.assignedBy
          : null,
        assignedAt: assignedTechnician
          ? ticket.assignedAt
          : null,
        resolvedAt: null,
        resolutionNotes: null,
        closedAt: null,
        reopenedAt,
        sla: ticket.sla
      },
      $push: {
        statusHistory: {
          status: newStatus,
          changedBy: user.id,
          note: reopenNote,
          changedAt: reopenedAt
        }
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!reopenedTicket) {
    throw new ApiError(
      409,
      "This ticket was already reopened or is no longer closed"
    );
  }

  // Record ticket reopening activity.
  await createActivity({
    actor: user.id,
    ticket: reopenedTicket._id,
    action: "ticket_reopened",
    description:
      `Ticket ${reopenedTicket.ticketNumber} was reopened by ` +
      `${user.fullName} (${user.role})`,
    metadata: {
      previousStatus: "closed",
      newStatus,
      reopenReason: reason,
      reopenedByRole: user.role
    }
  });

  const notificationRecipients = [];

  if (assignedTechnician) {
    notificationRecipients.push(reopenedTicket.assignedTo);
  }

  if (user.role === "admin") {
    notificationRecipients.push(reopenedTicket.createdBy);
  }

  // Notify the assigned technician and employee when applicable.
  await sendNotificationSafely(() =>
    createNotifications({
      recipientIds: notificationRecipients,
      actor: user.id,
      ticket: reopenedTicket._id,
      type: "ticket_reopened",
      title: "Ticket reopened",
      message:
        `Ticket ${reopenedTicket.ticketNumber} has been reopened by ` +
        `${user.fullName} (${user.role}).`
    })
  );

  // Notify administrators when an employee reopens a ticket.
  await sendNotificationSafely(() =>
    notifyAdmins({
      actor: user.id,
      ticket: reopenedTicket._id,
      type: "ticket_reopened",
      title: "Ticket reopened",
      message:
        `Ticket ${reopenedTicket.ticketNumber} was reopened by ` +
        `${user.fullName} (${user.role}).`
    })
  );

  return reopenedTicket;
};

export {
  createTicket,
  getMyTickets,
  getAssignedTickets,
  getAllTickets,
  getTicketById,
  updateTicket,
  assignTicket,
  updateTicketStatus,
  closeTicket,
  reopenTicket
};
