import { Property, CompetitorAnalysis, ContractType, UserRole, FlowNode } from "../types";
import { generateAiImage, generateAiText, generateAiVideoUrl } from "./aiClient";

const cleanJSON = (text: string) => text.replace(/```json/g, '').replace(/```/g, '').trim();
const parseJSON = <T,>(text: string, fallback: T): T => {
  try { return JSON.parse(cleanJSON(text || '')) as T; } catch { return fallback; }
};

// CineProp IA - vídeo gerado no servidor; o navegador recebe apenas o arquivo.
export const generatePropertyVideo = async (property: Property, prompt: string): Promise<string> => {
  const fullPrompt = `Cinematic high-end real estate tour of this property: ${property.title}.
    Location: ${property.location}. Description: ${property.description}.
    Style instruction: ${prompt}.
    Ultra-high quality, 1080p, professional camera movement, architectural lighting, zero noise.`;
  return generateAiVideoUrl(fullPrompt);
};

export const generateLegalContract = async (type: ContractType, pA: string, pB: string, det: string, cond: string): Promise<string> => {
  const prompt = `Atue como um Advogado Imobiliário Sênior. Gere uma minuta de contrato de ${type} para revisão profissional no Brasil entre ${pA} e ${pB}. Objeto: Imóvel ${det}. Condições comerciais: ${cond}. Avise que é uma minuta e precisa de revisão jurídica antes da assinatura.`;
  const { text } = await generateAiText(prompt);
  return text;
};

export const generatePerfectFlow = async (property: Property): Promise<FlowNode[]> => {
  const prompt = `Crie um fluxo de automação de WhatsApp para o imóvel: ${property.title}. Retorne apenas JSON.`;
  const { text } = await generateAiText(prompt, {
    json: true,
    responseSchema: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          type: { type: 'STRING', enum: ['start', 'message', 'condition', 'action', 'end'] },
          title: { type: 'STRING' },
          content: { type: 'STRING' },
        },
        required: ['id', 'type', 'title', 'content'],
      },
    },
  });
  return parseJSON<FlowNode[]>(text, []);
};

export const getSmartMarketInsights = async (
  query: string,
): Promise<{ answer: string; sources: any[]; grounded?: boolean; fallbackUsed?: boolean }> => {
  const { text, sources, grounded, fallbackUsed } = await generateAiText(query, { useSearch: true });
  return { answer: text, sources, grounded, fallbackUsed };
};

export const analyzeNeighborhood = async (loc: string): Promise<string> => {
  const { text } = await generateAiText(`Analise a vizinhança de ${loc}.`, { useMaps: true });
  return text;
};

export const createChatSession = (history: any[] = []) => {
  const contents = [...history];
  const send = async (message: string): Promise<{ text: string }> => {
    contents.push({ role: 'user', parts: [{ text: message }] });
    const { text } = await generateAiText(contents.slice(-40), {
      systemInstruction: 'Você é o SuperBroker, um assistente imobiliário de elite.',
    });
    contents.push({ role: 'model', parts: [{ text }] });
    return { text };
  };
  return {
    sendMessage: ({ message }: { message: string }) => send(message),
    sendMessageStream: async ({ message }: { message: string }) => {
      const result = await send(message);
      return (async function* () { yield result; })();
    },
  };
};

export const analyzeCompetitor = async (input: string): Promise<CompetitorAnalysis> => {
  const { text } = await generateAiText(`Analise este concorrente: ${input}`, { json: true });
  return parseJSON<CompetitorAnalysis>(text, {} as CompetitorAnalysis);
};

export const generateAdCampaign = async (p: Property, plat: any, target: string, tone: string, comp?: CompetitorAnalysis): Promise<any> => {
  const { text } = await generateAiText(
    `Gere anúncio para ${p.title} na plataforma ${plat}, público ${target}, tom ${tone}.${comp ? ` Concorrente: ${JSON.stringify(comp)}` : ''}`,
    { json: true },
  );
  return parseJSON<any>(text, {});
};

export const generateDailyInsight = async (role: UserRole): Promise<string> =>
  (await generateAiText(`Dica de venda para ${role}.`)).text;

export const extractPropertyFromText = async (text: string): Promise<Partial<Property>> => {
  const result = await generateAiText(`Extraia dados de: ${text}`, { json: true });
  return parseJSON<Partial<Property>>(result.text, {});
};

export const generateOwnerAuthorizationMessage = async (propertyTitle: string, brokerName: string): Promise<string> =>
  (await generateAiText(`Mensagem de ${brokerName} para proprietário de ${propertyTitle}.`)).text;

export const generateReactivationScript = async (property: Property): Promise<string> =>
  (await generateAiText(`Crie um script de reativação de leads para o imóvel: ${property.title}.`)).text;

export const generateSocialSellingKit = async (property: Property): Promise<string> =>
  (await generateAiText(`Crie um kit de social selling para o imóvel: ${property.title}.`)).text;

export const generateAIImage = (prompt: string, aspectRatio?: string): Promise<string> =>
  generateAiImage(prompt, aspectRatio);
