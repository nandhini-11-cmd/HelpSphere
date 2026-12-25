
import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email address is required."),

  password: Yup.string()
    .required("Password is required.")
});

export const registerSchema = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(3, "Name must contain at least 3 characters.")
    .max(100, "Name cannot exceed 100 characters.")
    .required("Full name is required."),

  email: Yup.string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email address is required."),

  employeeId: Yup.string()
    .trim()
    .max(30, "Employee ID cannot exceed 30 characters.")
    .matches(
      /^[A-Za-z0-9_-]+$/,
      "Employee ID can contain letters, numbers, hyphens and underscores."
    )
    .required("Employee ID is required."),

  department: Yup.string()
    .trim()
    .required("Department is required."),

  password: Yup.string()
    .min(8, "Password must contain at least 8 characters.")
    .required("Password is required."),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match.")
    .required("Confirm your password.")
});
export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string()
    .required("Current password is required"),

  newPassword: Yup.string()
    .min(8, "Password must contain at least 8 characters")
    .required("New password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords do not match")
    .required("Please confirm your new password"),
});

export const profileSchema = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(3, "Name must contain at least 3 characters.")
    .max(100, "Name cannot exceed 100 characters.")
    .required("Full name is required."),

  department: Yup.string()
    .trim()
    .min(2, "Department must contain at least 2 characters.")
    .max(100, "Department cannot exceed 100 characters."),

  specialization: Yup.string().oneOf([
    "Hardware Support",
    "Software Support",
    "Network Support",
    "Database Support",
    "System Administration",
    "Security Support",
    "IT Infrastructure",
    "Other",
  ]),

  specializationDetails: Yup.string()
    .trim()
    .when("specialization", {
      is: "Other",
      then: (schema) =>
        schema
          .min(3, "Specialization details must contain at least 3 characters.")
          .max(100, "Specialization details cannot exceed 100 characters.")
          .required("Please specify your specialization."),
      otherwise: (schema) => schema.notRequired(),
    }),
});

export const technicianSchema = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(3, "Name must contain at least 3 characters.")
    .max(100, "Name cannot exceed 100 characters.")
    .required("Full name is required."),

  email: Yup.string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email address is required."),

  employeeId: Yup.string()
    .trim()
    .max(30, "Employee ID cannot exceed 30 characters.")
    .matches(
      /^[A-Za-z0-9_-]+$/,
      "Employee ID can contain letters, numbers, hyphens and underscores."
    )
    .required("Employee ID is required."),

  department: Yup.string()
    .trim()
    .min(2, "Department must contain at least 2 characters.")
    .required("Department is required."),

  specialization: Yup.string()
    .oneOf(
      [
        "Hardware Support",
        "Software Support",
        "Network Support",
        "Database Support",
        "System Administration",
        "Security Support",
        "IT Infrastructure",
        "Other",
      ],
      "Select a valid specialization."
    )
    .required("Specialization is required."),

  specializationDetails: Yup.string()
    .trim()
    .when("specialization", {
      is: "Other",
      then: (schema) =>
        schema
          .min(3, "Specialization details must contain at least 3 characters.")
          .required("Please specify the specialization."),
      otherwise: (schema) => schema.notRequired(),
    }),
});
