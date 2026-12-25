
import api from "./api";

// Employee: Get own tickets.
const getMyTickets = async () => {
  const response = await api.get("/tickets/my-tickets");
  return response.data;
};

// Technician: Get assigned tickets.
const getAssignedTickets = async () => {
  const response = await api.get("/tickets/assigned");
  return response.data;
};

// Admin: Get all tickets.
const getAllTickets = async () => {
  const response = await api.get("/tickets");
  return response.data;
};

// Get individual ticket details.
const getTicketById = async (ticketId) => {
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};

// Employee: Create ticket.
const createTicket = async (ticketData) => {
  const response = await api.post("/tickets", ticketData);
  return response.data;
};

// Employee: Update an unassigned ticket.
const updateTicket = async (ticketId, ticketData) => {
  const response = await api.patch(`/tickets/${ticketId}`, ticketData);
  return response.data;
};

// Admin: Assign or reassign technician.
const assignTicket = async (ticketId, technicianId) => {
  const response = await api.patch(
    `/tickets/${ticketId}/assign`,
    { technicianId }
  );
  return response.data;
};

// Technician: Update ticket status.
const updateTicketStatus = async (ticketId, statusData) => {
  const response = await api.patch(
    `/tickets/${ticketId}/status`,
    statusData
  );
  return response.data;
};

// Employee: Close resolved ticket.
const closeTicket = async (ticketId, note) => {
  const response = await api.patch(`/tickets/${ticketId}/close`, {
    note,
  });
  return response.data;
};

// Employee: Reopen resolved ticket.
const reopenTicket = async (ticketId, reason) => {
  const response = await api.patch(`/tickets/${ticketId}/reopen`, {
    reason,
  });
  return response.data;
};

const ticketService = {
  getMyTickets,
  getAssignedTickets,
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicket,
  assignTicket,
  updateTicketStatus,
  closeTicket,
  reopenTicket,
};

export default ticketService;
