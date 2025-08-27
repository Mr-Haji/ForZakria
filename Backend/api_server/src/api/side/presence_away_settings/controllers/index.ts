import HttpSuccess from "@config/linked/http/HttpSuccess";
import { handler } from "@defs/request";
import { getPresenceAwaySettings } from "../services/getPresenceAwaySettings";
import { updatePresenceAwaySettings } from "../services/updatePresenceAwaySettings";

export const getPresenceAwaySettingsController: handler = async (req, res) => {
  req.purpose = "Get Presence Away Settings";
  const settings = await getPresenceAwaySettings();
  const resp = new HttpSuccess({ data: settings }, req.purpose);
  res.status(resp.status).json(resp.payload);
};

export const updatePresenceAwaySettingsController: handler = async (req, res) => {
  req.purpose = "Update Presence Away Settings";
  const settings = await updatePresenceAwaySettings(req.body);
  const resp = new HttpSuccess({ data: settings }, req.purpose);
  res.status(resp.status).json(resp.payload);
};
