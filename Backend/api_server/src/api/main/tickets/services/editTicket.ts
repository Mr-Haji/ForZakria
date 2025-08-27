import ClientError from "../../../../config/linked/errors/ClientError";
import Ticket from "../../../../config/linked/models/Ticket";
import { reqUser } from "../../../../config/linked/types/request";
import { createEvent } from "../../../../config/utils/misc";
import { validateEditTicket } from "../validation/edit";

export const editTicket = async (id: string, data: any, user: reqUser) => {
  const ticket = await Ticket.findOne({ _id: id });
  if (!ticket) {
    throw new ClientError(`Ticket ${id} not found`, `Ticket ${id} non trouvée`);
  }

  const fields = await validateEditTicket(data, ticket.status, user.role);
  if (Array.isArray(fields.tags)) {
    let currentTags = ticket.tags || [];
    // check removed tags
    for (const tag of ticket.tags || []) {
      if ((fields.tags as unknown as string[]).includes(tag.color)) continue;
      // if not included in the new list get rid of it
      if (!["admin", "followup", "bot"].includes(user.role)) {
        throw new ClientError(`tag cannot be removed`);
      }
      currentTags = currentTags.filter(currentTag => currentTag.color !== tag.color);
    }

    // if not present in old list add it
    for (const tag of fields.tags! as unknown as string[]) {
      const isNew = !ticket.tags?.find(currentTag => currentTag.color === tag);
      if (!isNew) continue;
      currentTags.push({ color: tag, date: new Date() });
    }
    ticket.tags = currentTags;
  }

  if (fields.support_request) {
    const created_by = { _id: user._id, role: user.role, name: user.name };
    ticket.support_requests = ticket.support_requests || [];
    ticket.support_requests.push({ ...fields.support_request, created_by });
  }

  if (fields.title) {
    ticket.title = fields.title;
    ticket.events ??= [];
    ticket.events.push(createEvent(user, `Title updated`, `Titre modifié`));
  }

  if (fields.status) {
    ticket.status = fields.status;
    ticket.events ??= [];
    ticket.events.push(createEvent(user, `Status updated to '${fields.status}'`, `Statut modifié à '${fields.status}'`));
  }

// Update followup users array if provided (only admin or followup roles allowed)
if (Array.isArray(fields.followup)) {
  if (!["admin", "followup"].includes(user.role)) {
    throw new ClientError(`You are not allowed to edit followups`);
  }

  const oldFollowups = ticket.followup?.map(f => f._id.toString()) || [];
  const newFollowups = fields.followup.map(f => f._id.toString());

  const added = fields.followup.filter(f => !oldFollowups.includes(f._id.toString()));
  const removed = ticket.followup?.filter(f => !newFollowups.includes(f._id.toString()));

  ticket.followup = fields.followup;

  ticket.events ??= [];
  if (added.length) {
    ticket.events.push(
      createEvent(user, `Added followup: ${added.map(f => f.name).join(", ")}`, 
                        `Ajout du suivi : ${added.map(f => f.name).join(", ")}`));
  }
  if (removed?.length) {
    ticket.events.push(
      createEvent(user, `Removed followup: ${removed.map(f => f.name).join(", ")}`, 
                        `Suppression du suivi : ${removed.map(f => f.name).join(", ")}`));
  }
}

  if (typeof fields.desired_date !== "undefined") {
    if (!fields.desired_date) {
      ticket.desired_date = undefined;
      ticket.desired_time = undefined;
    } else {
      const eventMessages: { [key: string]: string } = {
        client: "reporter par le client",
        support: "reporter par le support", 
        technical: "reporter pour problème technique",
        system: "reporter automatiquement"
      };
      const eventTextFr = eventMessages[fields.postponedBy || "client"] || "reporter";
      const eventTextEn = "Reported"; 
      
      ticket.events ??= [];
      ticket.events.push(createEvent(user, eventTextEn, eventTextFr));
      ticket.desired_date = fields.desired_date;
      ticket.desired_time = fields.desired_time;
    }
  }

  await ticket.save();

  return ticket;
};
