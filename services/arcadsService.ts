
import { GoogleGenAI } from "@google/genai";
import { Property, ArcadsActor, ArcadsVideoRequest, ArcadsVideoResponse } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Mock Actors for Arcads
export const ARCADS_ACTORS: ArcadsActor[] = [
  {
    id: 'actor_1',
    name: 'Julia',
    gender: 'female',
    ageRange: '25-35',
    style: 'Modern & Energetic',
    thumbnailUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80'
  },
  {
    id: 'actor_2',
    name: 'Ricardo',
    gender: 'male',
    ageRange: '30-45',
    style: 'Professional & Trustworthy',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'
  },
  {
    id: 'actor_3',
    name: 'Beatriz',
    gender: 'female',
    ageRange: '40-55',
    style: 'Elegant & Sophisticated',
    thumbnailUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80'
  }
];

/**
 * Generates a persuasive script for Arcads AI actor using Gemini
 */
export const generateArcadsScript = async (property: Property, tone: string): Promise<string> => {
  const ai = getAI();
  const prompt = `
    Escreva um roteiro curto (máximo 45 segundos de fala) para um anúncio de vídeo imobiliário.
    Um ator de IA irá ler este roteiro.
    Imóvel: ${property.title} em ${property.location}.
    Preço: R$ ${property.price.toLocaleString('pt-BR')}.
    Diferenciais: ${property.features.join(', ')}.
    Tom de voz: ${tone}.
    O roteiro deve começar com um "hook" (gancho) forte, descrever o benefício principal e terminar com uma chamada para ação (CTA) clara.
    Não inclua direções de cena, apenas o texto que o ator deve falar.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt
  });

  return response.text || "Olá! Conheça esta oportunidade incrível que acabo de encontrar para você.";
};

/**
 * Simulates sending a request to Arcads API to generate a video
 */
export const generateArcadsVideo = async (request: ArcadsVideoRequest): Promise<ArcadsVideoResponse> => {
  // In a real implementation, this would be a fetch call to Arcads API
  // const response = await fetch('https://api.arcads.ai/v1/generate', {
  //   method: 'POST',
  //   headers: { 'Authorization': `Bearer ${process.env.ARCADS_API_KEY}`, 'Content-Type': 'application/json' },
  //   body: JSON.stringify(request)
  // });
  
  console.log("Requesting Arcads Video with script:", request.script);
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 5000));

  return {
    id: `arcads_${Date.now()}`,
    status: 'completed',
    // Mock video URL (using a placeholder video or a real sample if available)
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4' 
  };
};
