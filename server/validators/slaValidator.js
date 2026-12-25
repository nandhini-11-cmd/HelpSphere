
import Joi from "joi";

const updateSLAPolicySchema = Joi.object({
  responseTimeMinutes: Joi.number()
    .integer()
    .min(1)
    .max(10080)
    .required(),

  resolutionTimeMinutes: Joi.number()
    .integer()
    .min(1)
    .max(43200)
    .required(),

  isActive: Joi.boolean().optional()
});

export {
  updateSLAPolicySchema
};
