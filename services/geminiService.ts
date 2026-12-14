
import { GoogleGenAI, Type } from "@google/genai";
import { Property, CompetitorAnalysis, ContractType, UserRole, FlowNode } from "../types";

// Função para garantir nova instância com a chave mais recente (necessário para Veo)
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
const MODEL_NAME = 'gemini-3-flash-preview';

const cleanJSON = (text: string) => text.replace(/```json/g, '').replace(/```/g, '').trim();

// CineProp IA - Geração de Vídeo Cinematográfico com Veo 3.1
export const generatePropertyVideo = async (property: Property, prompt: string): Promise<string> => {
  const ai = getAI();
  
  const fullPrompt = `Cinematic high-end real estate tour of this property: ${property.title}. 
    Location: ${property.location}. Description: ${property.description}. 
    Style instruction: ${prompt}. 
    Ultra-high quality, 1080p, professional camera movement, architectural lighting, zero noise.`;

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: fullPrompt,
    config: {
      numberOfVideos: 1,
      resolution: '1080p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("A geração do vídeo falhou ou foi bloqueada.");

  return `${downloadLink}&key=${process.env.API_KEY}`;
};

export const generateLegalContract = async (type: ContractType, pA: string, pB: string, det: string, cond: string): Promise<string> => {
  const ai = getAI();
  const prompt = `Atue como um Advogado Imobiliário Sênior. Gere um contrato de ${type} completo e juridicamente válido no Brasil entre ${pA} e ${pB}. Objeto: Imóvel ${det}. Condições comerciais: ${cond}.`;
  
  const response = await ai.models.generateContent({ 
    model: 'gemini-3-pro-preview', 
    contents: prompt 
  });
  return response.text || "";
};

export const generatePerfectFlow = async (property: Property): Promise<FlowNode[]> => {
  const ai = getAI();
  const prompt = `Crie um fluxo de automação de WhatsApp para o imóvel: ${property.title}.`;
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['start', 'message', 'condition', 'action', 'end'] },
              title: { type: Type.STRING },
              content: { type: Type.STRING }
            },
            required: ["id", "type", "title", "content"]
          }
        }
      }
    });
    return JSON.parse(cleanJSON(response.text || "[]"));
  } catch (error) {
    return [];
  }
};

export const getSmartMarketInsights = async (query: string): Promise<{ answer: string; sources: any[] }> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: query,
    config: { tools: [{ googleSearch: {} }] },
  });
  return {
    answer: response.text || "",
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

export const analyzeNeighborhood = async (loc: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({ 
    model: 'gemini-2.5-flash-lite-latest', 
    contents: `Analise a vizinhança de ${loc}.`, 
    config: { tools: [{ googleMaps: {} }] } 
  });
  return response.text || "";
};

export const createChatSession = (history: any[] = []) => {
  const ai = getAI();
  return ai.chats.create({ 
    model: MODEL_NAME, 
    history: history,
    config: { systemInstruction: 'Você é o SuperBroker, um assistente imobiliário de elite.' }
  });
};

export const analyzeCompetitor = async (input: string): Promise<CompetitorAnalysis> => {
  const ai = getAI();
  const response = await ai.models.generateContent({ 
    model: MODEL_NAME, 
    contents: `Analise este concorrente: ${input}`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(cleanJSON(response.text || "{}"));
};

export const generateAdCampaign = async (p: Property, plat: any, target: string, tone: string, comp?: CompetitorAnalysis): Promise<any> => {
    const ai = getAI();
    const response = await ai.models.generateContent({ 
        model: MODEL_NAME, 
        contents: `Gere anúncio para ${p.title} na plataforma ${plat}.`,
        config: { responseMimeType: "application/json" }
    });
    return JSON.parse(cleanJSON(response.text || "{}"));
};

export const generateDailyInsight = async (role: UserRole): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({ model: MODEL_NAME, contents: `Dica de venda para ${role}.` });
  return response.text || "";
};

export const extractPropertyFromText = async (text: string): Promise<Partial<Property>> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Extraia dados de: ${text}`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(cleanJSON(response.text || "{}"));
};

export const generateOwnerAuthorizationMessage = async (propertyTitle: string, brokerName: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({ model: MODEL_NAME, contents: `Mensagem para proprietário de ${propertyTitle}.` });
  return response.text || "";
};

export const generateReactivationScript = async (property: Property): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Crie um script de reativação de leads para o imóvel: ${property.title}.`,
  });
  return response.text || "";
};

export const generateSocialSellingKit = async (property: Property): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Crie um kit de social selling para o imóvel: ${property.title}.`,
  });
  return response.text || "";
};
