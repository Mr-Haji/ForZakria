import Joi from "joi";

type payload = { 
  title: string;
  followup?: { _id: string; name: string; phone: string; image?: string }[];
  reportedAt?: string;          // Optional date as string from input
  selectReported?: boolean;     // Optional boolean flag
};

export const validateCreateTicket = (data: any): Promise<payload> => {
  const userSchema = Joi.object({
    _id: Joi.string().required(),
    name: Joi.string().required(),
    phone: Joi.string().required(),
    image: Joi.string().optional().allow(null, ""),
  });

  const schema = Joi.object({
    title: Joi.string().trim().lowercase().required(),
    followup: Joi.array().items(userSchema).optional(),
    reportedAt: Joi.date().optional(),          // Validate date if provided
    selectReported: Joi.boolean().optional(),   // Validate boolean if provided
  }).required();

  return schema.validateAsync(data);
};
