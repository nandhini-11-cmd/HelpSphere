
import express from "express";

import protect from "../middleware/authMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";
import uploadSingleFile from "../middleware/uploadMiddleware.js";

import {
  uploadAttachmentController,
  getTicketAttachmentsController
} from "../controllers/attachmentController.js";

const router = express.Router();

router.use(protect, forcePasswordChange);

// Upload an attachment to a ticket.
router.post(
  "/:ticketId",
  uploadSingleFile,
  uploadAttachmentController
);

// Retrieve attachments belonging to a ticket.
router.get(
  "/:ticketId",
  getTicketAttachmentsController
);

export default router;
