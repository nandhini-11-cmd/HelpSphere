import test, {
  afterEach,
  beforeEach
} from "node:test";
import assert from "node:assert/strict";

import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import Activity from "../models/Activity.js";
import Notification from "../models/Notification.js";
import SLAPolicy from "../models/SLAPolicy.js";
import { reopenTicket } from "../services/ticketService.js";

const originals = {};

const patch = (object, method, replacement) => {
  originals[`${object.modelName || object.name}.${method}`] =
    object[method];
  object[method] = replacement;
};

const makeTicket = ({
  createdBy = "employee-1",
  status = "closed",
  assignedTo = null
} = {}) => ({
  _id: "ticket-1",
  ticketNumber: "HS-001",
  createdBy,
  status,
  assignedTo,
  assignedBy: assignedTo ? "admin-1" : null,
  assignedAt: assignedTo ? new Date("2026-01-01") : null,
  resolutionNotes: "Previous resolution",
  resolvedAt: new Date("2026-01-02"),
  closedAt: new Date("2026-01-03"),
  reopenedAt: null,
  sla: {
    responseDeadline: new Date("2026-01-01"),
    resolutionDeadline: new Date("2026-01-02"),
    resolvedAt: new Date("2026-01-02"),
    resolutionBreached: false,
    resolutionCycles: []
  },
  statusHistory: [
    {
      status: "resolved",
      changedBy: "technician-1",
      note: "Ticket resolved"
    },
    {
      status: "closed",
      changedBy: "employee-1",
      note: "Ticket closed"
    }
  ]
});

beforeEach(() => {
  patch(Ticket, "findById", async () => null);
  patch(Ticket, "findOneAndUpdate", async () => null);
  patch(User, "findOne", () => ({
    select: async () => null
  }));
  patch(User, "find", () => ({
    select: async () => []
  }));
  patch(Activity, "create", async () => ({}));
  patch(Notification, "insertMany", async () => []);
  patch(SLAPolicy, "updateOne", async () => ({}));
  patch(SLAPolicy, "findOne", async () => ({
    responseTimeMinutes: 30,
    resolutionTimeMinutes: 360
  }));
});

afterEach(() => {
  for (const [key, original] of Object.entries(originals)) {
    const [modelName, method] = key.split(".");
    const model = {
      Ticket,
      User,
      Activity,
      Notification,
      SLAPolicy
    }[modelName];

    model[method] = original;
  }

  for (const key of Object.keys(originals)) {
    delete originals[key];
  }
});

test("employee can reopen their own closed ticket and history is appended", async () => {
  const ticket = makeTicket();
  let updatePayload;

  Ticket.findById = async () => ticket;
  Ticket.findOneAndUpdate = async (_filter, payload) => {
    updatePayload = payload;

    return {
      _id: ticket._id,
      ticketNumber: ticket.ticketNumber,
      createdBy: ticket.createdBy,
      assignedTo: null,
      status: "open"
    };
  };

  const reopened = await reopenTicket(
    ticket._id,
    {
      id: "employee-1",
      fullName: "Employee One",
      role: "employee"
    },
    "The issue occurred again"
  );

  assert.equal(reopened.status, "open");
  assert.equal(updatePayload.$set.status, "open");
  assert.equal(updatePayload.$set.statusHistory, undefined);
  assert.equal(updatePayload.$push.statusHistory.status, "open");
  assert.match(
    updatePayload.$push.statusHistory.note,
    /Reason: The issue occurred again/
  );
});

test("employee cannot reopen another employee's ticket", async () => {
  Ticket.findById = async () =>
    makeTicket({ createdBy: "employee-2" });

  await assert.rejects(
    () =>
      reopenTicket(
        "ticket-1",
        {
          id: "employee-1",
          fullName: "Employee One",
          role: "employee"
        },
        "The issue occurred again"
      ),
    (error) => error.statusCode === 403
  );
});

