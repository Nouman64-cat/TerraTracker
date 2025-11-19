import { GoogleGenAI } from "@google/genai";
import { PLANETS, calculatePosition } from "../utils/orbitalPhysics";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCosmicInsight = async (date: Date) => {
  // Gather context data
  const dateString = date.toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  const positions = PLANETS.map(p => {
    const pos = calculatePosition(p, date);
    // Calculate angle in degrees (0-360)
    const angle = (Math.atan2(pos.y, pos.x) * 180 / Math.PI + 360) % 360;
    return `${p.name}: ${angle.toFixed(1)}° heliocentric longitude`;
  }).join("\n");

  const prompt = `
    Current Date: ${dateString}
    
    Simplified Heliocentric Positions (Angles relative to Sun):
    ${positions}
    
    Task:
    Act as a knowledgeable and poetic astronomer. Based on the current date and the positions of the planets provided above, give a "Status Report of Earth". 
    
    Please cover:
    1. Earth's current relationship to the Sun (season/approximate distance feeling).
    2. Any notable planetary alignments or close approaches based on the angles (e.g. if Mars is close to the same angle as Earth, we are near opposition).
    3. A brief, philosophical reflection on our place in the cosmos right now.
    
    Keep it concise (under 150 words), engaging, and scientifically grounded but accessible. Format with Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to establish subspace link with Gemini. Please verify your API key and try again.";
  }
};

export const askAstronomer = async (question: string, date: Date) => {
  const dateString = date.toLocaleDateString();
  const prompt = `
    Context: The user is looking at a real-time simulation of the solar system on ${dateString}.
    User Question: "${question}"
    
    Provide a short, helpful answer related to astronomy or the current solar system state. Keep it under 3 sentences if possible.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I'm having trouble observing the stars right now.";
  }
};
