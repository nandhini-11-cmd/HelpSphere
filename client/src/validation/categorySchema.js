import * as Yup from "yup";

export const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, "Category name must contain at least 2 characters.")
    .max(60, "Category name cannot exceed 60 characters.")
    .required("Category name is required."),

  description: Yup.string()
    .trim()
    .min(3, "Description must contain at least 3 characters.")
    .max(300, "Description cannot exceed 300 characters.")
    .required("Description is required."),

  isActive: Yup.boolean().required(),
});
