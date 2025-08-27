import { useState, useEffect } from "react";
import { Drawer } from "@mui/material";
import { useToast } from "../../hooks/useToast";
import { useBackClose } from "../shared/LastLocation";
import { Label } from "../shared/Label";
import { Button, IconButton } from "../shared/Button";
import { Checkbox } from "../shared/Input";
import { xFetch } from "../../utils/constants";
import common from "./common";

const blank_settings = {
  presenceMessages: {
    enabledPages: [...common.allowedPages], // Default: all pages enabled
  },
  awayMessages: {
    enabledPages: [...common.allowedPages], // Default: all pages enabled
  },
  active: true,
};

export const PresenceAwaySettings = ({ ...props }) => {
  const [settings, setSettings] = useState(blank_settings);
  const [isLoading, setLoading] = useState(false);
  const [isFetching, setFetching] = useState(true);

  const showToast = useToast();
  const onClose = useBackClose("/auto-messages");

  useEffect(() => {
    async function fetchSettings() {
      setFetching(true);
      const { data, error } = await xFetch("/presenceAwaySettings");

      if (error) {
        console.log("No existing settings found, using defaults");
        setSettings(blank_settings);
      } else {
        setSettings(data || blank_settings);
      }
      setFetching(false);
    }

    fetchSettings();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    const { error } = await xFetch("/presenceAwaySettings", {
      method: "POST",
      body: settings,
    });

    setLoading(false);

    if (error) {
      showToast(error, "error");
      return;
    }

    showToast("Settings saved successfully", "success");
  }

  function handlePresencePageChange(page, enabled) {
    setSettings(prev => ({
      ...prev,
      presenceMessages: {
        ...prev.presenceMessages,
        enabledPages: enabled
          ? [...prev.presenceMessages.enabledPages, page]
          : prev.presenceMessages.enabledPages.filter(p => p !== page)
      }
    }));
  }

  function handleAwayPageChange(page, enabled) {
    setSettings(prev => ({
      ...prev,
      awayMessages: {
        ...prev.awayMessages,
        enabledPages: enabled
          ? [...prev.awayMessages.enabledPages, page]
          : prev.awayMessages.enabledPages.filter(p => p !== page)
      }
    }));
  }

  function selectAllPresence() {
    setSettings(prev => ({
      ...prev,
      presenceMessages: {
        ...prev.presenceMessages,
        enabledPages: [...common.allowedPages]
      }
    }));
  }

  function deselectAllPresence() {
    setSettings(prev => ({
      ...prev,
      presenceMessages: {
        ...prev.presenceMessages,
        enabledPages: []
      }
    }));
  }

  function selectAllAway() {
    setSettings(prev => ({
      ...prev,
      awayMessages: {
        ...prev.awayMessages,
        enabledPages: [...common.allowedPages]
      }
    }));
  }

  function deselectAllAway() {
    setSettings(prev => ({
      ...prev,
      awayMessages: {
        ...prev.awayMessages,
        enabledPages: []
      }
    }));
  }

  if (isFetching) {
    return (
      <Drawer anchor="right" onClose={onClose} {...props}>
        <div className="w-screen sm:w-screen/1.5 h-full p-5 sm:p-10 flex items-center justify-center">
          <div className="text-gray-500">Loading settings...</div>
        </div>
      </Drawer>
    );
  }

  return (
    <Drawer anchor="right" onClose={onClose} {...props}>
      <div className="w-screen sm:w-screen/1.5 h-full p-5 sm:p-10">
        <div className="mb-6">
          <IconButton icon="arrow-left" className="mr-3" iconColor="gray" onClick={onClose} />
          <span className="text-gray-700 text-lg md:text-2xl uppercase font-semibold">
            Presence & Away Message Settings
          </span>
        </div>
        <div className="pb-10">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-8">
              
              <div className="border-b border-gray-200 pb-6">
                <div className="mb-4">
                  <Label text="Presence Messages" className="text-lg font-semibold text-gray-700" />
                  <p className="text-sm text-gray-500 mt-1">
                    Configure which pages will send presence messages when support is available
                  </p>
                </div>
                
                <div className="flex items-center gap-3 mb-4">
                  <Button
                    type="button"
                    btnColor="gray"
                    label="Select All"
                    onClick={selectAllPresence}
                    disabled={isLoading}
                    className="text-xs px-3 py-1"
                  />
                  <Button
                    type="button"
                    btnColor="gray"
                    label="Deselect All"
                    onClick={deselectAllPresence}
                    disabled={isLoading}
                    className="text-xs px-3 py-1"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {common.allowedPages.map(page => (
                    <div key={`presence-${page}`} className="flex items-center gap-3">
                      <Checkbox
                        id={`presence-${page}`}
                        value={settings.presenceMessages.enabledPages.includes(page)}
                        onValueChange={(enabled) => handlePresencePageChange(page, enabled)}
                        disabled={isLoading}
                      />
                      <label className="text-gray-600 capitalize" htmlFor={`presence-${page}`}>
                        {page.replace('/', '')}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-b border-gray-200 pb-6">
                <div className="mb-4">
                  <Label text="Away Messages" className="text-lg font-semibold text-gray-700" />
                  <p className="text-sm text-gray-500 mt-1">
                    Configure which pages will send away messages when support is not available
                  </p>
                </div>
                
                <div className="flex items-center gap-3 mb-4">
                  <Button
                    type="button"
                    btnColor="gray"
                    label="Select All"
                    onClick={selectAllAway}
                    disabled={isLoading}
                    className="text-xs px-3 py-1"
                  />
                  <Button
                    type="button"
                    btnColor="gray"
                    label="Deselect All"
                    onClick={deselectAllAway}
                    disabled={isLoading}
                    className="text-xs px-3 py-1"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {common.allowedPages.map(page => (
                    <div key={`away-${page}`} className="flex items-center gap-3">
                      <Checkbox
                        id={`away-${page}`}
                        value={settings.awayMessages.enabledPages.includes(page)}
                        onValueChange={(enabled) => handleAwayPageChange(page, enabled)}
                        disabled={isLoading}
                      />
                      <label className="text-gray-600 capitalize" htmlFor={`away-${page}`}>
                        {page.replace('/', '')}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-x-3">
                <Checkbox
                  id="isActive"
                  value={settings.active}
                  onValueChange={(active) => setSettings(prev => ({ ...prev, active }))}
                  disabled={isLoading}
                />
                <label className="text-gray-500" htmlFor="isActive">
                  Enable Presence/Away Message System
                </label>
              </div>

              <div className="mt-6">
                <Button
                  btnColor="primary"
                  label="Save Settings"
                  type="submit"
                  isLoading={isLoading}
                />
              </div>
            </div>
          </form>
        </div>
      </div>
    </Drawer>
  );
};
