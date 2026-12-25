import * as Yup from "yup";

export const slaSchema = Yup.object({
  responseTimeMinutes: Yup.number()
    .integer("Response time must be a whole number.")
    .min(1, "Response time must be at least 1 minute.")
    .max(10080, "Response time cannot exceed 10080 minutes.")
    .required("Response time is required."),

  resolutionTimeMinutes: Yup.number()
    .integer("Resolution time must be a whole number.")
    .min(1, "Resolution time must be at least 1 minute.")
    .max(43200, "Resolution time cannot exceed 43200 minutes.")
    .required("Resolution time is required."),

  isActive: Yup.boolean().required(),
});
