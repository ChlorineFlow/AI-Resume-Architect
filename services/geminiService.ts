
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';

export const generateProfessionalSummary = async (data: Partial<ResumeData>, currentKeywords: string = ''): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Generate a high-impact, professional resume summary (3-4 sentences) for:
    Name: ${data.personalInfo?.fullName}
    Target Job: ${data.personalInfo?.jobTitle}
    Experience Highlights: ${data.experiences?.map(exp => `${exp.position} at ${exp.company}`).join(', ')}
    Key Skills: ${data.skills?.join(', ')}
    
    CRITICAL INSTRUCTION: Please specifically incorporate the following themes/keywords provided by the user: "${currentKeywords}"
    
    Write in the first person, focus on achievements and the specific value brought to organizations based on these keywords.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: { temperature: 0.7 }
    });
    return response.text.trim();
  } catch (error) {
    console.error("AI Summary generation failed", error);
    return "Professional summary generation failed. Please check your connection.";
  }
};

export const improveDescription = async (text: string): Promise<string> => {
  if (!text) return "";
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const prompt = `
    Rewrite the following resume bullet point(s) to be more professional, impact-driven, and concise. 
    Use strong action verbs and include metrics/quantifiable results where implied.
    
    Original text: ${text}
    
    Return ONLY the improved text, no intro or outro.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: { temperature: 0.4 }
    });
    return response.text.trim();
  } catch (error) {
    console.error("AI Improvement failed", error);
    return text;
  }
};

export const suggestSkills = async (jobTitle: string): Promise<string[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const prompt = `Suggest the top 12 most important technical and soft skills for a ${jobTitle}. Return only a JSON array of strings.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Skill suggestion failed", error);
    return [];
  }
};
