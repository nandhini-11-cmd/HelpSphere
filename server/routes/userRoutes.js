import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createTechnicianAccount,
  getUsers,
  updateUserDetails,
  resetTechnicianPasswordController
} from "../controllers/userController.js";

import {
  createTechnicianSchema,
  updateUserSchema
} from "../validators/userValidator.js";

const router = express.Router();

// Reusable validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map((detail) => detail.message)
      });
    }

    req.body = value;
    next();
  };
};

// All routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// Create technician account
router.post(
  "/technicians",
  validate(createTechnicianSchema),
  createTechnicianAccount
);

// Get all employees and technicians
router.get("/", getUsers);

// Update user details or status
router.patch(
  "/:userId",
  validate(updateUserSchema),
  updateUserDetails
);
// Admin resets technician password
router.post(
  "/:userId/reset-password",
  resetTechnicianPasswordController
);
export default router;