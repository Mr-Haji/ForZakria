import ClientError from "@config/linked/errors/ClientError";
import { validateEditAutoMessage } from "../validation/edit";
import AutoMessage from "@models/AutoMessage";

export const editAutoMessage = async (id: string, data: any) => {
  const autoMessage = await AutoMessage.findOne({ _id: id });
  if (!autoMessage) throw new ClientError(`message ${id} not found`);

  const fields = await validateEditAutoMessage(data);

  if (typeof fields.active === "boolean") {
    autoMessage.active = fields.active;
  }

  // Handle text field - allow clearing with empty string
  if (fields.hasOwnProperty('text')) {
    autoMessage.text = fields.text || '';
    if (fields.media === null && autoMessage.media) {
      autoMessage.media = undefined;
    }
  }

  // Handle presence and away text - allow clearing with empty string
  if (fields.hasOwnProperty('presenceText')) {
    autoMessage.presenceText = fields.presenceText || '';
  }
  if (fields.hasOwnProperty('awayText')) {
    autoMessage.awayText = fields.awayText || '';
  }

  // Validate that at least one message field has content after the update
  const finalText = autoMessage.text || '';
  const finalPresenceText = autoMessage.presenceText || '';
  const finalAwayText = autoMessage.awayText || '';
  
  if (!finalText && !finalPresenceText && !finalAwayText) {
    throw new ClientError('At least one of message, presence text, or away text must be provided');
  }

  if (fields.presenceTimeSettings) {
    autoMessage.presenceTimeSettings = { ...autoMessage.presenceTimeSettings, ...fields.presenceTimeSettings };
  }

  if (fields.awayTimeSettings) {
    autoMessage.awayTimeSettings = { ...autoMessage.awayTimeSettings, ...fields.awayTimeSettings };
  }

  if (fields.media) {
    autoMessage.media = fields.media;
  }

  if (typeof fields.target === "object") {
    autoMessage.target = { ...autoMessage.target, ...fields.target };
  }

  await autoMessage.save();
  return autoMessage;
};
