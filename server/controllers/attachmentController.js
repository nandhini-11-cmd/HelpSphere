
import asyncHandler from "../utils/asyncHandler.js";

import {
  uploadAttachment,
  getTicketAttachments
} from "../services/attachmentService.js";

const uploadAttachmentController = asyncHandler(async (req, res) => {
  const attachment = await uploadAttachment(
    req.params.ticketId,
    req.user,
    req.file
  );

  res.status(201).json({
    success: true,
    message: "Attachment uploaded successfully.",
    data: attachment
  });
});

const getTicketAttachmentsController = asyncHandler(async (req, res) => {
  const attachments = await getTicketAttachments(
    req.params.ticketId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Ticket attachments retrieved successfully.",
    data: attachments
  });
});

export {
  uploadAttachmentController,
  getTicketAttachmentsController
};
