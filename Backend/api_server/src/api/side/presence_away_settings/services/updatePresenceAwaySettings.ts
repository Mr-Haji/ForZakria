import PresenceAwaySettings from "@config/linked/models/PresenceAwaySettings";
import { validatePresenceAwaySettings } from "../validation";
import { IPresenceAwaySettings } from "@defs/presence_away_settings";

export const updatePresenceAwaySettings = async (data: any): Promise<IPresenceAwaySettings> => {
  const fields = await validatePresenceAwaySettings(data);

  let settings = await PresenceAwaySettings.findOne();
  
  if (!settings) {
    settings = new PresenceAwaySettings({
      _id: "default",
      ...fields
    });
  } else {
    Object.assign(settings, fields);
  }
  
  await settings.save();
  return settings.toObject();
};
