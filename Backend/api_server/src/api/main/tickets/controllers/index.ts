import HttpSuccess from "@linked/http/HttpSuccess";
import { ensureSession, ensureUser } from "@config/utils/misc";
import { handler } from "@defs/request";
import { getTickets } from "../services/getTickets";
import { createTicket } from "../services/createTicket";
import { editTicket } from "../services/editTicket";
import { unassignSelfFromTicket } from "../services/unassignSelfFromTicket";

export const getTicketsController: handler = async (req, res) => {
  req.purpose = "Get Tickets";
  const user = ensureUser(req.user);
  console.log("Controller received filter:", req.qFilter);
  console.log("Controller received filter:", req.qFilter);


  // Clone existing filter or create empty object
  const filter = { ...req.qFilter };



//   // Parse unassigned query param to filter tickets with no followup assigned
// if (req.query.unassigned === "true") {
//   filter.$or = [
//     // { followup: { $exists: false } },
//     { followup: { $size: 0 } }
//   ];
// }

  // Parse followupUserId query param to filter tickets with that user assigned assigned
// Parse followupUserId query param
if (typeof req.query.followupUserId === "string") {
  if (req.query.followupUserId === "unassigned") {
    filter.followupUser = "unassigned";   // let processTicketFilter handle it
  } else if (req.query.followupUserId !== "all") {
    filter.followupUser = req.query.followupUserId; // normalized key
  }
  delete filter.followupUserId; // cleanup
}



  console.log("🔍 Final Mongo Filter:", JSON.stringify(filter, null, 2));

  // Pass updated filter to service
  const tickets = await getTickets(filter, req.qOptions, user);

  const resp = new HttpSuccess({ data: tickets }, req.purpose);
  res.status(resp.status).json(resp.payload);
};


export const getTicketController: handler = async (req, res) => {
  req.purpose = "Get Ticket";
  const user = ensureUser(req.user);
  const tickets = await getTickets({ _id: req.params.id }, { limit: 1 }, user);
  const ticket = tickets[0];
  const resp = new HttpSuccess({ data: ticket }, req.purpose);
  res.status(resp.status).json(resp.payload);
};

export const createTicketController: handler = async (req, res) => {
  req.purpose = "Create Ticket";
  const data = req.body;
  const user = ensureUser(req.user);

  const ticket = await createTicket(data, user);
  const resp = new HttpSuccess({ data: ticket }, req.purpose, 201);

  res.status(resp.status).json(resp.payload);
};

export const editTicketController: handler = async (req, res) => {
  req.purpose = "Edit Ticket";
  const id = req.params.id;
  const data = req.body;
  const user = ensureUser(req.user);

  const ticket = await editTicket(id, data, user);
  const resp = new HttpSuccess({ data: ticket }, req.purpose, 202);

  res.status(resp.status).json(resp.payload);
};


export const unassignSelfFromTicketController: handler = async (req, res) => {
  req.purpose = "Unassign Self From Ticket";
  const user = ensureUser(req.user);
  const { id } = req.params;

  const ticket = await unassignSelfFromTicket(id, user);
  const resp = new HttpSuccess({ data: ticket }, req.purpose, 202);

  return res.status(resp.status).json(resp.payload);
};