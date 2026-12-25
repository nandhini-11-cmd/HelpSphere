
import asyncHandler from "../utils/asyncHandler.js";
import {
  getTicketComments,
  addComment
} from "../services/commentService.js";

const getTicketCommentsController = asyncHandler(async (req, res) => {
  const comments = await getTicketComments(
    req.params.ticketId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Ticket comments retrieved successfully.",
    data: comments
  });
});

const addCommentController = asyncHandler(async (req, res) => {
  const comment = await addComment(
    req.params.ticketId,
    req.user,
    req.body
  );

  res.status(201).json({
    success: true,
    message: comment.isInternal
      ? "Internal note added successfully."
      : "Comment added successfully.",
    data: comment
  });
});

export {
  getTicketCommentsController,
  addCommentController
};