test("admin can reopen another employee's closed ticket", async () => {
  const ticket = makeTicket({ createdBy: "employee-2" });

  Ticket.findById = async () => ticket;
  Ticket.findOneAndUpdate = async () => ({
    _id: ticket._id,
    ticketNumber: ticket.ticketNumber,
    createdBy: ticket.createdBy,
    assignedTo: null,
    status: "open"
  });

  const reopened = await reopenTicket(
    ticket._id,
    {
      id: "admin-1",
      fullName: "HelpSphere Admin",
      role: "admin"
    },
    "Further investigation is required"
  );

  assert.equal(reopened.status, "open");
});

test("reopening restores a valid previous technician assignment", async () => {
  const ticket = makeTicket({ assignedTo: "technician-1" });
  let updatePayload;

  Ticket.findById = async () => ticket;
  User.findOne = () => ({
    select: async () => ({ _id: "technician-1" })
  });
  Ticket.findOneAndUpdate = async (_filter, payload) => {
    updatePayload = payload;

    return {
      _id: ticket._id,
      ticketNumber: ticket.ticketNumber,
      createdBy: ticket.createdBy,
      assignedTo: "technician-1",
      status: "assigned"
    };
  };

  const reopened = await reopenTicket(
    ticket._id,
    {
      id: "employee-1",
      fullName: "Employee One",
      role: "employee"
    },
    "The issue occurred again"
  );

  assert.equal(reopened.status, "assigned");
  assert.equal(updatePayload.$set.status, "assigned");
  assert.equal(updatePayload.$set.assignedTo, "technician-1");
});

test("reopening opens a ticket when the previous technician is invalid", async () => {
  const ticket = makeTicket({ assignedTo: "technician-1" });
  let updatePayload;

  Ticket.findById = async () => ticket;
  Ticket.findOneAndUpdate = async (_filter, payload) => {
    updatePayload = payload;

    return {
      _id: ticket._id,
      ticketNumber: ticket.ticketNumber,
      createdBy: ticket.createdBy,
      assignedTo: null,
      status: "open"
    };
  };

  const reopened = await reopenTicket(
    ticket._id,
    {
      id: "employee-1",
      fullName: "Employee One",
      role: "employee"
    },
    "The issue occurred again"
  );

  assert.equal(reopened.status, "open");
  assert.equal(updatePayload.$set.status, "open");
  assert.equal(updatePayload.$set.assignedTo, null);
});

test("technician cannot reopen a closed ticket", async () => {
  Ticket.findById = async () => makeTicket();

  await assert.rejects(
    () =>
      reopenTicket(
        "ticket-1",
        {
          id: "technician-1",
          fullName: "Technician",
          role: "technician"
        },
        "The issue occurred again"
      ),
    (error) => error.statusCode === 403
  );
});

test("non-closed tickets cannot be reopened", async () => {
  Ticket.findById = async () => makeTicket({ status: "resolved" });

  await assert.rejects(
    () =>
      reopenTicket(
        "ticket-1",
        {
          id: "employee-1",
          fullName: "Employee One",
          role: "employee"
        },
        "The issue occurred again"
      ),
    (error) => error.statusCode === 400
  );
});

test("concurrent reopen requests create only one activity", async () => {
  const ticket = makeTicket();
  let findOneAndUpdateCalls = 0;
  let activityCalls = 0;

  Ticket.findById = async () => ticket;
  Ticket.findOneAndUpdate = async () => {
    findOneAndUpdateCalls += 1;

    if (findOneAndUpdateCalls === 1) {
      return {
        _id: ticket._id,
        ticketNumber: ticket.ticketNumber,
        createdBy: ticket.createdBy,
        assignedTo: null,
        status: "open"
      };
    }

    return null;
  };
  Activity.create = async () => {
    activityCalls += 1;
    return {};
  };

  await reopenTicket(
    ticket._id,
    {
      id: "employee-1",
      fullName: "Employee One",
      role: "employee"
    },
    "The issue occurred again"
  );

  await assert.rejects(
    () =>
      reopenTicket(
        ticket._id,
        {
          id: "employee-1",
          fullName: "Employee One",
          role: "employee"
        },
        "The issue occurred again"
      ),
    (error) => error.statusCode === 409
  );

  assert.equal(findOneAndUpdateCalls, 2);
  assert.equal(activityCalls, 1);
});