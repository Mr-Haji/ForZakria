import ClientError from "@linked/errors/ClientError";
import { reqUser } from "@defs/request";
import Message from "@models/Message";
import { validateAddMessage } from "../validation/add";
import { getDocument } from "../utils";
import { ITicket } from "../../../../config/linked/types/ticket";
import { IOrder } from "@defs/order";
import User from "@models/User";
import { getMatchingAutoMessages } from "@modulesB/auto_messages/services/getMatchingAutoMessages";
import { getPresenceAwaySettings } from "@modulesB/presence_away_settings/services/getPresenceAwaySettings";
import { IAutoMessage } from "@defs/auto_message";
import { IMessage } from "@defs/message";
import { Document } from "mongoose";

// Constants for availability - same as frontend
const AVAILABILITY = {
  START_TIME: "09:30",
  END_TIME: "18:00",
};

// Bot user for automated messages
const BOT_USER = {
  _id: "bot-system",
  role: "bot",
  name: "Support Bot",
};

function modelToPage(model: string) {
  switch (model) {
    case "orders":
      return "/orders";
    case "tickets":
      return "/tickets";
    case "purges":
      return "/purges";
    case "pickups":
      return "/pickups";
    default:
      return undefined;
  }
}

async function addAutoMessageByFollowup(document: Document & { messages?: IMessage[]; refused?: boolean; status?: string }, message: IMessage, model: string) {
  
  // Disable auto message for internal messages
  if (message.internal) {
    return;
  }

  //Send auto message
  const order = document;
  const text = message.text;
  const page = modelToPage(model);
  let statusFilter = model === "orders" ? (document.refused ? "refused" : document.status) : undefined;


  const autoMessages: IAutoMessage[] = await getMatchingAutoMessages(text, statusFilter, page);
  
  
  if (autoMessages.length) {
    const users = await User.find({ role: "followup" }, null, null).lean();
    
    if (users.length === 0) {
      return;
    }
    
    const randomUserIndex = Math.floor(Math.random() * users.length);
    const randomFolowupUser = users[randomUserIndex];
    const randomMessageIndex = Math.floor(Math.random() * autoMessages.length);
    const autoMessage = autoMessages[randomMessageIndex];

    const hasMainText = autoMessage.text && autoMessage.text.trim().length > 0;

    if (hasMainText) {
      const followupMessage = new Message({
        user: {
          _id: randomFolowupUser._id,
          role: randomFolowupUser.role,
          name: randomFolowupUser.name,
        },
        text: autoMessage.text,
        seen: [{ user: { _id: randomFolowupUser._id }, date: new Date() }],
      });

      if (autoMessage.media) {
        followupMessage.media = autoMessage.media;
      }

      document.messages?.push(followupMessage);
      document.set('mainTextSent', true);
    } else {
      document.set('mainTextSent', false);
    }
    
    document.set('autoMessageSent', true);
    document.set('presenceText', autoMessage.presenceText);
    document.set('awayText', autoMessage.awayText);
    
    const presenceTimeSettings = autoMessage.presenceTimeSettings || { useStoreHours: true };
    const awayTimeSettings = autoMessage.awayTimeSettings || { useStoreHours: true };
    
    document.set('presenceTimeSettings', presenceTimeSettings);
    document.set('awayTimeSettings', awayTimeSettings);
    document.markModified('autoMessageSent');
    document.markModified('mainTextSent');
    document.markModified('presenceText');
    document.markModified('awayText');
    document.markModified('presenceTimeSettings');
    document.markModified('awayTimeSettings');
    document.markModified('messages');
    
    console.log(`Auto message processed - Main text sent: ${hasMainText}, autoMessageSent set to true`);
  } else {
    console.log("No matching auto messages found");
  }
}

