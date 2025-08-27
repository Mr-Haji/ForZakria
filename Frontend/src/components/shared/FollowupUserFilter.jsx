import { useState, useEffect } from "react";
import { AutocompleteInput } from "./Input";
import { xFetch } from "../../utils/constants";
import { Dots } from "./Dots";

export const FollowupUserFilter = ({ model, value, onValueChange, icon }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const { data, error } = await xFetch(`/meta/${model}/followup-users`);
      setLoading(false);
      console.log("users fethced from meta/controller",data)
      if (error) return console.log(error);
      setUsers(data);
    };
    fetchUsers();
  }, [model]);


  return (
    <AutocompleteInput
      icon={icon}
      value={users.find((u) => u.id === value) || users[0] || null}
      onValueChange={(val) => onValueChange(val)}
      options={users}
      blurOnSelect
      inputProps={{ readOnly: true, className: "flex-1 font-bold uppercase" }}
      
      isOptionEqualToValue={(option, val) => option.id === val.id}
      getOptionLabel={(option) => option?.name || ""}
      renderOption={(li, option) => (
        <li {...li} key={`${option._id}-${option.name}`}>
          {option.name.toUpperCase()}{" "}
          <span className="ml-2 text-gray-500">({option.count ?? 0})</span>
        </li>
      )}
    />
  );
};
