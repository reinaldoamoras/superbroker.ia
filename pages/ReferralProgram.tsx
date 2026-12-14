
import React, { useState } from 'react';
import { User, Property, ReferralStat } from '../types';
import { Gift, Copy, Share2, TrendingUp, DollarSign, Award, Trophy, ChevronRight, CheckCircle, MessageCircle, ArrowRight, Wallet, Info, Users, Smartphone, Zap, QrCode, Calculator, ShieldCheck, Camera, Download, Loader2, Sparkles, Instagram } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GoogleGenAI } from "@google/genai";

interface ReferralProgramProps {
  user: User;
  properties: Property[];
}

const MOCK_REFERRAL_STATS: ReferralStat[] = [
    { id: '1', type: 'property', name: 'Apto Jardins', clicks: 124, leads: 5, potentialCommission: 2500, status: 'active' },
    { id: '2', type: 'property', name: 'Casa Ilhabela', clicks: 89, leads: 2, potentialCommission: 1500, status: 'active' },
    { id: '3', type: 'platform', name: 'Carlos Corretor', signups: 1, potentialCommission: 10, status: 'converted' },
    { id: '4', type: 'platform', name: 'Imobiliária Silva', signups: 5, potentialCommission: 50, status: 'pending' },
];

export const ReferralProgram: React.FC<ReferralProgramProps> = ({ user, properties }) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'platform' | 'branding'>('properties');
  const [partnerEarnings, setPartnerEarnings] = useState(user.partnerEarnings || 1250);
  const [referralCode] = useState(user.referralCode || user.id.toUpperCase().substring(0, 6));
  const [showQrCode, setShowQrCode] = useState(false);
  
  // Branding Lab State
  const [generatedLogo, setGeneratedLogo] = useState<string | null>(null);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);

  // Simulation State
  const [simulatedReferrals, setSimulatedReferrals] = useState(10);
  const [avgTicket, setAvgTicket] = useState(500000);
  const [notify, setNotify] = useState<string | null>(null);

  const triggerNotify = (msg: string) => {
    setNotify(msg);
    setTimeout(() => setNotify(null), 3500);
  };
  
  const platformLink = `https://superbroker.ia/register?ref=${referralCode}`;
  
  // Calculate projections
  const yearlyRoyalties = (simulatedReferrals * avgTicket * 0.01); 
  const activationBonus = simulatedReferrals * 10; 
  const totalProjected = yearlyRoyalties + activationBonus;

  const chartData = [
    { name: 'Seg', clicks: 45, signups: 2 },
    { name: 'Ter', clicks: 78, signups: 5 },
    { name: 'Qua', clicks: 56, signups: 3 },
    { name: 'Qui', clicks: 90, signups: 8 },
    { name: 'Sex', clicks: 120, signups: 12 },
    { name: 'Sab', clicks: 180, signups: 15 },
    { name: 'Dom', clicks: 140, signups: 10 },
  ];

  const handleCopyLink = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerNotify('Link copiado para a área de transferência com sucesso!');
  };

  const handleGenerateLogo = async () => {
    setIsGeneratingLogo(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `A professional and ultra-modern minimalist logo for a real estate AI app called 'SuperBroker IA'. The icon should be a stylized, futuristic house shape combined with a subtle digital spark or circuit pattern. Colors: Deep Indigo (#1e1b4b) and Vibrant Cyan (#22d3ee). Solid white background, centered, high quality, suitable for Instagram profile picture.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: { imageConfig: { aspectRatio: "1:1" } }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setGeneratedLogo(`data:image/png;base64,${part.inlineData.data}`);
          triggerNotify('Nova logo gerada com sucesso pela IA!');
          break;
        }
      }
    } catch (error) {
      console.error("Erro ao gerar logo:", error);
      triggerNotify("Não foi possível gerar a logo agora. Tente novamente em instantes.");
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleShareWhatsapp = (property?: Property) => {
    let text = '';
    if (activeTab === 'platform') {
        text = `Olá! Estou usando o SuperBroker IA para gerenciar meus imóveis e vendas. É incrível! Cadastre-se com meu código *${referralCode}* e ganhe créditos para testar: ${platformLink}`;
    } else {
        text = property 
            ? `Olha esse imóvel incrível que achei no SuperBroker: ${property.title}. Veja aqui: https://superbroker.ia/p/${property.id}?ref=${referralCode}`
            : `Encontrei ótimos imóveis. Dá uma olhada: https://superbroker.ia/imoveis?ref=${referralCode}`;
    }
    navigator.clipboard.writeText(text);
    triggerNotify('Texto para WhatsApp copiado! Cole na conversa com seu cliente.');
  };

  const filteredStats = MOCK_REFERRAL_STATS.filter(s => s.type === (activeTab === 'branding' ? 'platform' : activeTab));

  return (
    <div className="space-y-8 pb-12 animate-fade-in max-w-6xl mx-auto relative">
      {notify && (
        <div className="bg-indigo-50 border border-indigo-200 text-indigo-900 p-4 rounded-xl flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-indigo-600" />
            <span className="font-semibold text-sm">{notify}</span>
          </div>
          <button onClick={() => setNotify(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1">✕</button>
        </div>
      )}
       
       <div className="flex justify-center">
           <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-200 inline-flex overflow-x-auto">
               <button 
                  onClick={() => setActiveTab('properties')}
                  className={`px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'properties' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
               >
                   <Award size={18} /> Indicar Imóveis
               </button>
               <button 
                  onClick={() => setActiveTab('platform')}
                  className={`px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'platform' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
               >
                   <Users size={18} /> Indicar App
               </button>
               <button 
                  onClick={() => setActiveTab('branding')}
                  className={`px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'branding' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
               >
                   <Instagram size={18} /> Branding Lab
               </button>
           </div>
       </div>

       {activeTab === 'branding' ? (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800">Laboratório de Branding</h2>
                            <p className="text-slate-500">Crie sua identidade visual profissional com IA.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <h3 className="font-bold text-slate-700 mb-2 flex items-center gap-2">
                                <Instagram size={16} /> Foto de Perfil (Instagram)
                            </h3>
                            <p className="text-xs text-slate-500 mb-4">Gere uma logo minimalista otimizada para o círculo de perfil social.</p>
                            <button 
                                onClick={handleGenerateLogo}
                                disabled={isGeneratingLogo}
                                className="w-full bg-slate-900 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg"
                            >
                                {isGeneratingLogo ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                                {isGeneratingLogo ? 'Criando sua Logo...' : 'Gerar Logo IA para Instagram'}
                            </button>
                        </div>

                        <div className="p-4 border border-dashed border-slate-300 rounded-2xl opacity-50">
                            <h3 className="font-bold text-slate-400 mb-2 flex items-center gap-2">
                                <Share2 size={16} /> Capas para Destaques
                            </h3>
                            <p className="text-[10px] text-slate-400">Em breve: Gere ícones para seus destaques (Vendas, Aluguéis, Clientes).</p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center space-y-6">
                    <div className="relative group">
                        {/* Instagram Profile Mockup */}
                        <div className="w-64 h-64 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-slate-100 flex items-center justify-center relative">
                            {generatedLogo ? (
                                <img src={generatedLogo} alt="Logo Gerada" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center p-6 space-y-2">
                                    <div className="w-12 h-12 bg-slate-200 rounded-full mx-auto animate-pulse"></div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Preview da Logo</p>
                                </div>
                            )}
                            
                            {isGeneratingLogo && (
                                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                                    <div className="text-white flex flex-col items-center gap-2">
                                        <Loader2 className="animate-spin" size={32} />
                                        <span className="text-[10px] font-black uppercase">IA Trabalhando</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Insta Ring Decor */}
                        <div className="absolute -inset-2 border-2 border-pink-500 rounded-full opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity"></div>
                    </div>

                    {generatedLogo && (
                        <div className="animate-fade-in flex gap-3">
                            <a 
                                href={generatedLogo} 
                                download="SuperBroker_Logo_Insta.png"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-200"
                            >
                                <Download size={18} /> Baixar Imagem (1K)
                            </a>
                        </div>
                    )}
                </div>
           </div>
       ) : (
          <>
            <div className={`rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden transition-all duration-500 ${activeTab === 'properties' ? 'bg-gradient-to-r from-violet-900 to-fuchsia-900' : 'bg-gradient-to-r from-emerald-800 to-teal-900'}`}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-white/20">
                        {activeTab === 'properties' ? <Trophy size={14} className="text-amber-400" /> : <Zap size={14} className="text-yellow-400" />}
                        {activeTab === 'properties' ? 'Programa de Embaixadores' : 'Programa de Afiliados'}
                        </div>
                        <h1 className="text-4xl font-bold leading-tight">
                        {activeTab === 'properties' 
                            ? <span>Indique Imóveis e ganhe até <span className="text-amber-300">20% da Comissão</span>.</span>
                            : <span>Convide Corretores e ganhe <span className="text-emerald-300">Renda Recorrente</span>.</span>
                        }
                        </h1>
                        <p className="text-indigo-100 text-lg opacity-90">
                        {activeTab === 'properties' 
                            ? 'Compartilhe links de imóveis em suas redes sociais. Se vender, você ganha.'
                            : 'Ganhe R$ 10,00 por cadastro validado (CRECI) + 1% sobre todas as vendas dos seus indicados por 1 ano.'
                        }
                        </p>
                        {activeTab === 'platform' && (
                            <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                <div className="flex items-center gap-2 bg-white text-emerald-900 px-4 py-3 rounded-xl font-bold shadow-lg">
                                    <span className="truncate max-w-[200px] text-sm">{platformLink}</span>
                                    <button onClick={() => handleCopyLink(platformLink)} className="p-1 hover:bg-emerald-50 rounded transition-colors"><Copy size={16}/></button>
                                </div>
                                <button onClick={() => handleShareWhatsapp()} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-900/50 flex items-center justify-center gap-2 transition-all">
                                    <MessageCircle size={20} /> Convidar
                                </button>
                                <button onClick={() => setShowQrCode(!showQrCode)} className="bg-white/20 hover:bg-white/30 text-white px-4 py-3 rounded-xl font-bold transition-all"><QrCode size={20} /></button>
                            </div>
                        )}
                    </div>
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl w-full md:w-80 flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-amber-300 to-amber-500 rounded-full flex items-center justify-center shadow-lg mb-4 ring-4 ring-white/20">
                            <Trophy size={40} className="text-white" />
                        </div>
                        <h3 className="text-xl font-bold">Nível {user.partnerTier || 'Embaixador'}</h3>
                        <p className="text-sm text-indigo-200 mb-4">Ganhos turbinados em +5%</p>
                        <div className="w-full bg-black/20 h-2 rounded-full overflow-hidden mb-2">
                            <div className="bg-amber-400 h-full w-[70%]"></div>
                        </div>
                        <p className="text-xs text-indigo-300">Próximo Nível: Lenda (2 vendas)</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl"><DollarSign size={24}/></div>
                        <div>
                        <p className="text-slate-500 text-sm font-medium">Saldo Disponível</p>
                        <h3 className="text-2xl font-bold text-slate-800">R$ {partnerEarnings.toLocaleString('pt-BR')}</h3>
                        </div>
                    </div>
                    <button className="w-full mt-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2">
                        <Wallet size={16} /> Solicitar Saque Pix
                    </button>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><TrendingUp size={24}/></div>
                        <div>
                        <p className="text-slate-500 text-sm font-medium">{activeTab === 'properties' ? 'Cliques nos Imóveis' : 'Cadastros no App'}</p>
                        <h3 className="text-2xl font-bold text-slate-800">{activeTab === 'properties' ? '1,245' : '18'}</h3>
                        </div>
                    </div>
                    <div className="h-24">
                        <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}} />
                            <Bar dataKey={activeTab === 'properties' ? 'clicks' : 'signups'} fill={activeTab === 'properties' ? '#6366f1' : '#10b981'} radius={[4, 4, 0, 0]} />
                        </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Gift size={24}/></div>
                        <div>
                        <h3 className="text-2xl font-bold text-slate-800">3 {activeTab === 'properties' ? 'Vendas' : 'Ativações'}</h3>
                        <p className="text-slate-500 text-sm font-medium">Conversões</p>
                        </div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg mt-4 text-xs text-purple-800 leading-relaxed font-bold">
                        Dica: {activeTab === 'properties' ? 'Foque em imóveis de luxo.' : 'Convide imobiliárias.'}
                    </div>
                </div>
            </div>
          </>
       )}
    </div>
  );
};
