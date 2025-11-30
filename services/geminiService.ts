import { GoogleGenAI, Type } from "@google/genai";
import { Note, Task, Idea } from "../types";

// Initialize Gemini Client
// In a real production app, ensure this key is not exposed to the client if not intended.
// Here we assume a secure env or local demo usage.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

const MODEL_FAST = 'gemini-2.5-flash';

export const GeminiService = {
  /**
   * Summarize a single note.
   */
  async summarizeNote(noteContent: string): Promise<string> {
    if (!apiKey) return "API Key missing.";
    
    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: `Please provide a concise summary of the following note in less than 50 words:\n\n${noteContent}`,
      });
      return response.text || "Could not generate summary.";
    } catch (error) {
      console.error("Summarize Error:", error);
      return "Error generating summary.";
    }
  },

  /**
   * Generate new ideas based on current context or a specific topic.
   */
  async generateIdeas(topic: string, existingIdeas: Idea[]): Promise<Partial<Idea>[]> {
    if (!apiKey) throw new Error("API Key missing");

    const existingContext = existingIdeas.map(i => i.content).join(", ");
    
    const prompt = `Generate 3 creative and distinct ideas related to: "${topic}". 
    Avoid duplicates with these existing ideas: [${existingContext}].
    Return the response in JSON format with an array of objects containing 'content' (string), 'impact' (number 1-10), and 'effort' (number 1-10).`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                content: { type: Type.STRING },
                impact: { type: Type.NUMBER },
                effort: { type: Type.NUMBER }
              },
              required: ['content', 'impact', 'effort']
            }
          }
        }
      });
      
      const jsonText = response.text;
      if (!jsonText) return [];
      return JSON.parse(jsonText);
    } catch (error) {
      console.error("Idea Gen Error:", error);
      return [];
    }
  },

  /**
   * Analyze an idea to give it a "Vibe Score" and feedback.
   */
  async analyzeIdea(ideaContent: string): Promise<{ feedback: string; vibeScore: number }> {
    if (!apiKey) return { feedback: "No API Key", vibeScore: 5 };

    const prompt = `Analyze this idea: "${ideaContent}". 
    1. Give it a 'Vibe Score' from 1-100 based on how fun, creative, and exciting it is.
    2. Provide 1 sentence of constructive feedback.
    Return JSON: { vibeScore: number, feedback: string }`;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_FAST,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        vibeScore: { type: Type.NUMBER },
                        feedback: { type: Type.STRING }
                    }
                }
            }
        });
        const text = response.text;
        if(!text) return { feedback: "Analysis failed", vibeScore: 0 };
        return JSON.parse(text);
    } catch (e) {
        console.error(e);
        return { feedback: "Error analyzing", vibeScore: 0 };
    }
  },

  /**
   * Chat with the AI context-aware of the user's data.
   */
  async chatWithContext(message: string, context: { notes: Note[], tasks: Task[], ideas: Idea[] }): Promise<string> {
    if (!apiKey) return "Please configure your API Key to chat.";

    const contextSummary = `
      User's Notes: ${context.notes.map(n => n.title).join(", ")}
      User's Active Tasks: ${context.tasks.filter(t => !t.completed).length} tasks pending.
      User's Ideas: ${context.ideas.length} ideas logged.
    `;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: message,
        config: {
          systemInstruction: `You are VibePad AI, a helpful, witty, and productive assistant. 
          You have access to the user's workspace metadata: ${contextSummary}. 
          Keep answers concise and helpful. Use markdown for formatting.`
        }
      });
      return response.text || "I'm speechless.";
    } catch (error) {
      console.error("Chat Error:", error);
      return "Sorry, I had trouble connecting to the Vibe.";
    }
  }
};