export const addMessage = async (id: string, data: any, user: reqUser, req?: { query?: { skipFollowupAssignment?: string } }) => { // ABUZER Followup
  const { document, model } = await getDocument(id);

  if (!document) {
    throw new ClientError(`Document not found`, `Document introuvable`);
  }

  const fields = await validateAddMessage(data);

  const message = new Message({
    internal: fields.internal || false,
    user: {
      _id: user._id,
      role: user.role,
      name: user.name,
      image: user.image,
      client: user.role === "client" ? { brand: user.client.brand } : undefined,
    },
    text: fields.text,
    category: fields.category,
    sub_category: fields.sub_category,
    seen: [{ user: { _id: user._id }, date: new Date() }],
  });

  if (fields.media?.kind === "image") {
    message.media = {
      kind: "image",
      // link: await useImage(fields.media.link, "msg", user._id),
      link: fields.media.link, // just keep in temp
    };
  }

  if (fields.media?.kind === "audio") {
    message.media = {
      kind: "audio",
      // link: await useImage(fields.media.link, "msg_audio", user._id),
      link: fields.media.link, // just keep in temp
    };
  }

  document.messages!.push(message);

  if (model === "tickets" && user.role === "followup" && !req?.query?.skipFollowupAssignment) { // ABUZER Followup
    (document as ITicket).followup = [{ _id: user._id, name: user.name, phone: user.phone, image: user.image }];
  }

  const supportedModels = ["orders", "tickets", "purges", "pickups"];

  if (supportedModels.includes(model) && user.role === "client" && !document.get('autoMessageSent')) {
    await addAutoMessageByFollowup(document, message, model);
  }

  if (supportedModels.includes(model) && user.role === "client") {
    
    if (!document.get('presenceAwaySent')) {
      const clientMessages = document.messages?.filter(
        (msg) => msg.user && msg.user.role === "client" && !msg.internal
      ) || [];
      
      const autoMessageSent = document.get('autoMessageSent');
      const hasMainTextMessage = autoMessageSent && document.get('mainTextSent'); 
      

      const shouldSendPresenceAway = 
        (hasMainTextMessage && clientMessages.length > 1) ||
        (autoMessageSent && !hasMainTextMessage); 
      
      if (shouldSendPresenceAway) {
        
        const presenceAwayConfig = await getPresenceAwaySettings();
        const page = modelToPage(model);
        
        const presenceEnabled = presenceAwayConfig.active && 
          page && presenceAwayConfig.presenceMessages.enabledPages.includes(page);
        
        const awayEnabled = presenceAwayConfig.active && 
          page && presenceAwayConfig.awayMessages.enabledPages.includes(page);
        
        const timeToMinutes = (timeStr: string): number => {
          const [hours, minutes] = timeStr.split(':').map(Number);
          return hours * 60 + minutes;
        };
        
        const now = new Date();
        const currentTime = now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
        const currentTimeMinutes = timeToMinutes(currentTime);
        const isWeekend = now.getDay() === 0 || now.getDay() === 6;
        
        const presenceTimeSettings = document.get('presenceTimeSettings');
        const awayTimeSettings = document.get('awayTimeSettings');
        

        
        let presence = false;
        if (isWeekend) {
          presence = false;
        } else {
          if (presenceTimeSettings && !presenceTimeSettings.useStoreHours && 
              presenceTimeSettings.customStartTime && presenceTimeSettings.customEndTime) {
            const startTimeMinutes = timeToMinutes(presenceTimeSettings.customStartTime);
            const endTimeMinutes = timeToMinutes(presenceTimeSettings.customEndTime);
            presence = currentTimeMinutes >= startTimeMinutes && currentTimeMinutes < endTimeMinutes;
          } else {
            const globalStartMinutes = timeToMinutes(AVAILABILITY.START_TIME);
            const globalEndMinutes = timeToMinutes(AVAILABILITY.END_TIME);
            presence = currentTimeMinutes >= globalStartMinutes && currentTimeMinutes < globalEndMinutes;
          }
        }

        console.log("Time check:", { 
          currentTime, 
          currentTimeMinutes,
          isWeekend, 
          presence, 
          globalStartTime: AVAILABILITY.START_TIME, 
          globalEndTime: AVAILABILITY.END_TIME,
          globalStartMinutes: timeToMinutes(AVAILABILITY.START_TIME),
          globalEndMinutes: timeToMinutes(AVAILABILITY.END_TIME),
          presenceTimeSettings,
          awayTimeSettings,
          usingCustomTime: presenceTimeSettings && !presenceTimeSettings.useStoreHours,
          customStartMinutes: presenceTimeSettings && !presenceTimeSettings.useStoreHours ? timeToMinutes(presenceTimeSettings.customStartTime) : null,
          customEndMinutes: presenceTimeSettings && !presenceTimeSettings.useStoreHours ? timeToMinutes(presenceTimeSettings.customEndTime) : null
        });
        console.log("Settings check:", { page, presenceEnabled, awayEnabled, active: presenceAwayConfig.active });

        let botText = null;
        
        if (presence && presenceEnabled) {
          botText = document.get('presenceText');
        } else if (!presence && awayEnabled) {
          let shouldSendAway = false;
          
          if (awayTimeSettings && !awayTimeSettings.useStoreHours && 
              awayTimeSettings.customStartTime && awayTimeSettings.customEndTime) {
            const awayStartMinutes = timeToMinutes(awayTimeSettings.customStartTime);
            const awayEndMinutes = timeToMinutes(awayTimeSettings.customEndTime);
            
            if (awayStartMinutes > awayEndMinutes) {
              shouldSendAway = currentTimeMinutes >= awayStartMinutes || currentTimeMinutes < awayEndMinutes;
            } else {
              shouldSendAway = currentTimeMinutes >= awayStartMinutes && currentTimeMinutes < awayEndMinutes;
            }
          } else {
            const globalStartMinutes = timeToMinutes(AVAILABILITY.START_TIME);
            const globalEndMinutes = timeToMinutes(AVAILABILITY.END_TIME);
            shouldSendAway = currentTimeMinutes < globalStartMinutes || currentTimeMinutes >= globalEndMinutes;
          }
          
          if (shouldSendAway) {
            botText = document.get('awayText');
          }
        }
        
        
        if (botText) {
          const botMsg = new Message({
            user: {
              _id: BOT_USER._id,
              role: BOT_USER.role,
              name: BOT_USER.name,
            },
            text: botText,
            seen: [], 
          });
          document.messages?.push(botMsg);
          document.set('presenceAwaySent', true);
          document.markModified('presenceAwaySent');
          
          console.log("Presence/away bot message added and flag set");
        } else {
          console.log(`No bot text available for current presence status (presence: ${presence}, presenceEnabled: ${presenceEnabled}, awayEnabled: ${awayEnabled})`);
        }
      } else {
        if (document.get('presenceAwaySent')) {
          console.log("Presence/away message already sent");
        }
        if (!document.get('autoMessageSent')) {
          console.log("No auto message processed yet");
        }
      }
    }
  }

  if (user.role === "client") {
    document.timestamps.last_client_message = new Date();
    document.timestamps.last_staff_message = new Date(Date.now() * 2);
  } else if (user.role !== "bot") {
    document.timestamps.last_staff_message = new Date();
    document.timestamps.last_client_message = new Date(Date.now() * 2);
  }

  if (user.role === "client" && document.status === "closed") {
    document.status = "opened";
  }

  document.markModified('messages');

  await document.save();
  
  return message;
};