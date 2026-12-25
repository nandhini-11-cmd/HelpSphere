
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
