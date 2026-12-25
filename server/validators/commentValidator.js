
import Joi from "joi";

const createCommentSchema = Joi.object({
  message: Joi.string()
    .trim()
    .min(2)
    .max(2000)
    .required()
    .messages({
      "string.empty": "Comment message is required",
      "string.min": "Comment must contain at least 2 characters",
      "string.max": "Comment cannot exceed 2000 characters",
      "any.required": "Comment message is required"
    }),

  isInternal: Joi.boolean()
    .default(false)
});

export {
  createCommentSchema
};
