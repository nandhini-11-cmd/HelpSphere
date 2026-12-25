
import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    // Ticket associated with the uploaded file.
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true
    },

    // User who uploaded the attachment.
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Original file name.
    fileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255
    },

    // Cloudinary file URL.
    fileUrl: {
      type: String,
      required: true,
      trim: true
    },

    // Cloudinary public ID used for file management.
    publicId: {
      type: String,
      required: true,
      trim: true
    },

    // MIME type of the uploaded file.
    fileType: {
      type: String,
      required: true,
      trim: true
    },

    // File size in bytes.
    fileSize: {
      type: Number,
      required: true,
      min: [1, "File size must be greater than zero"],
      max: [5 * 1024 * 1024, "File size cannot exceed 5 MB"]
    }
  },
  {
    timestamps: true
  }
);

// Retrieve attachments belonging to a ticket.
attachmentSchema.index({
  ticket: 1,
  createdAt: 1
});

// Retrieve files uploaded by a particular user.
attachmentSchema.index({
  uploadedBy: 1
});

const Attachment = mongoose.model(
  "Attachment",
  attachmentSchema
);

export default Attachment;
