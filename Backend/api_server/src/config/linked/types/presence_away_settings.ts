import { Schema } from "mongoose";

const presenceAwaySettingsSchema = new Schema({
  _id: { type: String, required: true },
  presenceMessages: {
    enabledPages: {
      type: [String],
      default: ["/orders", "/tickets", "/pickups", "/purges"],
      validate: {
        validator: function(pages: string[]) {
          const allowedPages = ["/orders", "/tickets", "/pickups", "/purges"];
          return pages.every((page: string) => allowedPages.includes(page));
        },
        message: "Invalid page in enabledPages"
      }
    }
  },
  awayMessages: {
    enabledPages: {
      type: [String], 
      default: ["/orders", "/tickets", "/pickups", "/purges"],
      validate: {
        validator: function(pages: string[]) {
          const allowedPages = ["/orders", "/tickets", "/pickups", "/purges"];
          return pages.every((page: string) => allowedPages.includes(page));
        },
        message: "Invalid page in enabledPages"
      }
    }
  },
  active: { type: Boolean, default: true },
  date_created: { type: Date, default: Date.now },
  date_updated: { type: Date, default: Date.now }
}, {
  _id: false,
  versionKey: false,
  timestamps: { createdAt: 'date_created', updatedAt: 'date_updated' }
});

export { presenceAwaySettingsSchema };

export interface IPresenceAwaySettings {
  _id: string;
  presenceMessages: {
    enabledPages: string[];
  };
  awayMessages: {
    enabledPages: string[];
  };
  active: boolean;
  date_created: Date;
  date_updated: Date;
}
