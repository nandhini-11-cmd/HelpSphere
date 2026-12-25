
import SLAPolicy from "../models/SLAPolicy.js";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

import ApiError from "../utils/ApiError.js";

import { createActivity } from "./activityService.js";

const DEFAULT_SLA_POLICIES = [
  {
    priority: "critical",
    responseTimeMinutes: 30,
    resolutionTimeMinutes: 360
  },
  {
    priority: "high",
    responseTimeMinutes: 60,
    resolutionTimeMinutes: 600
  },
  {
    priority: "medium",
    responseTimeMinutes: 120,
    resolutionTimeMinutes: 1440
  },
  {
    priority: "low",
    responseTimeMinutes: 240,
    resolutionTimeMinutes: 2880
  }
];

// Alert tickets 15 minutes before their deadlines.
const SLA_WARNING_MINUTES = 15;

// Create default policies if they do not exist.
const initializeSLAPolicies = async () => {
  for (const policy of DEFAULT_SLA_POLICIES) {
    await SLAPolicy.updateOne(
      { priority: policy.priority },
      { $setOnInsert: policy },
      { upsert: true }
    );
  }
};

// Get all SLA policies.
const getAllSLAPolicies = async () => {
  await initializeSLAPolicies();

  return SLAPolicy.find().sort({ responseTimeMinutes: 1 });
};

// Update an SLA policy.
const updateSLAPolicy = async (priority, policyData, adminId) => {
  const policy = await SLAPolicy.findOne({ priority });

  if (!policy) {
    throw new ApiError(404, "SLA policy not found.");
  }

  const previousValues = {
    responseTimeMinutes: policy.responseTimeMinutes,
    resolutionTimeMinutes: policy.resolutionTimeMinutes,
    isActive: policy.isActive
  };

  Object.assign(policy, policyData);
  policy.updatedBy = adminId;

  await policy.save();

  const changes = {};

  if (
    previousValues.responseTimeMinutes !== policy.responseTimeMinutes
  ) {
    changes.responseTimeMinutes = {
      from: previousValues.responseTimeMinutes,
      to: policy.responseTimeMinutes
    };
  }

  if (
    previousValues.resolutionTimeMinutes !== policy.resolutionTimeMinutes
  ) {
    changes.resolutionTimeMinutes = {
      from: previousValues.resolutionTimeMinutes,
      to: policy.resolutionTimeMinutes
    };
  }

  if (previousValues.isActive !== policy.isActive) {
    changes.isActive = {
      from: previousValues.isActive,
      to: policy.isActive
    };
  }

  if (Object.keys(changes).length > 0) {
    await createActivity({
      actor: adminId,
      action: "sla_policy_updated",
      description: `SLA policy for ${priority} priority was updated`,
      metadata: {
        priority,
        changes
      }
    });
  }

  return policy;
};

// Calculate SLA deadlines.
const calculateSLADeadlines = async (
  priority,
  startTime = new Date()
) => {
  await initializeSLAPolicies();

  const policy = await SLAPolicy.findOne({
    priority,
    isActive: true
  });

  if (!policy) {
    throw new ApiError(
      400,
      "No active SLA policy found for this priority."
    );
  }

  return {
    responseDeadline: new Date(
      startTime.getTime() +
        policy.responseTimeMinutes * 60 * 1000
    ),

    resolutionDeadline: new Date(
      startTime.getTime() +
        policy.resolutionTimeMinutes * 60 * 1000
    )
  };
};

// Initialize SLA when a ticket is created.
const initializeTicketSLA = async (ticket) => {
  const startTime = ticket.createdAt || new Date();

  const deadlines = await calculateSLADeadlines(
    ticket.priority,
    startTime
  );

  ticket.sla = {
    ...deadlines,
    firstRespondedAt: null,
    resolvedAt: null,
    responseBreached: false,
    resolutionBreached: false,
    resolutionCycles: [
      {
        startedAt: startTime,
        deadline: deadlines.resolutionDeadline
      }
    ]
  };

  await ticket.save();

  return ticket;
};

// Record the first technician response.
const recordFirstResponse = async (ticketId) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket || ticket.sla?.firstRespondedAt) {
    return;
  }

  if (!ticket.sla?.responseDeadline) {
    return;
  }

  const responseTime = new Date();

  ticket.sla.firstRespondedAt = responseTime;

  ticket.sla.responseBreached =
    responseTime > ticket.sla.responseDeadline;

  await ticket.save();
};

