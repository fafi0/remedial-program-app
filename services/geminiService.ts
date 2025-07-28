import { GoogleGenAI, Chat, Type } from '@google/genai';

const API_KEY ="AIzaSyDLA4OKImmQjxQ_ESTbOkVqCwYfVjkuC7s" ;

if (!API_KEY) {
  // This is a fallback for development. In a real environment, the key should be set.
  console.warn("API_KEY environment variable not set. AI Tutor will not function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

let chat: Chat | null = null;

function getChatInstance(): Chat {
    if (!chat) {
        chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: "You are 'RemPro Tutor', a friendly and encouraging AI assistant for Ethiopian remedial students. Your goal is to explain complex topics simply. Use examples relevant to daily life in Ethiopia where possible. Keep responses concise and clear. Format responses with markdown for better readability.",
            },
        });
    }
    return chat;
}

export async function sendMessageToTutor(
  message: string, 
  onChunk: (chunk: string) => void
): Promise<void> {
  if (!API_KEY) {
    const errorMessage = "AI Tutor is not available. API Key is missing.";
    onChunk(errorMessage);
    return;
  }
  
  try {
    const chatInstance = getChatInstance();
    const result = await chatInstance.sendMessageStream({ message });
    
    for await (const chunk of result) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Error sending message to tutor:", error);
    onChunk("Sorry, I'm having trouble connecting right now. Please try again later.");
  }
}

export async function generateUnitSuggestions(topic: string): Promise<any> {
    if (!API_KEY) {
        throw new Error("AI Assistant is not available. API Key is missing.");
    }
    
    try {
        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate content for a new educational unit about "${topic}". Provide a concise unit title, 3-4 video ideas (just the titles), and 3-4 key points for notes (as short bullet points).`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        unitTitle: { type: Type.STRING, description: 'A concise title for the unit.' },
                        videoIdeas: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: 'A list of 3-4 video titles.'
                        },
                        notePoints: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: 'A list of 3-4 bullet points for notes.'
                        },
                    }
                }
            }
        });

        const jsonText = result.text.trim();
        return JSON.parse(jsonText);

    } catch(error) {
        console.error("Error generating unit suggestions:", error);
        throw new Error("Failed to generate AI suggestions. Please try again.");
    }
}
