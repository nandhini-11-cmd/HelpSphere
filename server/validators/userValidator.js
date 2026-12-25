import Joi from "joi";

const specializations = [
  "Hardware Support",
  "Software Support",
  "Network Support",
  "Database Support",
  "System Administration",
  "Security Support",
  "IT Infrastructure",
  "Other"
];

// Create technician validation
const createTechnicianSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      "string.empty": "Full name is required",
      "string.min": "Full name must contain at least 3 characters",
      "string.max": "Full name cannot exceed 100 characters",
      "any.required": "Full name is required"
    }),

  email: Joi.string()
    .trim()
    .email()
    .max(254)
    .required()
    .messages({
      "string.empty": "Email address is required",
      "string.email": "Please enter a valid email address",
      "any.required": "Email address is required"
    }),

  employeeId: Joi.string()
    .trim()
    .uppercase()
    .min(2)
    .max(30)
    .required()
    .messages({
      "string.empty": "Employee ID is required",
      "any.required": "Employee ID is required"
    }),

  department: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      "string.empty": "Department is required",
      "any.required": "Department is required"
    }),

  specialization: Joi.string()
    .valid(...specializations)
    .required()
    .messages({
      "any.only": "Please select a valid specialization",
      "any.required": "Specialization is required"
    }),

  specializationDetails: Joi.when("specialization", {
    is: "Other",
    then: Joi.string()
      .trim()
      .min(3)
      .max(100)
      .required()
      .messages({
        "string.empty": "Please specify the specialization",
        "any.required": "Please specify the specialization"
      }),
    otherwise: Joi.string().allow("", null).optional()
  })
});

// Update user details validation
const updateUserSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .min(3)
    .max(100),

  department: Joi.string()
    .trim()
    .min(2)
    .max(100),

  specialization: Joi.string()
    .valid(...specializations),

  specializationDetails: Joi.string()
    .trim()
    .min(3)
    .max(100),

  status: Joi.string()
    .valid("active", "inactive")
}).min(1).messages({
  "object.min": "At least one field is required for updating"
});

export {
  createTechnicianSchema,
  updateUserSchema
};