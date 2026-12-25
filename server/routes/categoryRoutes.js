import express from "express";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";

import {
  createCategoryController,
  getCategoriesController,
  updateCategoryController
} from "../controllers/categoryController.js";

import {
  createCategorySchema,
  updateCategorySchema
} from "../validators/categoryValidator.js";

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

// Authentication and first-login password restriction
router.use(protect, forcePasswordChange);

// Get categories (all authenticated users)
router.get("/", getCategoriesController);

// Admin-only category creation
router.post(
  "/",
  authorizeRoles("admin"),
  validate(createCategorySchema),
  createCategoryController
);

// Admin-only category update
router.patch(
  "/:categoryId",
  authorizeRoles("admin"),
  validate(updateCategorySchema),
  updateCategoryController
);

export default router;