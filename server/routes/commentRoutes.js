
import express from "express";

import protect from "../middleware/authMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";

import ApiError from "../utils/ApiError.js";

import {
  createCommentSchema
} from "../validators/commentValidator.js";

import {
  getTicketCommentsController,
  addCommentController
} from "../controllers/commentController.js";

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

// Get comments and internal notes based on user permissions.
router.get("/:ticketId", getTicketCommentsController);

// Add a public comment or internal note.
router.post(
  "/:ticketId",
  validate(createCommentSchema),
  addCommentController
);

export default router;
