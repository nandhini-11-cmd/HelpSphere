import Joi from "joi";

// Employee creates a ticket
const createTicketSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(5)
    .max(150)
    .required()
    .messages({
      "string.empty": "Ticket title is required",
      "string.min": "Title must contain at least 5 characters",
      "string.max": "Title cannot exceed 150 characters",
      "any.required": "Ticket title is required"
    }),

  description: Joi.string()
    .trim()
    .min(10)
    .max(3000)
    .required()
    .messages({
      "string.empty": "Ticket description is required",
      "string.min": "Description must contain at least 10 characters",
      "string.max": "Description cannot exceed 3000 characters",
      "any.required": "Ticket description is required"
    }),

  category: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "string.hex": "Invalid category ID",
      "string.length": "Invalid category ID",
      "any.required": "Please select a category"
    }),

  priority: Joi.string()
    .valid("critical", "high", "medium", "low")
    .default("medium")
    .messages({
      "any.only": "Please select a valid priority"
    })
});

// Employee can edit an unassigned ticket
const updateTicketSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(5)
    .max(150),

  description: Joi.string()
    .trim()
    .min(10)
    .max(3000),

  category: Joi.string()
    .hex()
    .length(24),

  priority: Joi.string()
    .valid("critical", "high", "medium", "low")
}).min(1).required().messages({
  "object.min": "At least one field is required for updating"
});

// Admin assigns or reassigns a technician
const assignTicketSchema = Joi.object({
  technicianId: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "string.hex": "Invalid technician ID",
      "string.length": "Invalid technician ID",
      "any.required": "Technician ID is required"
    })
});

// Technician updates ticket status
const updateTicketStatusSchema = Joi.object({
  status: Joi.string()
    .valid("in_progress", "resolved")
    .required(),

  resolutionNotes: Joi.when("status", {
    is: "resolved",
    then: Joi.string()
      .trim()
      .min(10)
      .max(2000)
      .required()
      .messages({
        "string.empty": "Resolution notes are required",
        "string.min": "Resolution notes must contain at least 10 characters",
        "any.required": "Resolution notes are required"
      }),
    otherwise: Joi.forbidden()
  })
});

// Employee confirms resolution
const closeTicketSchema = Joi.object({
  note: Joi.string()
    .trim()
    .max(500)
    .allow("")
    .optional()
});

// Employee or admin reopens a closed ticket
const reopenTicketSchema = Joi.object({
  reason: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .required()
    .messages({
      "string.empty": "Please explain why the ticket is being reopened",
      "string.min": "Reopening reason must contain at least 5 characters",
      "any.required": "Reopening reason is required"
    })
});

export {
  createTicketSchema,
  updateTicketSchema,
  assignTicketSchema,
  updateTicketStatusSchema,
  closeTicketSchema,
  reopenTicketSchema
};