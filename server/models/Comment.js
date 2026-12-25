
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    // Ticket associated with this comment.
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true
    },

    // User who added the comment or internal note.
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Comment or internal note content.
    message: {
      type: String,
      required: [true, "Comment message is required"],
      trim: true,
      minlength: [2, "Comment must contain at least 2 characters"],
      maxlength: [2000, "Comment cannot exceed 2000 characters"]
    },

    // Internal notes are visible only to authorized staff.
    isInternal: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Retrieve ticket conversations chronologically.
commentSchema.index({
  ticket: 1,
  createdAt: 1
});

// Retrieve comments written by a particular user.
commentSchema.index({
  author: 1,
  createdAt: -1
});

// Retrieve public comments and internal notes separately.
commentSchema.index({
  ticket: 1,
  isInternal: 1,
  createdAt: 1
});

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
