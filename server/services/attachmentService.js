
import { Readable } from "stream";

import cloudinary from "../config/cloudinary.js";
import Attachment from "../models/Attachment.js";
import Ticket from "../models/Ticket.js";
import ApiError from "../utils/ApiError.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
];

// Check whether the user can access the ticket.
const checkTicketAccess = (ticket, user) => {
  if (user.role === "admin") {
    return;
  }

  if (
    user.role === "employee" &&
    ticket.createdBy.toString() === user.id
  ) {
    return;
  }

  if (
    user.role === "technician" &&
    ticket.assignedTo?.toString() === user.id
  ) {
    return;
  }

  throw new ApiError(
    403,
    "You do not have permission to access attachments for this ticket."
  );
};

// Validate the uploaded file.
const validateFile = (file) => {
  if (!file || !file.buffer) {
    throw new ApiError(400, "Please select a file to upload.");
  }

  if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
    throw new ApiError(
      400,
      "Unsupported file type. Please upload an image, PDF, DOC, DOCX, XLS or XLSX file."
    );
  }

  if (file.size <= 0) {
    throw new ApiError(400, "Uploaded file is empty.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new ApiError(400, "File size cannot exceed 5 MB.");
  }
};

// Upload file to Cloudinary.
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "helpsphere/ticket-attachments",
        resource_type: "auto"
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new ApiError(
              500,
              "File upload failed. Please try again."
            )
          );
        }

        resolve(result);
      }
    );

    const readableStream = Readable.from(file.buffer);

    readableStream.on("error", () => {
      uploadStream.destroy();

      reject(
        new ApiError(
          500,
          "Unable to process the uploaded file."
        )
      );
    });

    uploadStream.on("error", () => {
      reject(
        new ApiError(
          500,
          "File upload failed. Please try again."
        )
      );
    });

    readableStream.pipe(uploadStream);
  });
};

// Upload an attachment for a ticket.
const uploadAttachment = async (ticketId, user, file) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found.");
  }

  checkTicketAccess(ticket, user);

  validateFile(file);

  const result = await uploadToCloudinary(file);

  try {
    const attachment = await Attachment.create({
      ticket: ticketId,
      uploadedBy: user.id,
      fileName: file.originalname,
      fileUrl: result.secure_url,
      publicId: result.public_id,
      fileType: file.mimetype,
      fileSize: file.size
    });

    return attachment.populate(
      "uploadedBy",
      "fullName role"
    );
  } catch (error) {
    // Remove the Cloudinary file if database saving fails.
    await cloudinary.uploader.destroy(
      result.public_id,
      {
        resource_type: result.resource_type
      }
    ).catch((cleanupError) => {
      console.error(
        "Cloudinary cleanup failed:",
        cleanupError.message
      );
    });

    throw error;
  }
};

// Get attachments belonging to a ticket.
const getTicketAttachments = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found.");
  }

  checkTicketAccess(ticket, user);

  return Attachment.find({
    ticket: ticketId
  })
    .populate("uploadedBy", "fullName role")
    .sort({ createdAt: 1 });
};

export {
  uploadAttachment,
  getTicketAttachments
};
