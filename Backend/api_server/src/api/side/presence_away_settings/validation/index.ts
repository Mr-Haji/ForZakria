import Joi from "joi";

const allowedPages = ["/orders", "/tickets", "/pickups", "/purges"];

export const validatePresenceAwaySettings = async (data: any) => {
  const schema = Joi.object({
    _id: Joi.string().optional(), 
    presenceMessages: Joi.object({
      enabledPages: Joi.array().items(
        Joi.string().valid(...allowedPages)
      ).default(allowedPages)
    }).default({ enabledPages: allowedPages }),
    
    awayMessages: Joi.object({
      enabledPages: Joi.array().items(
        Joi.string().valid(...allowedPages)
      ).default(allowedPages)
    }).default({ enabledPages: allowedPages }),
    
    active: Joi.boolean().default(true),
    date_created: Joi.date().optional(), 
    date_updated: Joi.date().optional()  
  }).unknown(false);

  const { error, value } = schema.validate(data, { stripUnknown: true });
  if (error) throw error;
  
  // Removing fields that shouldn't be saved
  const { _id, date_created, date_updated, ...sanitizedValue } = value;
  return sanitizedValue;
};
