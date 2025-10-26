import { GoogleGenAI, Type } from "@google/genai";
import { Video, HistoricalEvent } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const videoResponseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      videoId: {
        type: Type.STRING,
        description: "The unique YouTube video ID."
      },
      title: {
        type: Type.STRING,
        description: "The title of the YouTube video."
      },
      channel: {
        type: Type.STRING,
        description: "The name of the YouTube channel that published the video."
      },
    },
    required: ["videoId", "title", "channel"],
  },
};

const historyResponseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "A concise title for the historical event."
      },
      date: {
        type: Type.STRING,
        description: "The approximate date or year of the event (e.g., 'c. 1503', 'July 4, 1776')."
      },
      summary: {
        type: Type.STRING,
        description: "A brief, one-paragraph summary of the event's significance."
      },
    },
    required: ["title", "date", "summary"],
  },
};

const recommendationResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.STRING,
        description: "A historical topic suggestion."
    }
};

export interface UserActivity {
  searchHistory: string[];
  viewedVideoTitles: string[];
  bookmarkedItemTitles: string[];
}


export const findVideosForTopic = async (topic: string): Promise<Video[]> => {
  try {
    const prompt = `Find 8 high-quality, educational YouTube videos about "${topic}". The videos should be from reputable channels like Khan Academy, Crash Course, TED-Ed, Kurzgesagt, National Geographic, or similar. For each video, provide the YouTube video ID, title, and channel name.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: videoResponseSchema,
      },
    });
    
    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr);
    return result as Video[];
  } catch (error) {
    console.error("Error fetching videos:", error);
    throw new Error("Failed to fetch videos from Gemini API.");
  }
};

export const findHistoryForLocation = async (location: { lat: number; lon: number }, radius: number): Promise<HistoricalEvent[]> => {
  try {
    const prompt = `List major historical events that occurred within a ${radius}km radius of latitude ${location.lat} and longitude ${location.lon}. For each event, provide a title, an approximate date or year, and a brief one-paragraph summary. Return at least 5 events if possible.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: historyResponseSchema,
      },
    });

    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr);
    return result as HistoricalEvent[];
  } catch (error) {
    console.error("Error fetching historical events:", error);
    throw new Error("Failed to fetch historical events from Gemini API.");
  }
};

export const getRecommendations = async (activity: UserActivity): Promise<string[]> => {
    if (activity.searchHistory.length === 0 && activity.viewedVideoTitles.length === 0 && activity.bookmarkedItemTitles.length === 0) {
        return [];
    }

    try {
        const prompt = `
You are a recommendation engine for a history education app. Based on the user's activity below, suggest 5 new, diverse historical topics they might be interested in.
The recommendations should ideally cover different historical periods and geographical regions to broaden their knowledge.
Avoid suggesting topics that are too similar to what they've already interacted with.

User's search history: ${activity.searchHistory.join(', ') || 'None'}
User's recently watched videos (titles): ${activity.viewedVideoTitles.join(', ') || 'None'}
User's bookmarked items (titles): ${activity.bookmarkedItemTitles.join(', ') || 'None'}

Return a JSON array of 5 topic strings.
        `;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: recommendationResponseSchema,
            },
        });

        const jsonStr = response.text.trim();
        const result = JSON.parse(jsonStr);
        return result as string[];

    } catch (error) {
        console.error("Error fetching recommendations:", error);
        throw new Error("Failed to fetch recommendations from Gemini API.");
    }
};
