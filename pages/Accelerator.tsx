
import React, { useState, useEffect, useRef } from 'react';
import { Rocket, Zap, MessageCircle, Share2, Ghost, Sparkles, Network, Play, Settings2, Webhook, MousePointer2, Cpu, ExternalLink, Bot, Layers, ArrowDown, X, Send, User as UserIcon, Video, Loader2, Download, Film, Eye, Info, Copy } from 'lucide-react';
import { Property, Lead, User, FlowNode } from '../types';
import { generateReactivationScript, generateSocialSellingKit, generatePerfectFlow, createChatSession, generatePropertyVideo } from '../services/geminiService';
import { ARCADS_ACTORS, generateArcadsScript, generateArcadsVideo } from '../services/arcadsService';

interface AcceleratorProps {
  properties: Property[];
  user: User;
}

export const Accelerator: React.FC<AcceleratorProps> = ({ properties, user }) => {
  const [activeMode, setActiveMode] = useState<'automation' | 'reactivation' | 'social' | 'cineprop' | 'arcads'>('automation');
  const [selectedProperty, setSelectedProperty] = useState<Property>(properties[0]);
  const [currentFlow, setCurrentFlow] = useState<FlowNode[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Reactivation & Social State
  const [reactivationScript, setReactivationScript] = useState('');
  const [socialKit, setSocialKit] = useState('');
  const [isGeneratingExtra, setIsGeneratingExtra] = useState(false);

  // Arcads State
  const [arcadsScript, setArcadsScript] = useState('');
  const [isGeneratingArcads, setIsGeneratingArcads] = useState(false);
  const [arcadsVideoUrl, setArcadsVideoUrl] = useState<string | null>(null);
  const [selectedActor, setSelectedActor] = useState(ARCADS_ACTORS[0]);

  // CineProp State
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [videoPrompt, setVideoPrompt] = useState('Faça um voo suave começando pela sala de estar, mostrando o acabamento do piso e terminando na varanda com a vista.');

  // Sandbox State
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [sandboxMessages, setSandboxMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [sandboxInput, setSandboxInput] = useState('');
  const [isSandboxTyping, setIsSandboxTyping] = useState(false);
  const [toastMessage, setToastMessage] = useState<{type: 'error' | 'success', text: string} | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const showNotify = (text: string, type: 'error' | 'success' = 'error') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sandboxMessages]);

  // Fix: Implementando handleGenerateFlow para gerar o fluxo de automação com IA
  const handleGenerateFlow = async () => {
    if (!selectedProperty) return;
    setIsGenerating(true);
    try {
      const flow = await generatePerfectFlow(selectedProperty);
      setCurrentFlow(flow);
    } catch (e) {
      showNotify("Erro ao gerar fluxo de automação.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateReactivation = async () => {
    if (!selectedProperty) return;
    setIsGeneratingExtra(true);
    try {
      const script = await generateReactivationScript(selectedProperty);
      setReactivationScript(script);
    } catch (e) {
      showNotify("Erro ao gerar script de reativação.");
    } finally {
      setIsGeneratingExtra(false);
    }
  };

  const handleGenerateSocialKit = async () => {
    if (!selectedProperty) return;
    setIsGeneratingExtra(true);
    try {
      const kit = await generateSocialSellingKit(selectedProperty);
      setSocialKit(kit);
    } catch (e) {
      showNotify("Erro ao gerar kit de marketing.");
    } finally {
      setIsGeneratingExtra(false);
    }
  };

  const handleGenerateArcadsScript = async () => {
    if (!selectedProperty) return;
    setIsGeneratingArcads(true);
    try {
      const script = await generateArcadsScript(selectedProperty, 'Persuasivo e Profissional');
      setArcadsScript(script);
    } catch (e) {
      showNotify("Erro ao gerar roteiro Arcads.");
    } finally {
      setIsGeneratingArcads(false);
    }
  };

  const handleGenerateArcadsVideo = async () => {
    if (!arcadsScript) return;
    setIsGeneratingArcads(true);
    setArcadsVideoUrl(null);
    try {
      const response = await generateArcadsVideo({
        actorId: selectedActor.id,
        script: arcadsScript
      });
      setArcadsVideoUrl(response.videoUrl || null);
    } catch (e) {
      showNotify("Erro ao gerar vídeo Arcads.");
    } finally {
      setIsGeneratingArcads(false);
    }
  };

  const handleGenerateVideo = async () => {
    // Regra do Veo: Verificar se o usuário selecionou uma chave paga (Billing) se disponível no ambiente
    const aistudio = (window as any).aistudio;
    if (aistudio && typeof aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await aistudio.hasSelectedApiKey();
      if (!hasKey) {
        if (confirm("O CineProp utiliza o modelo VEO da Google, que exige uma API Key de um projeto com faturamento ativo (GCP Billing). Deseja configurar sua chave agora?")) {
          await aistudio.openSelectKey();
        }
        return;
      }
    }

    setIsVideoLoading(true);
    setVideoUrl(null);
    
    const messages = [
        "Iniciando Renderizador CineProp...",
        "Escaneando arquitetura do imóvel...",
        "Calculando iluminação natural...",
        "Posicionando câmeras virtuais...",
        "Finalizando renderização em 1080p..."
    ];

    let msgIdx = 0;
    const interval = setInterval(() => {
        setLoadingMessage(messages[msgIdx % messages.length]);
        msgIdx++;
    }, 15000);

    try {
        const url = await generatePropertyVideo(selectedProperty, videoPrompt);
        setVideoUrl(url);
    } catch (e: any) {
        if (e.message?.includes("Requested entity was not found")) {
            showNotify("Sua chave API precisa ser de um projeto com faturamento ativo (ai.google.dev/gemini-api/docs/billing).", "error");
            if (typeof window !== 'undefined' && (window as any).aistudio?.openSelectKey) {
              await (window as any).aistudio.openSelectKey();
            }
        } else {
            showNotify("Erro ao gerar vídeo. Certifique-se de que sua conta possui acesso ao modelo Veo.", "error");
        }
    } finally {
        clearInterval(interval);
        setIsVideoLoading(false);
    }
  };

  const startSandbox = () => {
    setIsSandboxOpen(true);
    setSandboxMessages([
      { role: 'model', text: `Olá! Sou o seu robô de vendas configurado para o ${selectedProperty.title}. Simule uma conversa comigo!` }
    ]);
  };

  const handleSendSandbox = async () => {
    if (!sandboxInput.trim() || isSandboxTyping) return;
    const userMsg = sandboxInput;
    setSandboxInput('');
    setSandboxMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsSandboxTyping(true);

    try {
      const chat = createChatSession([
        { role: 'user', parts: [{ text: `Aja conforme o fluxo de vendas do imóvel ${selectedProperty.title}.` }] },
        ...sandboxMessages.map(m => ({ role: m.role, parts: [{ text: m.text }] }))
      ]);
      const result = await chat.sendMessage({ message: userMsg });
      setSandboxMessages(prev => [...prev, { role: 'model', text: result.text || 'Entendido!' }]);
    } catch (e) {
      setSandboxMessages(prev => [...prev, { role: 'model', text: 'Tive um problema na conexão IA.' }]);
    } finally {
      setIsSandboxTyping(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto pb-20">
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] -mr-32 -mt-32 animate-pulse"></div>
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg">
                    <Rocket className="text-white" />
                </div>
                <h1 className="text-4xl font-black tracking-tight">Sales <span className="text-cyan-400">Velocity Engine</span></h1>
            </div>
            <p className="text-slate-400 text-lg max-w-2xl">
                Crie tours cinematográficos, automações de atendimento e scripts virais em segundos.
            </p>
        </div>
      </div>

      <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 w-fit mx-auto overflow-x-auto">
          {[
            { id: 'automation', label: 'Flow Designer', icon: Network },
            { id: 'cineprop', label: 'CineProp (Video IA)', icon: Video },
            { id: 'arcads', label: 'Arcads (Atores IA)', icon: UserIcon },
            { id: 'reactivation', label: 'Reativação', icon: Ghost },
            { id: 'social', label: 'Marketing Kit', icon: Share2 },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveMode(tab.id as any)}
              className={`px-6 py-3 rounded-xl text-sm font-black flex items-center gap-2 transition-all whitespace-nowrap ${activeMode === tab.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
      </div>

      {activeMode === 'cineprop' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                  <div className="flex items-center gap-3">
                      <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl">
                          <Film size={24} />
                      </div>
                      <div>
                          <h2 className="text-2xl font-black text-slate-800 tracking-tight">CineProp IA</h2>
                          <p className="text-slate-500 text-sm">Gere Tours Virtuais Cinematográficos com o modelo VEO.</p>
                      </div>
                  </div>

                  <div className="space-y-4">
                      <div>
                          <label className="text-xs font-black text-slate-400 uppercase mb-2 block tracking-widest">Imóvel Alvo</label>
                          <select 
                            value={selectedProperty.id}
                            onChange={(e) => setSelectedProperty(properties.find(p => p.id === e.target.value)!)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-purple-500"
                          >
                             {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                          </select>
                      </div>

                      <div>
                          <label className="text-xs font-black text-slate-400 uppercase mb-2 block tracking-widest">Instruções de Câmera</label>
                          <textarea 
                             className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm h-32 resize-none outline-none focus:border-purple-500 font-medium"
                             placeholder="Ex: Comece mostrando o living e voe suavemente para a varanda gourmet..."
                             value={videoPrompt}
                             onChange={(e) => setVideoPrompt(e.target.value)}
                          />
                      </div>

                      <button 
                        onClick={handleGenerateVideo}
                        disabled={isVideoLoading}
                        className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                      >
                         {isVideoLoading ? <Loader2 className="animate-spin" /> : <Sparkles className="text-amber-400" />}
                         {isVideoLoading ? 'Processando Cinema IA...' : 'Gerar Tour Cinematográfico'}
                      </button>

                      <p className="text-[10px] text-slate-400 font-bold flex items-start gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <Info size={14} className="flex-shrink-0" /> 
                        A geração de vídeo profissional leva de 2 a 5 minutos. Requer conta Google com faturamento ativo.
                      </p>
                  </div>
              </div>

              <div className="flex flex-col items-center justify-center bg-slate-900 rounded-[2.5rem] relative overflow-hidden min-h-[500px] border-4 border-slate-800">
                  {isVideoLoading ? (
                      <div className="flex flex-col items-center text-center space-y-6 z-10 p-12">
                          <div className="relative">
                              <div className="w-24 h-24 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                              <div className="absolute inset-0 flex items-center justify-center">
                                  <Video size={32} className="text-purple-400 animate-pulse" />
                              </div>
                          </div>
                          <div className="space-y-2">
                              <p className="text-white font-black text-lg tracking-widest uppercase animate-pulse">{loadingMessage}</p>
                              <p className="text-slate-500 text-xs font-medium italic">Esta operação consome créditos de vídeo da Google Cloud.</p>
                          </div>
                      </div>
                  ) : videoUrl ? (
                      <div className="w-full h-full flex flex-col animate-fade-in relative">
                          <video src={videoUrl} controls className="w-full h-full object-cover" autoPlay />
                          <div className="p-6 bg-black/60 backdrop-blur-md flex justify-between items-center absolute bottom-0 left-0 right-0 border-t border-white/10">
                              <div className="text-white">
                                  <p className="font-black text-sm uppercase tracking-wider">{selectedProperty.title}</p>
                                  <p className="text-[10px] text-slate-400 font-black">CINEPROP ENGINE • 1080P</p>
                              </div>
                              <a href={videoUrl} download className="bg-white text-black px-6 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-2 hover:bg-slate-200 transition-all shadow-lg">
                                 <Download size={16} /> Baixar Vídeo
                              </a>
                          </div>
                      </div>
                  ) : (
                      <div className="flex flex-col items-center text-center space-y-4 p-12">
                          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10 shadow-inner">
                              <Film size={32} className="text-slate-500" />
                          </div>
                          <div>
                              <p className="text-white font-black text-lg">Pré-visualização do Vídeo</p>
                              <p className="text-slate-500 text-sm max-w-xs font-medium">O vídeo de alta fidelidade aparecerá aqui após o processamento.</p>
                          </div>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Mode: Flow Designer */}
      {activeMode === 'automation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
           <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2 uppercase text-xs tracking-widest"><Settings2 size={16}/> Configuração</h3>
                  <div className="space-y-4">
                     <select 
                        value={selectedProperty.id}
                        onChange={(e) => setSelectedProperty(properties.find(p => p.id === e.target.value)!)}
                        className="w-full p-4 border-2 border-slate-100 rounded-2xl text-sm font-bold focus:border-indigo-500 outline-none"
                     >
                        {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                     </select>
                     <button 
                        onClick={handleGenerateFlow}
                        disabled={isGenerating}
                        className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl"
                     >
                        {isGenerating ? <Loader2 className="animate-spin" /> : <Bot size={18}/>}
                        Projetar Fluxo com IA
                     </button>
                  </div>
              </div>

              {currentFlow.length > 0 && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 text-indigo-900 animate-fade-in">
                    <h4 className="font-black text-sm mb-2 flex items-center gap-2 uppercase tracking-wider"><Sparkles size={16} className="text-indigo-600"/> Testar Atendimento</h4>
                    <p className="text-xs text-indigo-700 mb-4 font-medium">Converse com o robô agora para validar o roteiro de vendas.</p>
                    <button onClick={startSandbox} className="w-full bg-indigo-600 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
                      <Play size={14}/> Abrir Simulador
                    </button>
                </div>
              )}
           </div>

           <div className="lg:col-span-8">
              <div className="bg-white border-2 border-slate-100 rounded-[3rem] min-h-[600px] shadow-sm overflow-hidden flex flex-col">
                 <div className="flex-1 p-10 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:24px_24px] overflow-y-auto">
                    {currentFlow.length > 0 ? (
                       <div className="flex flex-col items-center space-y-6 py-10">
                          {currentFlow.map((node, index) => (
                             <React.Fragment key={node.id}>
                                <div className={`w-full max-w-md p-6 rounded-2xl border-2 shadow-xl ${
                                   node.type === 'start' ? 'bg-emerald-50 border-emerald-400' :
                                   node.type === 'message' ? 'bg-white border-slate-200' :
                                   node.type === 'action' ? 'bg-indigo-50 border-indigo-400' : 'bg-slate-900 text-white'
                                }`}>
                                   <p className="text-sm font-bold leading-relaxed">{node.content}</p>
                                </div>
                                {index < currentFlow.length - 1 && <ArrowDown size={16} className="text-slate-300" />}
                             </React.Fragment>
                          ))}
                       </div>
                    ) : (
                       <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                          <Cpu size={40} className="text-slate-200" />
                          <h3 className="text-xl font-black text-slate-400 uppercase tracking-widest">Aguardando Projeto</h3>
                       </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Mode: Arcads AI */}
      {activeMode === 'arcads' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-purple-100 text-purple-600 rounded-2xl">
                        <UserIcon size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Arcads AI</h2>
                        <p className="text-slate-500 text-sm">Vídeos com atores de marketing gerados por IA.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-black text-slate-400 uppercase mb-2 block tracking-widest">Selecione o Ator</label>
                        <div className="grid grid-cols-3 gap-2">
                            {ARCADS_ACTORS.map(actor => (
                                <button 
                                    key={actor.id}
                                    onClick={() => setSelectedActor(actor)}
                                    className={`p-2 rounded-xl border-2 transition-all ${selectedActor.id === actor.id ? 'border-purple-600 bg-purple-50' : 'border-slate-100 hover:border-slate-200'}`}
                                >
                                    <img src={actor.thumbnailUrl} className="w-full h-16 object-cover rounded-lg mb-1" />
                                    <p className="text-[10px] font-bold text-slate-700 text-center">{actor.name}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-black text-slate-400 uppercase mb-2 block tracking-widest">Roteiro do Vídeo</label>
                        <textarea 
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm h-32 resize-none outline-none focus:border-purple-500 font-medium"
                            value={arcadsScript}
                            onChange={(e) => setArcadsScript(e.target.value)}
                            placeholder="Gere um roteiro ou digite aqui..."
                        />
                    </div>

                    <div className="flex gap-2">
                        <button 
                            onClick={handleGenerateArcadsScript}
                            disabled={isGeneratingArcads}
                            className="flex-1 bg-slate-100 text-slate-700 font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
                        >
                            {isGeneratingArcads ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                            Gerar Roteiro
                        </button>
                        <button 
                            onClick={handleGenerateArcadsVideo}
                            disabled={isGeneratingArcads || !arcadsScript}
                            className="flex-1 bg-purple-600 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-purple-700 transition-all shadow-lg disabled:opacity-50"
                        >
                            {isGeneratingArcads ? <Loader2 className="animate-spin" size={18} /> : <Video size={18} />}
                            Gerar Vídeo
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900 rounded-[2.5rem] relative overflow-hidden min-h-[500px] border-4 border-slate-800 flex items-center justify-center">
                {isGeneratingArcads ? (
                    <div className="text-center p-12">
                        <Loader2 className="animate-spin text-purple-500 mx-auto mb-4" size={48} />
                        <p className="text-white font-black uppercase tracking-widest">Processando Arcads AI...</p>
                    </div>
                ) : arcadsVideoUrl ? (
                    <div className="w-full h-full flex flex-col relative animate-fade-in">
                        <video src={arcadsVideoUrl} controls className="w-full h-full object-cover" autoPlay loop />
                        <div className="p-6 bg-black/60 backdrop-blur-md flex justify-between items-center absolute bottom-0 left-0 right-0 border-t border-white/10 z-20">
                            <div className="text-white">
                                <p className="font-black text-sm uppercase tracking-wider">Vídeo Arcads AI</p>
                                <p className="text-[10px] text-slate-400 font-black">ATOR: {selectedActor.name} • {selectedActor.style}</p>
                            </div>
                            <a href={arcadsVideoUrl} download className="bg-white text-black px-6 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-2 hover:bg-slate-200 transition-all shadow-lg">
                                <Download size={16} /> Baixar Vídeo
                            </a>
                        </div>
                    </div>
                ) : (
                    <div className="text-center p-12 opacity-40">
                        <UserIcon size={48} className="text-slate-500 mx-auto mb-4" />
                        <p className="text-white font-bold">O vídeo do ator aparecerá aqui.</p>
                    </div>
                )}
            </div>
        </div>
      )}

      {/* Mode: Reactivation */}
      {activeMode === 'reactivation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                        <Ghost size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Reativação de Leads</h2>
                        <p className="text-slate-500 text-sm">Recupere leads "fantasmas" com scripts de alto impacto.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-black text-slate-400 uppercase mb-2 block tracking-widest">Imóvel de Gancho</label>
                        <select 
                            value={selectedProperty.id}
                            onChange={(e) => setSelectedProperty(properties.find(p => p.id === e.target.value)!)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-blue-500"
                        >
                            {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                        </select>
                    </div>

                    <button 
                        onClick={handleGenerateReactivation}
                        disabled={isGeneratingExtra}
                        className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl"
                    >
                        {isGeneratingExtra ? <Loader2 className="animate-spin" /> : <Sparkles className="text-blue-400" />}
                        {isGeneratingExtra ? 'Criando Script...' : 'Gerar Script de Reativação'}
                    </button>
                </div>
            </div>

            <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-200 min-h-[400px]">
                {reactivationScript ? (
                    <div className="space-y-4 animate-fade-in">
                        <div className="flex justify-between items-center">
                            <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">Script Gerado</h4>
                            <button 
                                onClick={() => { navigator.clipboard.writeText(reactivationScript); showNotify("Script copiado com sucesso!", "success"); }}
                                className="text-blue-600 text-xs font-bold flex items-center gap-1 hover:underline"
                            >
                                <Copy size={14} /> Copiar
                            </button>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-medium shadow-sm">
                            {reactivationScript}
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                        <Ghost size={48} className="text-slate-300" />
                        <p className="text-slate-500 font-bold">Nenhum script gerado ainda.</p>
                    </div>
                )}
            </div>
        </div>
      )}

      {/* Mode: Social Marketing Kit */}
      {activeMode === 'social' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                        <Share2 size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Marketing Kit</h2>
                        <p className="text-slate-500 text-sm">Posts, legendas e CTAs para redes sociais.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-black text-slate-400 uppercase mb-2 block tracking-widest">Imóvel</label>
                        <select 
                            value={selectedProperty.id}
                            onChange={(e) => setSelectedProperty(properties.find(p => p.id === e.target.value)!)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-emerald-500"
                        >
                            {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                        </select>
                    </div>

                    <button 
                        onClick={handleGenerateSocialKit}
                        disabled={isGeneratingExtra}
                        className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl"
                    >
                        {isGeneratingExtra ? <Loader2 className="animate-spin" /> : <Sparkles className="text-emerald-400" />}
                        {isGeneratingExtra ? 'Criando Kit...' : 'Gerar Kit de Marketing'}
                    </button>
                </div>
            </div>

            <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-200 min-h-[400px]">
                {socialKit ? (
                    <div className="space-y-4 animate-fade-in">
                        <div className="flex justify-between items-center">
                            <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">Kit Gerado</h4>
                            <button 
                                onClick={() => { navigator.clipboard.writeText(socialKit); showNotify("Kit de Marketing copiado com sucesso!", "success"); }}
                                className="text-emerald-600 text-xs font-bold flex items-center gap-1 hover:underline"
                            >
                                <Copy size={14} /> Copiar
                            </button>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-medium shadow-sm">
                            {socialKit}
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                        <Share2 size={48} className="text-slate-300" />
                        <p className="text-slate-500 font-bold">Nenhum kit gerado ainda.</p>
                    </div>
                )}
            </div>
        </div>
      )}

      {/* Simulador Sandbox */}
      {isSandboxOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg h-[600px] flex flex-col overflow-hidden animate-scale-in border border-slate-100">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center border-b border-white/10">
               <div className="flex items-center gap-3">
                 <div className="p-2 bg-indigo-600 rounded-xl shadow-lg"><Bot size={18}/></div>
                 <h3 className="font-black text-sm uppercase tracking-widest">Sandbox Atendimento</h3>
               </div>
               <button onClick={() => setIsSandboxOpen(false)} className="text-slate-400 hover:text-white"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
               {sandboxMessages.map((m, i) => (
                 <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-bold shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white text-slate-800 rounded-bl-none border border-slate-100'}`}>
                     {m.text}
                   </div>
                 </div>
               ))}
               {isSandboxTyping && <div className="flex gap-1 p-2"><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-75"></div><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></div></div>}
               <div ref={chatEndRef} />
            </div>
            <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
               <input type="text" placeholder="Digite sua dúvida..." className="flex-1 p-4 bg-slate-50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={sandboxInput} onChange={e => setSandboxInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendSandbox()} />
               <button onClick={handleSendSandbox} className="bg-indigo-600 text-white p-4 rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"><Send size={20}/></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
