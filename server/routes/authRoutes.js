import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  register,
  login,
  updatePassword,
  updateProfileDetails,
  logout,
  getCurrentUser
} from "../controllers/authController.js";

import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  profileSchema
} from "../validators/authValidator.js";

const router = express.Router();

// Validation middleware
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

// Employee registration
router.post("/register", validate(registerSchema), register);

// User login
router.post("/login", validate(loginSchema), login);

router.put(
  "/change-password",
  protect,
  validate(changePasswordSchema),
  updatePassword
);

router.patch(
  "/profile",
  protect,
  validate(profileSchema),
  updateProfileDetails
);

router.post("/logout", protect, logout);
router.get("/me", protect, getCurrentUser);

export default router;