import assert from "assert";
import Ticket from "../../../../config/linked/models/Ticket";
import { reqUser } from "../../../../config/linked/types/request";
import { TICKET_API_VERSION } from "../../../../config/linked/types/ticket";
import { createEvent, getDocumentClient } from "../../../../config/utils/misc";
import { getClientFollowup } from "../utils";
import { validateCreateTicket } from "../validation/create";

export const createTicket = async (data: any, user: reqUser) => {
  assert(user.role === "client");
  const fields = await validateCreateTicket(data);

  const ticket = new Ticket({
    title: fields.title,
    status: "opened",
    messages: [],
    client: await getDocumentClient(user),
    events: [createEvent(user, "Ticket Created", "Ticket Créé")],
    api_version: TICKET_API_VERSION,
    // Add new fields here
    reportedAt: fields.reportedAt ? new Date(fields.reportedAt) : undefined,
    selectReported: fields.selectReported || false,
  });

  ticket.timestamps.opened = ticket.timestamps.created;

  if (fields.followup && Array.isArray(fields.followup) && fields.followup.length > 0) {
    ticket.followup = fields.followup;
  } else {
    const assigned_followup = await getClientFollowup(user.client._id);
    ticket.followup = assigned_followup ? [assigned_followup] : [];
  }

  await ticket.save();

  // Send message if selectReported is true
  if (ticket.selectReported) {
    // Call messaging service to send customized message to client
    // await sendReportedMessage(ticket, user);
  }

  return ticket;
};

