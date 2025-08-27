import { reqUser } from "@defs/request";
import { FilterQuery, QueryOptions } from "mongoose";
import { processRawTickets, processTicketFilter } from "../utils/processing";
import { ITicket } from "@defs/ticket";
import Ticket from "@models/Ticket";

export const getTickets = async (
  filter: FilterQuery<ITicket> = {},
  options: QueryOptions = {},
  user: reqUser,
  skipFilters?: boolean
) => {
  options.projection ??= { 
    events: { $slice: -1 }, 
    messages: { $slice: -1 },
    desired_date: 1,    
    desired_time: 1,    
    client: 1,          
    title: 1,           
    status: 1,
    tags: 1,
    timestamps: 1,
    followup: 1,
    support_requests: 1,  
    rating: 1            
  };

  // options.sort ??= { "timestamps.updated": -1 };

  const originalFilter = { ...filter };

  if (!skipFilters) {
    filter = await processTicketFilter(filter, user);
  }

  const tickets = await Ticket.find(filter, undefined, options).lean();
  return await processRawTickets(tickets, user, originalFilter); 
};