// Record ticket resolution.
const recordTicketResolution = async (ticket) => {
  if (!ticket.sla) {
    return;
  }

  const resolvedTime = new Date();

  ticket.sla.resolvedAt = resolvedTime;

  ticket.sla.resolutionBreached =
    resolvedTime > ticket.sla.resolutionDeadline;

  const cycles = ticket.sla.resolutionCycles || [];
  const currentCycle = cycles[cycles.length - 1];

  if (currentCycle) {
    currentCycle.resolvedAt = resolvedTime;

    currentCycle.breached =
      resolvedTime > currentCycle.deadline;
  }
};

// Start a fresh resolution SLA cycle after reopening.
const restartResolutionSLA = async (ticket) => {
  const startTime = new Date();

  const deadlines = await calculateSLADeadlines(
    ticket.priority,
    startTime
  );

  if (!ticket.sla) {
    ticket.sla = {};
  }

  ticket.sla.resolutionDeadline = deadlines.resolutionDeadline;
  ticket.sla.resolvedAt = null;
  ticket.sla.resolutionBreached = false;

  if (!ticket.sla.resolutionCycles) {
    ticket.sla.resolutionCycles = [];
  }

  ticket.sla.resolutionCycles.push({
    startedAt: startTime,
    deadline: deadlines.resolutionDeadline
  });
};

// Get SLA status for an individual ticket.
const getTicketSLAStatus = (ticket) => {
  const now = new Date();
  const sla = ticket.sla;

  if (!sla) {
    return {
      responseStatus: "not_started",
      resolutionStatus: "not_started"
    };
  }

  const responseStatus = !sla.responseDeadline
    ? "not_started"
    : sla.firstRespondedAt
      ? sla.responseBreached
        ? "breached"
        : "met"
      : now > sla.responseDeadline
        ? "breached"
        : "within_sla";

  const isResolved = ["resolved", "closed"].includes(ticket.status);

  const resolutionStatus = !sla.resolutionDeadline
    ? "not_started"
    : isResolved
      ? sla.resolutionBreached
        ? "breached"
        : "met"
      : now > sla.resolutionDeadline
        ? "breached"
        : "within_sla";

  return {
    responseDeadline: sla.responseDeadline,
    resolutionDeadline: sla.resolutionDeadline,
    firstRespondedAt: sla.firstRespondedAt,
    resolvedAt: sla.resolvedAt,
    responseStatus,
    resolutionStatus
  };
};

// Get notification recipients for an SLA alert.
const getSLAAlertRecipients = async (ticket) => {
  const admins = await User.find({
    role: "admin",
    status: "active"
  }).select("_id");

  const recipientIds = [
    ticket.createdBy,
    ticket.assignedTo,
    ...admins.map((admin) => admin._id)
  ];

  return [
    ...new Set(
      recipientIds
        .filter(Boolean)
        .map((id) => id.toString())
    )
  ];
};

// Create an SLA notification only once per recipient and deadline.
const createSLAAlert = async ({
  recipientIds,
  ticket,
  type,
  title,
  message,
  deadline
}) => {
  const notifications = [];

  for (const recipientId of recipientIds) {
    const dedupeKey = [
      ticket._id.toString(),
      type,
      new Date(deadline).getTime(),
      recipientId
    ].join(":");

    try {
      const notification = await Notification.create({
        recipient: recipientId,
        ticket: ticket._id,
        actor: null,
        type,
        title,
        message,
        dedupeKey
      });

      notifications.push(notification);
    } catch (error) {
      // Ignore duplicate-key errors caused by an existing alert.
      if (error.code !== 11000) {
        console.error(
          "SLA notification creation failed:",
          error.message
        );
      }
    }
  }

  return notifications;
};

// Check whether a deadline is approaching or breached.
const getDeadlineAlertType = (deadline, now, approachingType, breachedType) => {
  const remainingMilliseconds =
    new Date(deadline).getTime() - now.getTime();

  if (remainingMilliseconds <= 0) {
    return breachedType;
  }

  if (
    remainingMilliseconds <=
    SLA_WARNING_MINUTES * 60 * 1000
  ) {
    return approachingType;
  }

  return null;
};

