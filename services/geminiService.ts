import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ParsedEvent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const eventSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A concise and clear title for the meeting.",
    },
    startDate: {
      type: Type.STRING,
      description: "The start date and time in ISO 8601 format (YYYY-MM-DDTHH:mm:ss). If no year is specified, assume the current or next occurrence.",
    },
    endDate: {
      type: Type.STRING,
      description: "The end date and time in ISO 8601 format. If duration is not specified, assume 1 hour after start time.",
    },
    attendees: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of email addresses found in the text that should be invited.",
    },
    description: {
      type: Type.STRING,
      description: "A summary of the meeting agenda or content found in the email.",
    },
    location: {
      type: Type.STRING,
      description: "The location. If online or implied video call, use 'Google Meet'.",
    },
  },
  required: ["title", "startDate", "endDate", "attendees", "location"],
};

export const parseEmailToEvent = async (
  emailContent: string,
  timezone: string
): Promise<ParsedEvent> => {
  const now = new Date();
  const prompt = `
    You are a smart assistant. Analyze the following email/message content and extract meeting details.
    
    Current Reference Time: ${now.toISOString()}
    Target Timezone: ${timezone}

    Instructions:
    1. Extract the meeting title, start time, end time, attendees (emails), and description.
    2. Convert relative times (like "tomorrow at 3pm") to absolute ISO 8601 date strings based on the Current Reference Time.
    3. If the location suggests online (Zoom, Teams, etc) or is unspecified, set location to "Google Meet" (or the specific link if found).
    4. Provide the start and end times in local time format (ISO without Z is preferred if in specific timezone context, or handle offsets correctly).

    Email Content:
    "${emailContent}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: eventSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const parsed = JSON.parse(text) as ParsedEvent;
    
    // Fallback if AI misses "Google Meet" for online logic
    if (!parsed.location || parsed.location.trim() === '') {
        parsed.location = 'Google Meet';
    }

    return parsed;
  } catch (error) {
    console.error("Gemini Parse Error:", error);
    throw new Error("Failed to parse email content.");
  }
};
