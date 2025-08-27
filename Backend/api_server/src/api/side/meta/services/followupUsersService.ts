import Ticket from "@models/Ticket";
import User from "@models/User";

export async function getFollowupUsers() {
  // Total ticket count (for "All")
  const totalTickets = await Ticket.countDocuments({});

  // Count unassigned tickets (followup missing or empty array)
  const unassignedCount = await Ticket.countDocuments({
    $or: [
      { followup: { $exists: false } },
      { followup: { $size: 0 } }
    ]
  });

  // Get distinct followup IDs from tickets where followup is not empty
  const followupUserIds = await Ticket.distinct("followup._id", {
    followup: { $exists: true, $ne: [] },
  });

  // Fetch only those users
  const users = await User.find({ _id: { $in: followupUserIds } })
    .select("_id name phone image")
    .lean();

  // Aggregate counts of tickets per followup user
  const counts = await Ticket.aggregate([
    { $unwind: "$followup" },
    { $match: { "followup._id": { $in: followupUserIds } } },
    {
      $group: {
        _id: "$followup._id",
        ticketCount: { $sum: 1 },
      },
    },
  ]);

  // Convert counts to map
  const countMap = counts.reduce((acc, c) => {
    acc[c._id.toString()] = c.ticketCount;
    return acc;
  }, {} as Record<string, number>);

  // Merge user info with counts
  const userList = users.map(u => ({
    id: u._id.toString(),
    name: u.name,
    count: countMap[u._id.toString()] ?? 0,
  }));

  // Final list with "All" and "Unassigned" on top
  return [
    { id: "all", name: "All", count: totalTickets },
    { id: "unassigned", name: "Unassigned", count: unassignedCount },
    ...userList
  ];
}
