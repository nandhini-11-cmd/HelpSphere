import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";
import ApiError from "../utils/ApiError.js";

import {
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
} from "../controllers/ticketController.js";

import {
  createTicketSchema,
  updateTicketSchema,
  assignTicketSchema,
  updateTicketStatusSchema,
  closeTicketSchema,
  reopenTicketSchema
} from "../validators/ticketValidator.js";

const router = express.Router();

// Reusable validation middleware
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body ?? {}, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    return next(
      new ApiError(
        400,
        error.details.map((detail) => detail.message).join(", ")
      )
    );
  }

  req.body = value;
  next();

};

// All ticket routes require authentication and completed first-login password change
router.use(protect, forcePasswordChange);

// Employee creates a ticket
router.post(
  "/",
  authorizeRoles("employee"),
  validate(createTicketSchema),
  createTicketController
);

// Employee gets own tickets
router.get(
  "/my-tickets",
  authorizeRoles("employee"),
  getMyTicketsController
);

// Technician gets assigned tickets
router.get(
  "/assigned",
  authorizeRoles("technician"),
  getAssignedTicketsController
);

// Admin gets all tickets
router.get(
  "/",
  authorizeRoles("admin"),
  getAllTicketsController
);

// Admin assigns or reassigns a technician
router.patch(
  "/:ticketId/assign",
  authorizeRoles("admin"),
  validate(assignTicketSchema),
  assignTicketController
);

// Technician updates ticket status
router.patch(
  "/:ticketId/status",
  authorizeRoles("technician"),
  validate(updateTicketStatusSchema),
  updateTicketStatusController
);

// Employee closes a resolved ticket
router.patch(
  "/:ticketId/close",
  authorizeRoles("employee"),
  validate(closeTicketSchema),
  closeTicketController
);

// Employee or admin reopens a closed ticket
router.patch(
  "/:ticketId/reopen",
  authorizeRoles("employee", "admin"),
  validate(reopenTicketSchema),
  reopenTicketController
);

// Employee edits an unassigned ticket
router.patch(
  "/:ticketId",
  authorizeRoles("employee"),
  validate(updateTicketSchema),
  updateTicketController
);

// Get an individual ticket (role and ownership checks in service)
router.get(
  "/:ticketId",
  authorizeRoles("admin", "technician", "employee"),
  getTicketController
);

export default router;