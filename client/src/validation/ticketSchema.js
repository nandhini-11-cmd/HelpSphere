import * as Yup from "yup";

export const reopenTicketSchema = Yup.object({
  reason: Yup.string()
    .trim()
    .min(5, "Reopening reason must contain at least 5 characters.")
    .max(500, "Reopening reason cannot exceed 500 characters.")
    .required("Reopening reason is required."),
});