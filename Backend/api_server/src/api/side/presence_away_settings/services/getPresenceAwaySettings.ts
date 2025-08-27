import PresenceAwaySettings from "@config/linked/models/PresenceAwaySettings";
import { IPresenceAwaySettings } from "@defs/presence_away_settings";

export const getPresenceAwaySettings = async (): Promise<IPresenceAwaySettings> => {
  let settings = await PresenceAwaySettings.findOne().lean();
  
  if (!settings) {
    const defaultSettings = {
      _id: "default",
      presenceMessages: {
        enabledPages: ["/orders", "/tickets", "/pickups", "/purges"]
      },
      awayMessages: {
        enabledPages: ["/orders", "/tickets", "/pickups", "/purges"] 
      },
      active: true
    };
    
    settings = await PresenceAwaySettings.create(defaultSettings);
  }
  
  return settings;
};
