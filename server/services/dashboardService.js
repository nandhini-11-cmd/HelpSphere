
import mongoose from "mongoose";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import {
  getOverdueTickets,
  getSLAOverview
} from "./slaService.js";

const ACTIVE_STATUSES = ["open", "assigned", "in_progress"];

// ---------------- ADMIN DASHBOARD ----------------

const getAdminDashboard = async () => {
  const [
    totalTickets,
    openTickets,
    resolvedTickets,
    overdueTicketResults,
    unassignedTickets,
    ticketsByPriority,
    technicianWorkload,
    slaCompliance,
    recentTicketActivity
  ] = await Promise.all([
    Ticket.countDocuments(),

    Ticket.countDocuments({
      status: { $in: ACTIVE_STATUSES }
    }),

    Ticket.countDocuments({ status: "resolved" }),

    getOverdueTickets(),

    Ticket.countDocuments({
      status: "open",
      assignedTo: null
    }),

    Ticket.aggregate([
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]),

    getTechnicianWorkload(),

    getSLAOverview(),

    Ticket.find()
      .select("ticketNumber title priority status createdBy assignedTo updatedAt")
      .populate("createdBy", "fullName")
      .populate("assignedTo", "fullName")
      .sort({ updatedAt: -1 })
      .limit(10)
      .lean()
  ]);

  return {
    summary: {
      totalTickets,
      openTickets,
      resolvedTickets,
      overdueTickets: overdueTicketResults.length,
      unassignedTickets
    },
    ticketsByPriority,
    technicianWorkload,
    slaCompliance,
    recentTicketActivity
  };
};

const getTechnicianWorkload = async () => {
  const technicians = await User.find({
    role: "technician",
    status: "active"
  })
    .select("fullName email employeeId")
    .lean();

  const workload = await Ticket.aggregate([
    {
      $match: {
        assignedTo: { $ne: null },
        status: { $in: ACTIVE_STATUSES }
      }
    },
    {
      $group: {
        _id: "$assignedTo",
        activeTickets: { $sum: 1 },
        pendingTickets: {
          $sum: {
            $cond: [{ $eq: ["$status", "assigned"] }, 1, 0]
          }
        },
        inProgressTickets: {
          $sum: {
            $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0]
          }
        }
      }
    }
  ]);

  return technicians.map((technician) => {
    const technicianWorkload = workload.find(
      (item) => item._id.toString() === technician._id.toString()
    );

    return {
      technician,
      activeTickets: technicianWorkload?.activeTickets || 0,
      pendingTickets: technicianWorkload?.pendingTickets || 0,
      inProgressTickets: technicianWorkload?.inProgressTickets || 0
    };
  });
};

// ---------------- TECHNICIAN DASHBOARD ----------------

const getTechnicianDashboard = async (userId) => {
  const technicianObjectId = new mongoose.Types.ObjectId(userId);
const assignedTicketFilter = { assignedTo: technicianObjectId };

  const [
    assignedTickets,
    pendingTickets,
    inProgressTickets,
    resolvedTickets,
    overdueTicketResults,
    priorityBreakdown,
    recentlyAssignedTickets
  ] = await Promise.all([
    Ticket.countDocuments(assignedTicketFilter),

    Ticket.countDocuments({
      ...assignedTicketFilter,
      status: "assigned"
    }),

    Ticket.countDocuments({
      ...assignedTicketFilter,
      status: "in_progress"
    }),

    Ticket.countDocuments({
      ...assignedTicketFilter,
      status: "resolved"
    }),

    getOverdueTickets(),

    Ticket.aggregate([
      {
        $match: assignedTicketFilter
      },
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]),

    Ticket.find({
      ...assignedTicketFilter,
      assignedAt: { $ne: null }
    })
      .select("ticketNumber title priority status assignedAt")
      .sort({ assignedAt: -1 })
      .limit(10)
      .lean()
  ]);

  const overdueAssignedTickets = overdueTicketResults.filter(
    ({ ticket }) =>
      ticket.assignedTo &&
      ticket.assignedTo._id.toString() === userId.toString()
  ).length;

  return {
    summary: {
      assignedTickets,
      pendingTickets,
      inProgressTickets,
      resolvedTickets,
      overdueAssignedTickets
    },
    priorityBreakdown,
    recentlyAssignedTickets
  };
};

// ---------------- EMPLOYEE DASHBOARD ----------------

const getEmployeeDashboard = async (userId) => {
  const myTicketFilter = { createdBy: userId };

  const [
    myTotalTickets,
    openTickets,
    resolvedTickets,
    closedTickets,
    recentTickets,
    recentlyUpdatedTickets
  ] = await Promise.all([
    Ticket.countDocuments(myTicketFilter),

    Ticket.countDocuments({
      ...myTicketFilter,
      status: { $in: ACTIVE_STATUSES }
    }),

    Ticket.countDocuments({
      ...myTicketFilter,
      status: "resolved"
    }),

    Ticket.countDocuments({
      ...myTicketFilter,
      status: "closed"
    }),

    Ticket.find(myTicketFilter)
      .select("ticketNumber title priority status createdAt updatedAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Ticket.find(myTicketFilter)
      .select("ticketNumber title priority status updatedAt")
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean()
  ]);

  return {
    summary: {
      myTotalTickets,
      openTickets,
      resolvedTickets,
      closedTickets
    },
    recentTickets,
    recentlyUpdatedTickets
  };
};

// ---------------- MAIN DASHBOARD SERVICE ----------------

const getDashboardData = async (user) => {
  switch (user.role) {
    case "admin":
      return getAdminDashboard();

    case "technician":
      return getTechnicianDashboard(user.id);

    case "employee":
      return getEmployeeDashboard(user.id);

    default:
      return null;
  }
};

export { getDashboardData };
