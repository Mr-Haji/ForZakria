import PermissionError from "@config/linked/errors/PermissionError";
import Ticket from "@models/Ticket"; // adjust path
// import { NotFoundError, PermissionError } from "@linked/errors"; 
import ClientError from "@config/linked/errors/ClientError";
import { reqUser } from "@defs/request";
import { genString } from "@config/linked/utils";
import { IEvent } from "@defs/events";
import { createEvent } from "@config/utils/misc";

export async function unassignSelfFromTicket(ticketId: string, user: reqUser) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new ClientError("Ticket not found", "Ticket introuvable", "client");

  // Check if user is currently assigned as followup
  const isFollowup = (ticket.followup || []).some(
  (f: any) => f._id?.toString() === user._id.toString()
);

  if (!isFollowup) {
    throw new PermissionError(
      "You are not assigned as a followup on this ticket",
      "Vous n'êtes pas assigné comme suivi sur ce ticket",
      403
    );
  }

  // Remove the user from followup list
ticket.followup = (ticket.followup || []).filter(
  (f: any) => f._id?.toString() !== user._id.toString()
);

  // 3️⃣ Append new event

ticket.events?.push(createEvent(user, `${user.name} unassigned himself from ticket`, `${user.name} s'est désaffecté du ticket`));


 // 4️⃣ Save updated ticket
  await ticket.save();

  // 5️⃣ Return updated ticket (optional populate)
  return await Ticket.findById(ticketId)
    .populate("followup") // if you need followup details
    .lean();
}


