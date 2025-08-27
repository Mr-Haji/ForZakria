import { model } from "mongoose";
import { presenceAwaySettingsSchema, IPresenceAwaySettings } from "@defs/presence_away_settings";

export default model<IPresenceAwaySettings>("PresenceAwaySettings", presenceAwaySettingsSchema, "presence_away_settings");
