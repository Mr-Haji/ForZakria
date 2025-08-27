import { reqUser } from "@defs/request";
import { processOrdersFilter } from "@modulesA/orders/utils/processing";
import { processPickupsFilter } from "@modulesA/pickups/utils/processing";
import { processPurgesFilter } from "@modulesA/purges/utils/processing";
import { processTicketFilter } from "@modulesA/tickets/utils/processing";
import { connection } from "mongoose";

export const getFollowupAssignedCounts = async (model: string, filter: any, user: reqUser) => {
  // Restrict deleted for non-admins
  if (!["admin", "followup", "commercial"].includes(user.role)) {
    filter["deleted"] = { $ne: true };
  }

  // Apply model-specific filters
  if (model === "orders") filter = await processOrdersFilter(filter, user, true);
  if (model === "pickups") filter = await processPickupsFilter(filter, user);
  if (model === "tickets") filter = await processTicketFilter(filter, user);
  if (model === "purges") filter = await processPurgesFilter(filter, user);

  // Count all docs
  const allCount = await connection.collection(model).countDocuments(filter);

  // Count not-assigned (followup missing or empty array)
  const notAssignedCount = await connection.collection(model).countDocuments({
    ...filter,
    $or: [
      { followup: { $exists: false } },
      { followup: { $size: 0 } }
    ]
  });

  return {
    all: allCount,
    "not-assigned": notAssignedCount
  };
};
