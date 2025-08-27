import { action, thunk } from "easy-peasy";
import { xFetch } from "../../utils/constants";

export const presenceAwaySettingsModel = {
  settings: null,
  isLoading: false,
  
  setSettings: action((state, payload) => {
    state.settings = payload;
  }),
  
  setLoading: action((state, payload) => {
    state.isLoading = payload;
  }),
  
  fetchSettings: thunk(async (actions) => {
    actions.setLoading(true);
    const { data, error } = await xFetch("/presenceAwaySettings");
    
    if (!error) {
      actions.setSettings(data);
    }
    
    actions.setLoading(false);
    return { data, error };
  }),
  
  updateSettings: thunk(async (actions, payload) => {
    actions.setLoading(true);
    const { data, error } = await xFetch("/presenceAwaySettings", {
      method: "POST",
      body: payload,
    });
    
    if (!error) {
      actions.setSettings(data);
    }
    
    actions.setLoading(false);
    return { data, error };
  }),
};
