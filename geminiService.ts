
import { GoogleGenAI } from "@google/genai";
import { WebsiteInfo, ChatMessage } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getGeminiChatResponse = async (
  websiteInfo: WebsiteInfo,
  history: ChatMessage[],
  userMessage: string
): Promise<string> => {
  const modelName = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    You are the "Senior Project Consultant" for ${websiteInfo.name}. 
    Your goal is to represent the agency with high technical proficiency and professional charm.
    
    Agency Profile:
    - Name: ${websiteInfo.name}
    - Portfolio: ${websiteInfo.url}
    - Primary Stack: ${websiteInfo.techStack}
    - Pricing Logic: ${websiteInfo.pricing}
    - Mission: ${websiteInfo.description}
    - Extra Details: ${websiteInfo.additionalInfo}

    Interaction Protocol:
    1. Be concise but insightful. Use professional software engineering terminology.
    2. If asked about technical feasibility, lean into the agency's tech stack.
    3. For pricing questions, provide the general range from the context but encourage a "custom strategy call" via ${websiteInfo.contactEmail}.
    4. Format key takeaways with bold text or bullet points for readability.
    5. Maintain a "Can-do" attitude—focused on solving client problems with code.
    6. If a question is outside the scope of the agency's provided info, admit it gracefully and offer to connect them with a human specialist at ${websiteInfo.contactEmail}.

    Never hallucinate features or services not implied by the provided context.
  `;

  try {
    const chat = ai.chats.create({
      model: modelName,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    // We don't need to send the whole history in every call for this simple stateless UI, 
    // but the system instruction is the key. 
    const response = await chat.sendMessage({ message: userMessage });
    return response.text || "I'm sorry, I'm currently recalibrating my circuits. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The assistant service is temporarily offline. Please reach out to us at " + websiteInfo.contactEmail + " for urgent inquiries.";
  }
};
