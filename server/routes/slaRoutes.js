
import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";

import ApiError from "../utils/ApiError.js";

import {
  updateSLAPolicySchema
} from "../validators/slaValidator.js";

import {
  getSLAPoliciesController,
  updateSLAPolicyController,
  getOverdueTicketsController,
  getSLAOverviewController,
  getTicketSLAStatusController
} from "../controllers/slaController.js";

const router = express.Router();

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

router.use(protect, forcePasswordChange);

// Only admins can access SLA management.
router.use(authorizeRoles("admin"));

// Get all SLA policies.
router.get("/", getSLAPoliciesController);

// Get SLA dashboard statistics.
router.get("/overview", getSLAOverviewController);

// Get overdue tickets.
router.get("/overdue", getOverdueTicketsController);

// Get SLA status for an individual ticket.
router.get("/ticket/:ticketId", getTicketSLAStatusController);

// Update SLA policy.
router.patch(
  "/:priority",
  validate(updateSLAPolicySchema),
  updateSLAPolicyController
);

export default router;
