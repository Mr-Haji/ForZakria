import React from "react";
import { cl } from "../../utils/misc";

export const TimeInput = ({
  label,
  value,
  onValueChange,
  disabled = false,
  required = false,
  className = "",
  placeholder = "HH:MM",
  ...props
}) => {
  const handleChange = (e) => {
    if (onValueChange) {
      onValueChange(e.target.value);
    }
  };

  return (
    <div className={cl("flex flex-col gap-1", className)}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type="time"
        value={value || ""}
        onChange={handleChange}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        className={cl(
          "px-3 py-2 border border-gray-300 rounded-md shadow-sm",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
          "disabled:bg-gray-100 disabled:cursor-not-allowed",
          "text-sm"
        )}
        {...props}
      />
    </div>
  );
};
