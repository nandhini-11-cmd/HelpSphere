
import asyncHandler from "../utils/asyncHandler.js";
import Ticket from "../models/Ticket.js";
import ApiError from "../utils/ApiError.js";

import {
  getAllSLAPolicies,
  updateSLAPolicy,
  getOverdueTickets,
  getSLAOverview,
  getTicketSLAStatus
} from "../services/slaService.js";

// Get all SLA policies.
const getSLAPoliciesController = asyncHandler(async (req, res) => {
  const policies = await getAllSLAPolicies();

  res.status(200).json({
    success: true,
    message: "SLA policies retrieved successfully.",
    data: policies
  });
});

// Update an SLA policy.
const updateSLAPolicyController = asyncHandler(async (req, res) => {
  const policy = await updateSLAPolicy(
    req.params.priority,
    req.body,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "SLA policy updated successfully.",
    data: policy
  });
});

// Get overdue tickets.
const getOverdueTicketsController = asyncHandler(async (req, res) => {
  const overdueTickets = await getOverdueTickets();

  res.status(200).json({
    success: true,
    message: "Overdue tickets retrieved successfully.",
    data: overdueTickets
  });
});

// Get SLA dashboard overview.
const getSLAOverviewController = asyncHandler(async (req, res) => {
  const overview = await getSLAOverview();

  res.status(200).json({
    success: true,
    message: "SLA overview retrieved successfully.",
    data: overview
  });
});

// Get SLA status for a particular ticket.
const getTicketSLAStatusController = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found.");
  }

  const slaStatus = getTicketSLAStatus(ticket);

  res.status(200).json({
    success: true,
    message: "Ticket SLA status retrieved successfully.",
    data: slaStatus
  });
});

export {
  getSLAPoliciesController,
  updateSLAPolicyController,
  getOverdueTicketsController,
  getSLAOverviewController,
  getTicketSLAStatusController
};
