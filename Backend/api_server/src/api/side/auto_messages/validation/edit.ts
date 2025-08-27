import { IAutoMessage } from "@defs/auto_message";
import { supportedPages, supportedStatuses } from "@modulesB/common/common";
import Joi from "joi";

export const validateEditAutoMessage = (
  data: any,
): Promise<Partial<Pick<IAutoMessage, "text" | "media" | "target" | "active" | "presenceText" | "awayText" | "presenceTimeSettings" | "awayTimeSettings">>> => {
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
  }).optional();

  const schema = Joi.object({
    target: Joi.object({
      status: Joi.when("pages", {
        is: Joi.array().items(Joi.string().valid("/orders")).has("/orders"),
        then: Joi.string()
          .trim()
          .valid(...supportedStatuses),
        otherwise: Joi.forbidden(),
      }),
      category: Joi.string(),
      subcategories: Joi.array().items(Joi.string().trim()),
      pages: Joi.array().items(
        Joi.string()
          .trim()
          .valid(...supportedPages),
      ),
    }),
    text: Joi.string().allow('').optional(),
    presenceText: Joi.string().allow('').optional(),
    awayText: Joi.string().allow('').optional(),
    presenceTimeSettings: timeSettingsSchema,
    awayTimeSettings: timeSettingsSchema,
    active: Joi.boolean(),
    media: Joi.alternatives().try(
      Joi.object({
        kind: Joi.string().valid("image", "audio").required(),
        link: Joi.string().required(),
      }),
      Joi.valid(null),
    ),
  }).required();

  return schema.validateAsync(data);
};
