import React from "react";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from "@mui/material";
import frLocale from "date-fns/locale/fr";
import { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { cl, formatDate } from "../../utils/misc";
import PostponedSelectorDialog from "./PostponedSelectorDialog";
import TicketPostponedSelectorDialog from "./TicketPostponedSelectorDialog";
import { useToast } from "../../hooks/useToast";
import { xFetch } from "../../utils/constants";

export const CardDateTimePicker = ({
  model,
  _id,
  date,
  time,
  editDocument,
  opensMessages,
  isSmall,
  ...props
}) => {
  const [dateValue, setDateValue] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [tempTime, setTempTime] = useState("");
  const [openPostponedDialog, setOpenPostponedDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const showToast = useToast();
  const history = useHistory();

  useEffect(() => {
    if (date) {
      let dateObj;
      
      // Handle both ISO string format and DD/MM/YYYY format
      if (date.includes('T') && date.includes('Z')) {
        // ISO string format: 2025-08-23T15:49:55.903Z
        dateObj = new Date(date);
      } else {
        // DD/MM/YYYY format: 23/08/2025
        const [day, month, year] = date.split('/');
        if (day && month && year && !isNaN(+day) && !isNaN(+month) && !isNaN(+year)) {
          dateObj = new Date(+year, +month - 1, +day);
        }
      }
      
      if (dateObj && !isNaN(dateObj.getTime())) {
        setDateValue(dateObj);
      }
    }
    if (time) {
      setSelectedTime(time);
    }
  }, [date, time]);

  useEffect(() => {
    if (showTimeModal) {
      setTempTime(selectedTime); 
    }
  }, [showTimeModal, selectedTime]);

  function handleDateChange(newDate) {
    
    if (!!date && !newDate) {
      setDateValue(null);
      setSelectedTime("");
      setShowTimeModal(false);
      editDocument({ desired_date: "", desired_time: "" }, undefined);
      return;
    }

    if (newDate && newDate instanceof Date && !isNaN(newDate.getTime())) {
      setDateValue(newDate);
      setShowTimeModal(true);
    }
  }

  function handleTimeChange(e) {
    const timeValue = e.target.value;
    setTempTime(timeValue);
  }

  function handleTimeModalOK() {
    if (tempTime && dateValue) {
      setSelectedTime(tempTime);
      setShowTimeModal(false);
      setOpenPostponedDialog(true);
    }
  }

  function handleTimeModalCancel() {
    setShowTimeModal(false);
    setTempTime("");
  }

  function formatDateForBackend(dateObj) {
    if (!dateObj) return "";
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  }

  async function sendSelectionAsMessage(postponedBy) {
    const formattedDate = formatDateForBackend(dateValue); 
    
    const dateText = formattedDate; 
    const timeText = selectedTime || "";
    const fullText = timeText ? `${dateText} à ${timeText}` : dateText;
    
    const postponedMessages = {
      // Orders (existing)
      client: `reporter par le client ${fullText}`,
      livreur: `programme par le livreur ${fullText}`,
      // Tickets (updated terminology)
      support: `reporter par le support ${fullText}`,
      technical: `reporter pour problème technique ${fullText}`,
      system: `reporter automatiquement ${fullText}`,
    };

    const { error } = await xFetch(`/${model}/${_id}/messages?skipFollowupAssignment=true`, { // ABUZER Followup: Skip auto-followup assignment for postponement messages
      method: "POST",
      body: { text: postponedMessages[postponedBy] || postponedMessages.client },
    });
    
    if (error) {
      return showToast(error, "error");
    }
  }

  async function onSelectPostponedBy(postponedBy) {
    if (!dateValue || !selectedTime || isProcessing) return;
    
    try {
      setIsProcessing(true); 
      
      let callback = undefined;
      if (opensMessages) {
        callback = () => history.push(`/${model}/${_id}/chat`);
      }
      
      await sendSelectionAsMessage(postponedBy);
      const formattedDate = formatDateForBackend(dateValue);
      editDocument({
        desired_date: formattedDate, // DD/MM/YYYY format for backend
        desired_time: selectedTime,
        postponedBy 
      }, undefined, callback);
      
      setOpenPostponedDialog(false);
      setShowTimeModal(false);
    } catch (error) {
      console.error("Error processing postponement:", error);
      showToast("Error processing request", "error");
    } finally {
      setIsProcessing(false); 
    }
  }

  const theme = createTheme({
    palette: {
      primary: { main: "#FBBF24", contrastText: "#ffffff" },
      text: { primary: "#334155", hint: "#CBD5E1" },
    },
    typography: { fontFamily: "Nunito", button: { fontWeight: 700 } },
  });

  return (
    <div className="relative">
      <ThemeProvider theme={theme}>
        <LocalizationProvider dateAdapter={AdapterDateFns} locale={frLocale}>
          <MobileDatePicker
            clearable
            showToolbar={false}
            disablePast
            value={dateValue}
            renderInput={(params) => (
              <div
                className={cl(
                  "rounded-full h-10 flex items-center bg-yellow-100 text-yellow-700 hover:bg-yellow-200 shadow-sm hover:shadow-md transition duration-300 cursor-pointer",
                  { "h-8 border-2 border-black/20": isSmall },
                  !date && !time ? "w-10 justify-center" : "px-3 justify-start gap-2 min-w-[100px] max-w-[180px]",
                  { "pointer-events-none border-none": props.disabled }
                )}
                {...props}
                {...params.inputProps}
              >
                <i className={cl("fas fa-clock text-yellow-600 flex-shrink-0", {
                  "text-xs": isSmall,
                  "text-sm": !isSmall
                })}></i>
                {(date || time) && (
                  <div className="flex flex-col items-start overflow-hidden min-w-0">
                    {date && (
                      <span className={cl("font-semibold leading-tight truncate", { 
                        "text-xs": isSmall, 
                        "text-sm": !isSmall 
                      })}>
                        {formatDate(date)}
                      </span>
                    )}
                    {time && (
                      <span className={cl("font-medium leading-tight text-yellow-600", { 
                        // "text-xs": isSmall, 
                        "text-xs": !isSmall 
                      })}>
                        {time}
                      </span>
                    )}
                  </div>
                )}
                {(date || time) && !props.disabled && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent opening date picker
                      setDateValue(null);
                      setSelectedTime("");
                      setShowTimeModal(false);
                      editDocument({ desired_date: "", desired_time: "" }, undefined);
                    }}
                    className="ml-2 w-4 h-4 flex items-center justify-center bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors flex-shrink-0"
                  >
                    <i className="fas fa-times text-xs"></i>
                  </button>
                )}
              </div>
            )}
            onChange={(newValue) => {
              setDateValue(newValue);
            }}
            onAccept={(newValue) => {
              handleDateChange(newValue);
            }}
            onClose={() => {
            }}
          />

          <Dialog open={showTimeModal} onClose={handleTimeModalCancel}>
            <DialogTitle>Select Time</DialogTitle>
            <DialogContent>
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <input
                  type="time"
                  value={tempTime}
                  onChange={handleTimeChange}
                  style={{
                    fontSize: '18px',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    minWidth: '150px'
                  }}
                  disabled={props.disabled}
                  autoFocus
                />
              </div>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleTimeModalCancel} color="secondary">
                Cancel
              </Button>
              <Button onClick={handleTimeModalOK} color="primary" disabled={!tempTime}>
                OK
              </Button>
            </DialogActions>
          </Dialog>

          {model === "tickets" ? (
            <TicketPostponedSelectorDialog
              openDialog={openPostponedDialog}
              onSelectPostponedBy={onSelectPostponedBy}
              isLoading={isProcessing}
              onClose={() => {
                if (!isProcessing) { 
                  setOpenPostponedDialog(false);
                  setShowTimeModal(false);
                }
              }}
            />
          ) : (
            <PostponedSelectorDialog
              openDialog={openPostponedDialog}
              onSelectPostponedBy={onSelectPostponedBy}
              onClose={() => {
                setOpenPostponedDialog(false);
                setShowTimeModal(false);
              }}
            />
          )}
        </LocalizationProvider>
      </ThemeProvider>
    </div>
  );
};