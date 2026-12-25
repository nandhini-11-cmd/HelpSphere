import {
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
} from "../services/ticketService.js";

import asyncHandler from "../utils/asyncHandler.js";

// Employee creates ticket
const createTicketController = asyncHandler(async (req, res) => {
  const ticket = await createTicket(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: "Ticket created successfully",
    data: { ticket }
  });
});

// Employee gets own tickets
const getMyTicketsController = asyncHandler(async (req, res) => {
  const tickets = await getMyTickets(req.user.id);

  res.status(200).json({
    success: true,
    message: "Your tickets retrieved successfully",
    data: { tickets }
  });
});

// Technician gets assigned tickets
const getAssignedTicketsController = asyncHandler(async (req, res) => {
  const tickets = await getAssignedTickets(req.user.id);

  res.status(200).json({
    success: true,
    message: "Assigned tickets retrieved successfully",
    data: { tickets }
  });
});

// Admin gets all tickets
const getAllTicketsController = asyncHandler(async (req, res) => {
  const tickets = await getAllTickets();

  res.status(200).json({
    success: true,
    message: "All tickets retrieved successfully",
    data: { tickets }
  });
});

// Get individual ticket
const getTicketController = asyncHandler(async (req, res) => {
  const ticket = await getTicketById(req.params.ticketId, req.user);

  res.status(200).json({
    success: true,
    message: "Ticket retrieved successfully",
    data: { ticket }
  });
});

// Employee updates unassigned ticket
const updateTicketController = asyncHandler(async (req, res) => {
  const ticket = await updateTicket(
    req.params.ticketId,
    req.user.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Ticket updated successfully",
    data: { ticket }
  });
});

// Admin assigns or reassigns technician
const assignTicketController = asyncHandler(async (req, res) => {
  const ticket = await assignTicket(
    req.params.ticketId,
    req.body.technicianId,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Technician assigned successfully",
    data: { ticket }
  });
});

// Technician updates ticket status
const updateTicketStatusController = asyncHandler(async (req, res) => {
  const ticket = await updateTicketStatus(
    req.params.ticketId,
    req.user.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Ticket status updated successfully",
    data: { ticket }
  });
});

// Employee closes resolved ticket
const closeTicketController = asyncHandler(async (req, res) => {
  const ticket = await closeTicket(
    req.params.ticketId,
    req.user.id,
    req.body.note
  );

  res.status(200).json({
    success: true,
    message: "Ticket closed successfully",
    data: { ticket }
  });
});

// Employee or admin reopens a closed ticket
const reopenTicketController = asyncHandler(async (req, res) => {
  const ticket = await reopenTicket(
    req.params.ticketId,
    req.user,
    req.body.reason
  );

  res.status(200).json({
    success: true,
    message: "Ticket reopened successfully",
    data: { ticket }
  });
});

export {
  createTicketController,
  getMyTicketsController,
  getAssignedTicketsController,
  getAllTicketsController,
  getTicketController,
  updateTicketController,
  assignTicketController,
  updateTicketStatusController,
  closeTicketController,
  reopenTicketController
};