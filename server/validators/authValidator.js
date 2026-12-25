import Joi from "joi";

const registerSchema = Joi.object({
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

  password: Joi.string()
    .min(8)
    .max(128)
    .required()
    .messages({
      "string.empty": "Password is required",
      "string.min": "Password must contain at least 8 characters",
      "string.max": "Password cannot exceed 128 characters",
      "any.required": "Password is required"
    })
});

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .required()
    .messages({
      "string.empty": "Email address is required",
      "string.email": "Please enter a valid email address",
      "any.required": "Email address is required"
    }),

  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Password is required",
      "any.required": "Password is required"
    })
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      "string.empty": "Current password is required",
      "any.required": "Current password is required"
    }),

  newPassword: Joi.string()
    .min(8)
    .max(128)
    .required()
    .invalid(Joi.ref("currentPassword"))
    .messages({
      "string.empty": "New password is required",
      "string.min": "New password must contain at least 8 characters",
      "string.max": "New password cannot exceed 128 characters",
      "any.only": "New password must be different from current password",
      "any.invalid": "New password must be different from current password",
      "any.required": "New password is required"
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref("newPassword"))
    .required()
    .messages({
      "any.only": "Confirm password does not match new password",
      "any.required": "Please confirm your new password"
    })
});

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

const profileSchema = Joi.object({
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

  department: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .optional()
    .messages({
      "string.empty": "Department is required",
      "string.min": "Department must contain at least 2 characters",
      "string.max": "Department cannot exceed 100 characters"
    }),

  specialization: Joi.string()
    .valid(...specializations)
    .optional()
    .messages({
      "any.only": "Please select a valid specialization"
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

export {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  profileSchema
};