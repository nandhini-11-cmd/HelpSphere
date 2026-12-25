import Joi from "joi";

// Create category validation
const createCategorySchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(60)
    .required()
    .messages({
      "string.empty": "Category name is required",
      "string.min": "Category name must contain at least 2 characters",
      "string.max": "Category name cannot exceed 60 characters",
      "any.required": "Category name is required"
    }),

  description: Joi.string()
    .trim()
    .min(3)
    .max(300)
    .required()
    .messages({
      "string.empty": "Category description is required",
      "string.min": "Description must contain at least 3 characters",
      "string.max": "Description cannot exceed 300 characters",
      "any.required": "Category description is required"
    }),

  isActive: Joi.boolean().optional()
});

// Update category validation
const updateCategorySchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(60),

  description: Joi.string()
    .trim()
    .min(3)
    .max(300),

  isActive: Joi.boolean()
}).min(1).messages({
  "object.min": "At least one field is required for updating"
});

export {
  createCategorySchema,
  updateCategorySchema
};