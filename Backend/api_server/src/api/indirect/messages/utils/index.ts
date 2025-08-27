import Order from "@models/Order";
import Transfer from "@models/Transfer";
import Pickup from "@models/Pickup";
import Container from "@models/Container";
import ClientError from "@linked/errors/ClientError";
import { QueryOptions } from "mongoose";
import Ticket from "../../../../config/linked/models/Ticket";
import Purge from "@models/Purge";

export const getDocument = async (id: string, options?: QueryOptions) => {
  // let projection = !options?.projection ? "messages" : undefined;
  if (id.startsWith("or")) {
    return {
      document: await Order.findOne({ _id: id }, undefined, {
        projection: { ...options, messages: 1, status: 1, refused: 1, autoMessageSent: 1, mainTextSent: 1, presenceAwaySent: 1, presenceText: 1, awayText: 1, presenceTimeSettings: 1, awayTimeSettings: 1, timestamps: 1 },
      }).select({}),
      model: "orders",
    };
  }
  if (id.startsWith("tr")) {
    return { document: await Transfer.findOne({ _id: id }, undefined, options).select("messages autoMessageSent mainTextSent presenceAwaySent presenceText awayText presenceTimeSettings awayTimeSettings timestamps"), model: "transfers" };
  }
  if (id.startsWith("pi")) {
    return { document: await Pickup.findOne({ _id: id }, undefined, options).select("messages autoMessageSent mainTextSent presenceAwaySent presenceText awayText presenceTimeSettings awayTimeSettings timestamps"), model: "pickups" };
  }
  if (id.startsWith("co")) {
    return { document: await Container.findOne({ _id: id }, undefined, options).select("messages autoMessageSent mainTextSent presenceAwaySent presenceText awayText presenceTimeSettings awayTimeSettings timestamps"), model: "containers" };
  }
  if (id.startsWith("ti")) {
    return {
      document: await Ticket.findOne({ _id: id }, undefined, options).select("messages followup status autoMessageSent mainTextSent presenceAwaySent presenceText awayText presenceTimeSettings awayTimeSettings timestamps"),
      model: "tickets",
    };
  }
  if (id.startsWith("pu")) {
    return { document: await Purge.findOne({ _id: id }, undefined, options).select("messages autoMessageSent mainTextSent presenceAwaySent presenceText awayText presenceTimeSettings awayTimeSettings timestamps"), model: "purges" };
  }

  throw new ClientError(`Route not found`, `Route introuvable`);
};
