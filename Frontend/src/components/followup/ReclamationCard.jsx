import { ActionsMenu } from "../shared/ActionsMenu";
import Select from "react-select";
import { Copyable } from "../shared/Copyable";
import { MessagesButton } from "../shared/MessagesButton";
import { HumanDate } from "../shared/HumanDate";
import { Card } from "../shared/Card";
import { Pic } from "../shared/Pic";
import { Tags } from "../shared/Tags";
import { useQuickEditor } from "../shared/ToolsProvider";
import { CardDateTimePicker } from "../shared/CardDateTimePicker"; 
import { getMostRecentTimestamp } from "../../utils/misc";
import { ClientDisplay } from "../shared/ClientDisplay";
// import { useAuth } from "../../hooks/useAuth"; // hypothetical hook to get logged-in user
import { useEffect, useState } from "react";
import { useStoreActions, useStoreState } from "easy-peasy";
import { isArray } from "lodash";
import { xFetch } from "../../utils/constants";
import { ticketsModel } from "../../store/models/tickets";


export const ReclamationCard = ({
  _id,
  title,
  client,
  followup,
  tags,
  status,
  messages,
  timestamps,
  desired_date,    
  desired_time,    
  postponedBy,     
}) => {
  const [isSaving, editDocument, deleteDocument] = useQuickEditor(_id, "tickets");
const [selectedToAdd, setSelectedToAdd] = useState([]);
const [loadingFollowupAction, setLoadingFollowupAction] = useState(false);
  // const { user } = useAuth();
  const user = useStoreState((state) => state.auth.user);
  const updateTicket = useStoreActions((actions) => actions.tickets.updateTicket);
  const [loadingUnassign, setLoadingUnassign] = useState(false);
  const [showFollowupSelect, setShowFollowupSelect] = useState(false);

    const fetchUsers = useStoreActions(actions => actions.users.fetchUsers);

    const allFollowupUsers = useStoreState(state => {
    const usersArray = state.users.users; // outer array
    if (!Array.isArray(usersArray) || usersArray.length === 0) return [];
    const userList = usersArray[0]?.data || [];
    return userList.filter(user => user.role === "followup");
  });

  console.log("Followup users:", allFollowupUsers);
console.log("users in store ======>",useStoreState(state => state.users.users) )


const handleUpdateFollowup = async (newFollowups) => {
  try {
    setLoadingFollowupAction(true);

    // Prepare payload: map each followup to expected backend shape
    const payload = newFollowups.map(u => ({
      _id: u._id,
      name: u.name,
      phone: u.phone,
      image: u.image || null, // optional
    }));

    // Call backend
    await xFetch(`/tickets/${_id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: { followup: payload },
    });

    // Update local store
    await updateTicket({
      _id,
      updateDescription: {
        updatedFields: { followup: payload },
      },
    });

  } catch (err) {
    console.error("Failed to update followup:", err);
  } finally {
    setLoadingFollowupAction(false);
    setShowFollowupSelect(false); // auto-close dropdown
    setSelectedToAdd([]);
  }
};



  console.log("followup type ", isArray(followup))
  // console.log("followup ID ", followup[0]?._id, "user ID", user._id)

 const handleUnassign = async () => {
  console.log("working");
  try {
    setLoadingUnassign(true);

    await xFetch(`/tickets/${_id}/unassign-self`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    // Immediately update the store
    updateTicket({
      _id,
      updateDescription: {
        removedFields: ["followup"], // remove followup field
        updatedFields: {}, // nothing else to update
      },
    });

  } catch (err) {
    console.error("Failed to unassign:", err);
  } finally {
    setLoadingUnassign(false);
  }
};


  useEffect(() => {
    fetchUsers(); // will fill store.users.users
  }, [fetchUsers]);


  return (
    <Card loading={isSaving}>
      <div className="grid grid-cols-4 gap-2">
        {/* Top row */}
        <div className="col-span-4 flex justify-between items-center whitespace-nowrap gap-x-1">
          <div className="flex items-center gap-x-2">
            <span className="font-light text-sm text-gray-400 hover:text-green-500">
              <Copyable text={_id} />
            </span>
            <Tags
              value={tags}
              onChange={(tags) => editDocument({ tags })}
              isLoading={isSaving}
              canEdit
              canRemove
            />
          </div>
          <div className="flex items-center">
            <span className="font-light text-sm text-gray-400">
              <HumanDate date={getMostRecentTimestamp(timestamps)} long />
            </span>
          </div>
        </div>

        <ClientDisplay client={client} />

{/* =================== Followup Section =================== */}
<div className="col-span-4 flex flex-col gap-y-2">
  {/* Current followups display */}
  {(!Array.isArray(followup) || followup.length === 0) ? (
    <div className="rounded-full h-10 flex items-center bg-white border-2 border-dashed border-gray-200 text-xl text-gray-400 cursor-default">
      <p className="text-center text-sm flex-1">none interacted</p>
    </div>
  ) : (
    <div className="flex flex-wrap gap-2">
      {followup.map(fu => (
        <div
          key={fu._id}
          className="flex items-center bg-green-100 rounded-full px-2 py-1 shadow-sm"
        >
          <Pic image={fu.image} className="mr-2 w-8 h-8 rounded-full" />
          <a className="line-clamp-1 mr-2" href={`tel:${fu.phone}`}>
            {fu.name}
          </a>

          {/* Remove button */}
          {(user?.role === "admin" || (user?.role === "followup" )) && (
            <button
              onClick={
                // handleUnassign
                () => {
                const newList = followup.filter(f => f._id !== fu._id);
                handleUpdateFollowup(newList);
              }
            }
              disabled={loadingFollowupAction}
              className="px-2 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
            >
              X
            </button>
          )}
        </div>
      ))}
    </div>
  )}

  {/* Add Followup Toggle */}
  {(user?.role === "admin" || user?.role === "followup") && (
    <div className="flex flex-col gap-2">
      <button
        onClick={() => setShowFollowupSelect(!showFollowupSelect)}
        className={`px-3 py-1 rounded text-white transition-colors ${
          showFollowupSelect ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600"
        }`}
      >
        {showFollowupSelect ? "× Cancel" : "+ Add Followup"}
      </button>

      {showFollowupSelect && (
        <div className="flex gap-2 items-center">
          <Select
            isMulti
            placeholder="Select followup users..."
            options={allFollowupUsers
              ?.filter(u => !followup.some(f => f._id === u._id))
              .map(u => ({ value: u._id, label: u.name }))
            }
            value={selectedToAdd}
            onChange={setSelectedToAdd}
            className="flex-1"
          />
<button
  onClick={() => {
    if (selectedToAdd.length > 0) {
      const newFollowups = [
        ...followup,
        ...allFollowupUsers.filter(u =>
          selectedToAdd.some(sel => sel.value === u._id)
        )
      ];
      handleUpdateFollowup(newFollowups);
    }
  }}
  disabled={loadingFollowupAction || selectedToAdd.length === 0}
  className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
>
  Save
</button>

        </div>
      )}
    </div>
  )}
</div>
{/* =================== End Followup Section =================== */}



        {/* Title */}
        <div className="col-span-4 text-lg font-medium text-gray-600">
          <p>{title}</p>
        </div>

        {/* Chat & Actions */}
        <div className="col-span-4 flex gap-2 items-center"> 
          <MessagesButton
            messages={messages}
            status={status}
            link={`/tickets/${_id}/chat`}
            size="flex-1"
          />
          <CardDateTimePicker
            date={desired_date}
            time={desired_time}
            editDocument={editDocument}
            disabled={isSaving}
            _id={_id}
            model="tickets"
            opensMessages={true}
          />
          <div className="flex-shrink-0">
            <ActionsMenu
              _id={_id}
              model="tickets"
              editDocument={editDocument}
              deleteDocument={deleteDocument}
              status={status}
              closed={["urgent", "stalled", "opened"].includes(status)}
              opened={["closed", "stalled", "urgent"].includes(status)}
              urgent={["stalled", "opened"].includes(status)}
              stalled={["urgent", "opened"].includes(status)}
              isSmall={true}
            />
          </div>
        </div>
      </div>
    </Card>
  );
};
