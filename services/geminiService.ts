import { GoogleGenAI, Chat, Type } from "@google/genai";
import { LearningStyle, ColorTheme, ChatMessage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (style: LearningStyle): string => {
    const baseInstruction = "You are an expert tutor and a helpful study buddy. Your goal is to explain concepts clearly and effectively. Do not use markdown formatting. Just provide plain text explanations.";
    const colorInstruction = "\n\nFinally, and this is very important, on a new line at the very end of your response, provide a single hex color code that represents the main theme of your explanation. The format must be exactly: 'THEME_COLOR: #XXXXXX'. Do not add any other text or explanation around it.";
    
    switch(style) {
        case LearningStyle.FiveYearOld:
            return `${baseInstruction} Explain the following concept to me as if I were 5 years old, using very simple words and short sentences.${colorInstruction}`;
        case LearningStyle.Storyteller:
            return `${baseInstruction} Explain the following concept by telling me an engaging story that illustrates the main ideas.${colorInstruction}`;
        case LearningStyle.Analogy:
            return `${baseInstruction} Explain the following concept using a creative and easy-to-understand analogy.${colorInstruction}`;
        case LearningStyle.Expert:
            return `${baseInstruction} Provide a technical, in-depth explanation of the following concept, assuming I have a strong foundational knowledge. Use precise terminology.${colorInstruction}`;
        case LearningStyle.Socratic:
            return `${baseInstruction} Use the Socratic method to help me understand the following concept. Instead of giving me the answer directly, ask me guiding questions to help me arrive at the understanding myself. Start by asking your first question.${colorInstruction}`;
        default:
            return `${baseInstruction}${colorInstruction}`;
    }
};

export const startChatSession = (style: LearningStyle, history: ChatMessage[] = []): Chat => {
    const model = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history,
        config: {
            systemInstruction: getSystemInstruction(style),
            temperature: 0.7,
        }
    });
    return model;
};

interface ChatResponse {
    text: string;
    color: string | null;
}

export const sendMessageToChat = async (chat: Chat, message: string): Promise<ChatResponse> => {
    try {
        const result = await chat.sendMessage({ message });
        const rawText = result.text;
        
        const colorRegex = /THEME_COLOR:\s*(#[0-9a-fA-F]{6})$/m;
        const match = rawText.match(colorRegex);
        
        let color: string | null = null;
        let cleanedText = rawText;

        if (match && match[1]) {
            color = match[1];
            cleanedText = rawText.replace(colorRegex, '').trim();
        }

        return { text: cleanedText, color: color };
    } catch (error) {
        console.error("Error sending message to Gemini:", error);
        return { text: "Sorry, I encountered an error. Please try again.", color: null };
    }
};

export const getTopicColorTheme = async (topic: string): Promise<ColorTheme | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on the study topic "${topic}", generate a vibrant and accessible color palette for a web UI. The palette should be aesthetically pleasing and enhance the learning experience. It must include a dark background color and a light text color with excellent contrast. Provide all colors in hex format.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        primary: { type: Type.STRING, description: "A primary color for buttons and main actions. Hex format." },
                        accent: { type: Type.STRING, description: "An accent color for icons, highlights, and links. Hex format." },
                        userBubble: { type: Type.STRING, description: "Background color for the user's chat bubble. Hex format." },
                        userBubbleText: { type: Type.STRING, description: "Text color for the user's chat bubble. Should contrast well with userBubble. Hex format." },
                        botBubble: { type: Type.STRING, description: "Background color for the AI's chat bubble. Hex format." },
                        botBubbleText: { type: Type.STRING, description: "Text color for the AI's chat bubble. Should contrast well with botBubble. Hex format." },
                        gradientFrom: { type: Type.STRING, description: "The starting color of a gradient for the header. Hex format." },
                        gradientTo: { type: Type.STRING, description: "The ending color of a gradient for the header. Hex format." },
                        userIcon: { type: Type.STRING, description: "Color for the user icon. Hex format." },
                        botIcon: { type: Type.STRING, description: "Color for the bot icon. Hex format." },
                        background: { type: Type.STRING, description: "A dark background color for the entire page. Hex format." },
                        text: { type: Type.STRING, description: "A light primary text color for the page. Should contrast well with the background color. Hex format." },
                    },
                    required: ["primary", "accent", "userBubble", "userBubbleText", "botBubble", "botBubbleText", "gradientFrom", "gradientTo", "userIcon", "botIcon", "background", "text"]
                }
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as ColorTheme;
    } catch (error) {
        console.error("Error generating color theme:", error);
        return null;
    }
};
