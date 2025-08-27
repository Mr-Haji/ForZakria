import { IAutoMessage } from "@defs/auto_message";
import { supportedPages, supportedStatuses } from "@modulesB/common/common";
import Joi from "joi";

export const validateCreateAutoMessage = (data: any): Promise<Pick<IAutoMessage, "text" | "presenceText" | "awayText" | "media" | "target" | "active" | "presenceTimeSettings" | "awayTimeSettings">> => {
  const timeSettingsSchema = Joi.object({
    useStoreHours: Joi.boolean().default(true),
    customStartTime: Joi.when('useStoreHours', {
      is: false,
      then: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      otherwise: Joi.optional()
    }),
    customEndTime: Joi.when('useStoreHours', {
      is: false,
      then: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
      otherwise: Joi.optional()
    })
  }).default({ useStoreHours: true });

  const schema = Joi.object({
    target: Joi.object({
      status: Joi.when("pages", {
        is: Joi.array().items(Joi.string().valid("/orders")).has("/orders"),
        then: Joi.string()
          .trim()
          .valid(...supportedStatuses)
          .required(),
        otherwise: Joi.forbidden(),
      }),
      category: Joi.string().required(),
      subcategories: Joi.array().items(Joi.string().trim()),
      pages: Joi.array().items(
        Joi.string()
          .trim()
          .valid(...supportedPages),
      ),
    }).required(),
    text: Joi.string().allow('').optional(),
    presenceText: Joi.string().allow('').optional(),
    awayText: Joi.string().allow('').optional(),
    presenceTimeSettings: timeSettingsSchema,
    awayTimeSettings: timeSettingsSchema,
    media: Joi.alternatives().try(
      Joi.object({
        kind: Joi.string().valid("image", "audio").required(),
        link: Joi.string().required(),
      }),
      Joi.valid(null),
    ),
    active: Joi.boolean().default(false),
  }).custom((value, helpers) => {
    if (!value.text && !value.presenceText && !value.awayText) {
      return helpers.error('any.custom', { 
        message: 'At least one of message, presence text, or away text must be provided' 
      });
    }
    return value;
  });

  return schema.validateAsync(data);
};