// Check active tickets and generate SLA alert notifications.
// Call this function periodically using a scheduled task.
const checkAndSendSLAAlerts = async () => {
  const now = new Date();

  const tickets = await Ticket.find({
    status: { $in: ["open", "assigned", "in_progress"] },
    sla: { $exists: true }
  });

  let alertsCreated = 0;

  for (const ticket of tickets) {
    const recipientIds = await getSLAAlertRecipients(ticket);

    if (recipientIds.length === 0) {
      continue;
    }

    const sla = ticket.sla;

    // Response SLA alerts.
    if (
      sla.responseDeadline &&
      !sla.firstRespondedAt
    ) {
      const alertType = getDeadlineAlertType(
        sla.responseDeadline,
        now,
        "sla_response_approaching",
        "sla_response_breached"
      );

      if (alertType) {
        const isBreached =
          alertType === "sla_response_breached";

        const created = await createSLAAlert({
          recipientIds,
          ticket,
          type: alertType,
          title: isBreached
            ? "Response SLA breached"
            : "Response deadline approaching",
          message: isBreached
            ? `The response SLA for ticket ${ticket.ticketNumber} has been breached.`
            : `The response deadline for ticket ${ticket.ticketNumber} is approaching.`,
          deadline: sla.responseDeadline
        });

        alertsCreated += created.length;
      }
    }

    // Resolution SLA alerts.
    if (
      sla.resolutionDeadline &&
      !sla.resolvedAt
    ) {
      const alertType = getDeadlineAlertType(
        sla.resolutionDeadline,
        now,
        "sla_resolution_approaching",
        "sla_resolution_breached"
      );

      if (alertType) {
        const isBreached =
          alertType === "sla_resolution_breached";

        const created = await createSLAAlert({
          recipientIds,
          ticket,
          type: alertType,
          title: isBreached
            ? "Resolution SLA breached"
            : "Resolution deadline approaching",
          message: isBreached
            ? `The resolution SLA for ticket ${ticket.ticketNumber} has been breached.`
            : `The resolution deadline for ticket ${ticket.ticketNumber} is approaching.`,
          deadline: sla.resolutionDeadline
        });

        alertsCreated += created.length;
      }
    }
  }

  return {
    checkedTickets: tickets.length,
    notificationsCreated: alertsCreated
  };
};

// Get tickets with overdue response or resolution deadlines.
const getOverdueTickets = async () => {
  const tickets = await Ticket.find({
    status: { $in: ["open", "assigned", "in_progress"] },
    sla: { $exists: true }
  })
    .populate("createdBy", "fullName email")
    .populate("assignedTo", "fullName email")
    .populate("category", "name")
    .sort({ createdAt: -1 });

  return tickets
    .map((ticket) => {
      const slaStatus = getTicketSLAStatus(ticket);

      return {
        ticket,
        slaStatus
      };
    })
    .filter(({ slaStatus }) =>
      slaStatus.responseStatus === "breached" ||
      slaStatus.resolutionStatus === "breached"
    );
};

// Get overall SLA statistics for the admin dashboard.
const getSLAOverview = async () => {
  const tickets = await Ticket.find({
    sla: { $exists: true }
  });

  let responseMet = 0;
  let responseBreached = 0;
  let resolutionMet = 0;
  let resolutionBreached = 0;
  let pendingResponses = 0;
  let pendingResolutions = 0;

  for (const ticket of tickets) {
    const status = getTicketSLAStatus(ticket);

    if (status.responseStatus === "met") {
      responseMet++;
    } else if (status.responseStatus === "breached") {
      responseBreached++;
    } else if (status.responseStatus === "within_sla") {
      pendingResponses++;
    }

    if (status.resolutionStatus === "met") {
      resolutionMet++;
    } else if (status.resolutionStatus === "breached") {
      resolutionBreached++;
    } else if (status.resolutionStatus === "within_sla") {
      pendingResolutions++;
    }
  }

  const responseEvaluated = responseMet + responseBreached;
  const resolutionEvaluated = resolutionMet + resolutionBreached;

  return {
    totalTickets: tickets.length,

    response: {
      met: responseMet,
      breached: responseBreached,
      pending: pendingResponses,
      compliancePercentage: responseEvaluated
        ? Number(
            ((responseMet / responseEvaluated) * 100).toFixed(2)
          )
        : 0
    },

    resolution: {
      met: resolutionMet,
      breached: resolutionBreached,
      pending: pendingResolutions,
      compliancePercentage: resolutionEvaluated
        ? Number(
            ((resolutionMet / resolutionEvaluated) * 100).toFixed(2)
          )
        : 0
    }
  };
};

export {
  initializeSLAPolicies,
  getAllSLAPolicies,
  updateSLAPolicy,
  calculateSLADeadlines,
  initializeTicketSLA,
  recordFirstResponse,
  recordTicketResolution,
  restartResolutionSLA,
  getTicketSLAStatus,
  getOverdueTickets,
  getSLAOverview,
  checkAndSendSLAAlerts
};
