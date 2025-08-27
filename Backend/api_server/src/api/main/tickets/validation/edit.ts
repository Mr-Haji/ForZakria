import Joi from "joi";
import { ITicket } from "../../../../config/linked/types/ticket";
import { IUser } from "@defs/user";
import { dateValidator } from "@config/utils/misc"; 

export const validateEditTicket = (
  data: any,
  status: ITicket["status"],
  userRole: string
): Promise<
  Partial<
    Pick<ITicket, "title" | "status" | "tags" | "followup" | "desired_date" | "desired_time"> & {
      support_request?: {
        category: string;
        sub_category?: string;
        created_by: Pick<IUser, "_id" | "role" | "name">;
        date: Date;
      };
      postponedBy?: string; //  for message generation
    }
  >
> => {
  const followupSchema = Joi.array().items(
    Joi.object({
      _id: Joi.string().required(),
      name: Joi.string().required(),
      phone: Joi.string().required(),
      image: Joi.string().optional().allow(null, ""),
    })
  );

  const schema = Joi.object({
    title: Joi.string().trim().lowercase(),
    status: ["admin", "followup"].includes(userRole)
      ? Joi.string().valid(...getStatus(status))
      : Joi.forbidden(),
    tags: userRole !== "client"
      ? Joi.array().items(Joi.string().lowercase())
      : Joi.forbidden(),
    support_request: ["followup", "client"].includes(userRole)
      ? Joi.object({
          category: Joi.string().trim().required(),
          sub_category: Joi.string().trim(),
        })
      : Joi.forbidden(),
    followup: ["admin", "followup"].includes(userRole)
      ? followupSchema
      : Joi.forbidden(),
    desired_date: Joi.string().trim().custom(dateValidator).allow(""),     
    desired_time: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).allow(""), 
    postponedBy: Joi.string().trim().allow(""),  
  }).required();

  return schema.validateAsync(data);
};

function getStatus(currentStatus: ITicket["status"]) {
  if (currentStatus === "closed") return ["opened"];
  if (currentStatus === "opened") return ["closed", "urgent", "stalled"];
  if (currentStatus === "urgent") return ["opened", "stalled", "closed"];
  if (currentStatus === "stalled") return ["opened", "urgent", "closed"];
  throw new Error(`unknown status ${currentStatus}`);
}
