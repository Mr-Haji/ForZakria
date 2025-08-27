import { presenceAwaySettingsSchema, IPresenceAwaySettings } from "@defs/presence_away_settings";
import { model } from "mongoose";

const PresenceAwaySettings = model<IPresenceAwaySettings>("PresenceAwaySettings", presenceAwaySettingsSchema);

export default PresenceAwaySettings;
