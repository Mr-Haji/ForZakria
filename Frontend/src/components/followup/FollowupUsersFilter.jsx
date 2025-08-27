import { useState, useEffect } from 'react';
import { useStoreState } from "easy-peasy";
// import { SCombobox } from "./Combobox"; // Assuming you have a generic Combobox component
import { xFetch } from "../../utils/constants";
import { useTranslation } from "../../i18n/provider";
import { useToast } from "../../hooks/useToast";
import SCombobox from '../shared/ScomboBox';

export function FollowupUsersFilter({ value, onValueChange }) {
  const [followupUsers, setFollowupUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = useStoreState((state) => state.auth.user);
  const showToast = useToast();
  const tl = useTranslation();

  useEffect(() => {
    // Fetch all users with the "followup" role
    const fetchUsers = async () => {
      setLoading(true);
      const { data, error } = await xFetch(`/users`, {
        method: "GET",
        query: ["role=followup"]
      });

      if (error) {
        showToast(error, "error");
        setLoading(false);
        return;
      }

      setFollowupUsers(data);
      setLoading(false);
    };

    if (user.role === "followup") {
      fetchUsers();
    }
  }, [user.role, showToast]);

  // Combine the "all" and "unassigned" options with the fetched users
  const options = [
    { value: "all", label: tl("all") },
    { value: "unAssigned", label: "Unassigned" },
    ...followupUsers.map(u => ({ value: u._id, label: u.name }))
  ];

  return (
    <SCombobox
      options={options}
      value={value}
      onValueChange={onValueChange}
      placeholder="Followup User"
      loading={loading}
    />
  );
}
