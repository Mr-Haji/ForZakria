import { genString } from "@config/linked/utils";
import { Schema } from "mongoose";

export type IAutoMessage = {
  _id: string;
  text?: string;
  presenceText?: string;
  awayText?: string;
  media?: { kind: "image" | "audio"; link: string };
  target: {
    status: string;
    pages: string[];
    category?: string;
    subcategories?: string[];
  };
  presenceTimeSettings?: {
    useStoreHours: boolean;
    customStartTime?: string;
    customEndTime?: string;
  };
  awayTimeSettings?: {
    useStoreHours: boolean;
    customStartTime?: string;
    customEndTime?: string;
  };
  active: boolean;
  date_created: Date;
};

export const autoMessageSchema = new Schema({
  _id: { type: String, default: () => genString("sc") },
  text: { type: String, required: false, length: 2000, default: "" },
  presenceText: { type: String, required: false, default: "" },
  awayText: { type: String, required: false, default: "" },
  media: {
    type: { kind: { type: String, required: true, enum: ["image", "audio"] }, link: { type: String, required: true } },
    required: false,
  },
  target: {
    type: {
      _id: false,
      status: String,
      pages: [String],
      category: String,
      subcategories: [String],
    },
    required: true,
  },
  presenceTimeSettings: {
    type: {
      _id: false,
      useStoreHours: { type: Boolean, default: true },
      customStartTime: { type: String, required: false },
      customEndTime: { type: String, required: false },
    },
    required: false,
    default: { useStoreHours: true }
  },
  awayTimeSettings: {
    type: {
      _id: false,
      useStoreHours: { type: Boolean, default: true },
      customStartTime: { type: String, required: false },
      customEndTime: { type: String, required: false },
    },
    required: false,
    default: { useStoreHours: true }
  },
  active: { type: Boolean, default: false },
  date_created: { type: Date, default: Date.now },
});
