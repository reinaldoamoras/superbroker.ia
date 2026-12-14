
import React, { useState, useEffect, useMemo } from 'react';
import { Property, Campaign, CompetitorAnalysis, AdCreationContext, ListingType, User, UserRole, CampaignChannel, ArcadsActor } from '../types';
import { generateAdCampaign, extractPropertyFromText, generateOwnerAuthorizationMessage } from '../services/geminiService';
import { ARCADS_ACTORS, generateArcadsScript, generateArcadsVideo } from '../services/arcadsService';
import { Sparkles, Facebook, Instagram, Video, CheckCircle, Smartphone, ArrowRight, Loader2, Mic2, ShieldAlert, Zap, Target, Copy, Lock, Unlock, Download, Calendar, TrendingUp, DollarSign, Users, MousePointer, Building2, Wallet, Info, Mail, MessageCircle, FileSpreadsheet, UploadCloud, BarChart2, MoreHorizontal, Play, Pause, List, LayoutTemplate, Link as LinkIcon, Globe, ShieldCheck, X, Camera, Sofa, Paintbrush, User as UserIcon } from 'lucide-react';

interface AdCreatorProps {
  properties: Property[];
  creationContext?: AdCreationContext;
  onCampaignCreated: (campaign: Campaign) => void;
  onCancel: () => void;
  user: User;
}

export const AdCreator: React.FC<AdCreatorProps> = ({ properties, creationContext, onCampaignCreated, onCancel, user }) => {
  // Navigation State
  const [activeView, setActiveView] = useState<'creator' | 'manager'>('creator');
  
  // Creator State
  const [step, setStep] = useState(creationContext?.preSelectedProperty ? 2 : 1);
  const [creationMode, setCreationMode] = useState<'select' | 'import' | null>(creationContext?.preSelectedProperty ? 'select' : null);
  const [selectedProperty, setSelectedProperty] = useState<Property | undefined>(creationContext?.preSelectedProperty);
  
  // Import State
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'extracting'>('idle');
  
  // Authorization State (NEW)
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [isGeneratingAuth, setIsGeneratingAuth] = useState(false);

  // Virtual Staging State (NEW FEATURE)
  const [isStaging, setIsStaging] = useState(false);

  // Config State
  const [channel, setChannel] = useState<CampaignChannel | 'Arcads'>('Meta');
  const [targetAudience, setTargetAudience] = useState('Famílias classe média alta buscando conforto');
  const [tone, setTone] = useState('Persuasivo e Profissional');
  
  // Arcads State
  const [selectedActor, setSelectedActor] = useState<ArcadsActor>(ARCADS_ACTORS[0]);
  const [arcadsScript, setArcadsScript] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [arcadsVideoUrl, setArcadsVideoUrl] = useState<string | null>(null);
  
  // Lead List State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [audienceSize, setAudienceSize] = useState(0);
  const [isUploadingList, setIsUploadingList] = useState(false);

  // Financial State
  const [dailyBudget, setDailyBudget] = useState(50);
  const [duration, setDuration] = useState(7);
  const [paymentSource, setPaymentSource] = useState<'broker_wallet' | 'agency_wallet'>('broker_wallet');

  // AI State
  const [isLoading, setIsLoading] = useState(false);
  const [generatedAd, setGeneratedAd] = useState<{ title: string; copy: string; strategy: string; visualCues: string[] } | null>(null);
  const [notify, setNotify] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const triggerNotify = (text: string, type: 'success' | 'error' = 'success') => {
    setNotify({ text, type });
    setTimeout(() => setNotify(null), 4000);
  };

  // Manager State (Mock Data)
  const [managedCampaigns, setManagedCampaigns] = useState<Campaign[]>([
     {
        id: 'camp-101', propertyId: 'p1', platform: 'Meta', status: 'active',
        budget: 500, spent: 250, impressions: 12000, clicks: 350, leads: 12,
        audienceSize: 0, paymentSource: 'broker_wallet', ownerId: 'u1'
     },
     {
        id: 'camp-102', propertyId: 'p2', platform: 'Email', status: 'completed',
        budget: 150, spent: 150, impressions: 5000, clicks: 450, leads: 25,
        audienceSize: 5000, openRate: 22.5, paymentSource: 'broker_wallet', ownerId: 'u1'
     },
     {
        id: 'camp-103', propertyId: 'p1', platform: 'WhatsApp', status: 'scheduled',
        budget: 200, spent: 0, impressions: 0, clicks: 0, leads: 0,
        audienceSize: 1200, scheduledDate: '2023-11-01', paymentSource: 'broker_wallet', ownerId: 'u1'
     }
  ]);

  const PLATFORM_FEE_PERCENTAGE = 0.05;

  useEffect(() => {
    if (creationContext?.competitorAnalysis) {
      setTone('Urgente e Oportunidade');
      setTargetAudience(`Pessoas insatisfeitas com: ${creationContext.competitorAnalysis.weaknesses[0]}`);
      setCreationMode('select'); 
    }
  }, [creationContext]);

  // Handle File Upload Simulation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          setIsUploadingList(true);
          // Simulate parsing
          setTimeout(() => {
              setUploadedFile(file);
              setAudienceSize(Math.floor(Math.random() * 5000) + 120); // Mock count
              setIsUploadingList(false);
          }, 1500);
      }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, propertyId: string) => {
      if (e.target.files && e.target.files[0] && selectedProperty) {
          const file = e.target.files[0];
          const newUrl = URL.createObjectURL(file);
          setSelectedProperty({ ...selectedProperty, imageUrl: newUrl });
      }
  };

  // Virtual Staging Simulation
  const handleVirtualStaging = (e: React.MouseEvent) => {
      e.stopPropagation();
      if(!selectedProperty) return;
      
      setIsStaging(true);
      // Simulate API call to image generation model
      setTimeout(() => {
          // Switch to a "staged" image URL (Mock)
          setSelectedProperty({
              ...selectedProperty,
              imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80' // Modern living room
          });
          setIsStaging(false);
          triggerNotify("Virtual Staging concluído! Imóvel mobiliado digitalmente com sucesso.", "success");
      }, 3000);
  };

  const projections = useMemo(() => {
    let costPerUnit = 0;
    let totalCost = 0;
    let estimatedReach = 0;

    if (channel === 'Email') {
        costPerUnit = 0.05; // R$ 0.05 per email
        estimatedReach = audienceSize > 0 ? audienceSize : 1000;
        totalCost = estimatedReach * costPerUnit;
    } else if (channel === 'WhatsApp') {
        costPerUnit = 0.40; // R$ 0.40 per message
        estimatedReach = audienceSize > 0 ? audienceSize : 500;
        totalCost = estimatedReach * costPerUnit;
    } else {
        // Media Buy (Meta/Google/TikTok)
        const mediaBudget = dailyBudget * duration;
        totalCost = mediaBudget;
        estimatedReach = (mediaBudget / 10) * 1000; // Rough estimate
    }

    const serviceFee = totalCost * PLATFORM_FEE_PERCENTAGE;
    const grandTotal = totalCost + serviceFee;

    return {
        estimatedReach,
        totalCost: grandTotal,
        serviceFee,
        costPerUnit
    };
  }, [dailyBudget, duration, channel, audienceSize]);

  // Handle Importing Property from Text/Link
  const handleImport = async () => {
    if (!importText.trim()) return;
    setImportStatus('extracting');
    
    try {
      // 1. Call AI to extract data
      const extractedData = await extractPropertyFromText(importText);
      
      // 2. Create a temporary property object
      const newProperty: Property = {
        id: `imported-${Date.now()}`,
        title: extractedData.title || 'Imóvel Importado (Sem Título)',
        description: extractedData.description || importText,
        price: extractedData.price || 0,
        location: extractedData.location || 'Localização não identificada',
        type: extractedData.type || 'Casa',
        listingType: extractedData.listingType || 'sale',
        bedrooms: extractedData.bedrooms || 1,
        bathrooms: extractedData.bathrooms || 1,
        area: extractedData.area || 0,
        imageUrl: 'https://images.unsplash.com/photo-1600596542815-e32c21219f3c?auto=format&fit=crop&w=800&q=80', // Fallback image
        features: extractedData.features || [],
        isDraft: true
      };

      // 3. Set as selected and move to next step
      setSelectedProperty(newProperty);
      setStep(2);
      
    } catch (error) {
      console.error(error);
      triggerNotify('Não foi possível identificar os dados do imóvel. Tente colar a descrição completa.', 'error');
    } finally {
      setImportStatus('idle');
    }
  };

  const handleRequestAuthorization = async () => {
      if (!selectedProperty) return;
      setIsGeneratingAuth(true);
      setShowAuthModal(true);
      try {
          const msg = await generateOwnerAuthorizationMessage(selectedProperty.title, user.name);
          setAuthMessage(msg);
      } catch(e) {
          setAuthMessage("Olá, gostaria de conversar sobre a divulgação do seu imóvel.");
      } finally {
          setIsGeneratingAuth(false);
      }
  };

  const handleGenerate = async () => {
    if (!selectedProperty) return;
    setIsLoading(true);
    try {
      if (channel === 'Arcads') {
        const videoResponse = await generateArcadsVideo({
          actorId: selectedActor.id,
          script: arcadsScript,
          emotion: 'happy'
        });
        setArcadsVideoUrl(videoResponse.videoUrl || null);
        setGeneratedAd({
          title: `Vídeo com ${selectedActor.name}`,
          copy: arcadsScript,
          strategy: 'Arcads AI Video Ad',
          visualCues: [`Ator: ${selectedActor.name}`, `Estilo: ${selectedActor.style}`]
        });
        setStep(3);
      } else {
        const platformForAI = (channel === 'Email' || channel === 'WhatsApp') ? 'Google' : channel; // Use generic text model for direct msg
        const result = await generateAdCampaign(
          selectedProperty, 
          platformForAI as any, 
          targetAudience, 
          tone, 
          creationContext?.competitorAnalysis
        );
        setGeneratedAd(result);
        setStep(3);
      }
    } catch (e) {
      triggerNotify("Erro ao gerar anúncio. Verifique os dados selecionados.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!selectedProperty) return;
    setIsGeneratingScript(true);
    try {
      const script = await generateArcadsScript(selectedProperty, tone);
      setArcadsScript(script);
      triggerNotify("Roteiro do ator Arcads gerado com sucesso!", "success");
    } catch (e) {
      triggerNotify("Erro ao gerar roteiro.", "error");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handlePublish = () => {
    if (!selectedProperty) return;
    
    // Validate budget against user credits (Simple check)
    if (projections.totalCost > user.credits) {
        triggerNotify("Saldo insuficiente para esta campanha. Por favor, adicione fundos no menu Financeiro.", "error");
        return;
    }
    
    const newCampaign: Campaign = {
      id: Math.random().toString(36).substr(2, 9),
      propertyId: selectedProperty.id,
      platform: channel,
      status: (channel === 'Email' || channel === 'WhatsApp') ? 'sending' : 'active',
      budget: projections.totalCost,
      spent: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      adCopy: generatedAd?.copy,
      strategyContext: creationContext?.competitorAnalysis ? 'Counter-Attack' : 'Standard',
      paymentSource,
      ownerId: user.id,
      audienceSize: (channel === 'Email' || channel === 'WhatsApp') ? audienceSize : 0
    };
    
    setManagedCampaigns([newCampaign, ...managedCampaigns]);
    onCampaignCreated(newCampaign); // Notify parent (dashboard)
    setActiveView('manager'); // Switch to manager view
    setStep(1); // Reset creator
  };

  // --- SUB-COMPONENTS ---

  const renderManager = () => (
      <div className="animate-fade-in space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-indigo-900 rounded-2xl p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-white/10 rounded-lg"><Mail size={24} className="text-cyan-400"/></div>
                      <span className="text-xs font-bold bg-green-500/20 text-green-300 px-2 py-1 rounded">Em alta</span>
                  </div>
                  <p className="text-indigo-200 text-sm">Taxa Média de Abertura</p>
                  <h3 className="text-3xl font-bold">24.8%</h3>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-indigo-50 rounded-lg"><Users size={24} className="text-indigo-600"/></div>
                      <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">Total</span>
                  </div>
                  <p className="text-slate-500 text-sm">Leads Impactados (30d)</p>
                  <h3 className="text-3xl font-bold text-slate-800">14,205</h3>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-amber-50 rounded-lg"><MousePointer size={24} className="text-amber-600"/></div>
                  </div>
                  <p className="text-slate-500 text-sm">Custo por Lead (CPL)</p>
                  <h3 className="text-3xl font-bold text-slate-800">R$ 4,50</h3>
              </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-lg text-slate-800">Histórico de Campanhas</h3>
                  <button onClick={() => setActiveView('creator')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors">
                      + Nova Campanha
                  </button>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                          <tr>
                              <th className="px-6 py-4">Status</th>
                              <th className="px-6 py-4">Canal</th>
                              <th className="px-6 py-4">Público</th>
                              <th className="px-6 py-4">Entrega</th>
                              <th className="px-6 py-4 text-right">Investimento</th>
                              <th className="px-6 py-4"></th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                          {managedCampaigns.map(camp => (
                              <tr key={camp.id} className="hover:bg-slate-50 transition-colors">
                                  <td className="px-6 py-4">
                                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                          camp.status === 'active' ? 'bg-green-100 text-green-700' :
                                          camp.status === 'sending' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                                          camp.status === 'scheduled' ? 'bg-amber-100 text-amber-700' :
                                          'bg-slate-100 text-slate-500'
                                      }`}>
                                          {camp.status === 'sending' ? 'Enviando...' : camp.status}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4 flex items-center gap-2 font-medium text-slate-700">
                                      {camp.platform === 'Email' ? <Mail size={16} className="text-slate-400"/> :
                                       camp.platform === 'WhatsApp' ? <MessageCircle size={16} className="text-green-500"/> :
                                       camp.platform === 'Meta' ? <Instagram size={16} className="text-pink-600"/> :
                                       <Video size={16} className="text-black"/>}
                                      {camp.platform}
                                  </td>
                                  <td className="px-6 py-4 text-slate-500">
                                      {camp.audienceSize ? `${camp.audienceSize} contatos` : 'Algoritmo (Ads)'}
                                  </td>
                                  <td className="px-6 py-4">
                                      <div className="flex flex-col">
                                          <span className="font-bold text-slate-700">{camp.impressions.toLocaleString()}</span>
                                          {camp.openRate && <span className="text-xs text-green-600">{camp.openRate}% abertura</span>}
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 text-right font-medium text-slate-700">
                                      R$ {camp.budget.toLocaleString('pt-BR')}
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                      <button className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-indigo-600 transition-colors">
                                          <BarChart2 size={16} />
                                      </button>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  );

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-8rem)] flex flex-col relative">
      {notify && (
        <div className={`mb-4 p-4 rounded-xl border flex items-center justify-between shadow-lg animate-fade-in ${notify.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold text-sm">{notify.text}</span>
          </div>
          <button onClick={() => setNotify(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1">✕</button>
        </div>
      )}
      {/* Top Navigation Switch */}
      <div className="flex items-center justify-between mb-6">
         <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
             <button 
                onClick={() => setActiveView('creator')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeView === 'creator' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
             >
                 <Zap size={16} /> Estúdio Criativo (IA)
             </button>
             <button 
                onClick={() => setActiveView('manager')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeView === 'manager' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
             >
                 <List size={16} /> Gestão & Performance
             </button>
         </div>

         {activeView === 'creator' && (
            <div className="flex items-center gap-2">
                {[1, 2, 3].map(s => (
                    <div key={s} className={`w-3 h-3 rounded-full transition-all ${step >= s ? 'bg-indigo-600 scale-110' : 'bg-slate-200'}`} />
                ))}
            </div>
         )}
      </div>

      {/* Main Content Area */}
      {activeView === 'manager' ? renderManager() : (
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 flex-1 flex flex-col md:flex-row">
            
            {/* LEFT PANEL (Config) */}
            <div className={`flex-1 p-8 overflow-y-auto ${step === 3 ? 'md:max-w-md border-r border-slate-100' : ''}`}>
                
                {/* STEP 1: Select Property */}
                {step === 1 && (
                    <div className="animate-fade-in space-y-6">
                        <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                            <button 
                                onClick={() => { setCreationMode('select'); setImportStatus('idle'); }}
                                className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${creationMode === 'select' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                            >
                                <Smartphone size={16} /> Meus Imóveis
                            </button>
                            <button 
                                onClick={() => setCreationMode('import')}
                                className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${creationMode === 'import' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                            >
                                <Copy size={16} /> Clonar Link
                            </button>
                        </div>

                        {creationMode === 'select' ? (
                            <>
                                <h3 className="text-lg font-bold text-slate-700">Escolha o produto</h3>
                                <div className="grid grid-cols-1 gap-4">
                                    {properties.map(prop => (
                                    <div 
                                        key={prop.id}
                                        onClick={() => setSelectedProperty(prop)}
                                        className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex flex-col gap-3 hover:shadow-md ${
                                        selectedProperty?.id === prop.id 
                                            ? 'border-indigo-500 bg-indigo-50/50' 
                                            : 'border-slate-100 hover:border-indigo-200'
                                        }`}
                                    >
                                        <div className="flex gap-4 relative">
                                          <img src={prop.imageUrl} className="w-20 h-20 object-cover rounded-lg shadow-sm" alt="" />
                                          
                                          {/* OVERLAY ACTIONS FOR SELECTED PROP */}
                                          {selectedProperty?.id === prop.id && (
                                              <div className="absolute top-0 left-0 w-20 h-20 bg-black/60 rounded-lg flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity gap-2">
                                                  {/* VIRTUAL STAGING BUTTON */}
                                                  <button 
                                                    onClick={(e) => handleVirtualStaging(e)}
                                                    className="text-white hover:text-purple-300 flex flex-col items-center group"
                                                    title="Virtual Staging AI"
                                                  >
                                                      {isStaging ? <Loader2 className="animate-spin" size={16} /> : <Sofa size={16} />}
                                                      <span className="text-[7px] font-bold uppercase mt-1">Decorar</span>
                                                  </button>
                                                  
                                                  <label className="cursor-pointer text-white hover:text-cyan-300 flex flex-col items-center">
                                                      <Camera size={16} />
                                                      <span className="text-[7px] font-bold uppercase mt-1">Trocar</span>
                                                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, prop.id)} />
                                                  </label>
                                              </div>
                                          )}

                                          <div>
                                              <h4 className="font-bold text-slate-800 text-sm">{prop.title}</h4>
                                              <div className="flex gap-2 mt-2">
                                                  <span className="text-[10px] font-bold bg-white px-2 py-1 rounded border border-slate-200">
                                                  {prop.listingType.toUpperCase()}
                                                  </span>
                                                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                                                  R$ {prop.price.toLocaleString('pt-BR')}
                                                  </span>
                                              </div>
                                          </div>
                                        </div>
                                        
                                        {/* Authorization Button - Only shows if selected */}
                                        {selectedProperty?.id === prop.id && (
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); handleRequestAuthorization(); }}
                                              className="w-full text-xs font-bold text-slate-500 bg-white border border-slate-200 rounded-lg py-2 flex items-center justify-center gap-2 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                                            >
                                               <ShieldCheck size={14} /> Pedir Autorização ao Proprietário
                                            </button>
                                        )}
                                    </div>
                                    ))}
                                </div>
                                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                                    <div className={`text-xs font-bold px-3 py-1 rounded-full animate-pulse ${selectedProperty ? 'bg-purple-100 text-purple-700' : 'text-slate-400'}`}>
                                        {selectedProperty ? '✨ Pronto para criar anúncios com Arcads AI' : '💡 Selecione um imóvel para liberar o Arcads AI'}
                                    </div>
                                    <button 
                                        disabled={!selectedProperty}
                                        onClick={() => setStep(2)}
                                        className="bg-indigo-600 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 w-full sm:w-auto justify-center"
                                    >
                                        Continuar <ArrowRight size={18} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            // IMPORT MODE (Active Logic)
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                                <div className="text-center mb-6">
                                    <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-3">
                                       <LinkIcon className="text-indigo-600" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800">Clonar Imóvel Externo</h3>
                                    <p className="text-sm text-slate-500">Cole o link do portal (QuintoAndar, Zap, VivaReal) ou a descrição completa do imóvel. A IA extrairá os dados.</p>
                                </div>

                                <textarea 
                                    className="w-full h-32 p-3 border border-slate-200 rounded-xl mb-4 text-sm outline-none focus:border-indigo-500 transition-all"
                                    placeholder="Ex: https://www.quintoandar.com.br/imovel/..."
                                    value={importText}
                                    onChange={(e) => setImportText(e.target.value)}
                                ></textarea>

                                <button 
                                    onClick={handleImport}
                                    disabled={!importText.trim() || importStatus === 'extracting'}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-3 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                                >
                                    {importStatus === 'extracting' ? (
                                        <> <Loader2 className="animate-spin" /> Analisando URL/Texto... </>
                                    ) : (
                                        <> <Globe size={18} /> Detectar & Clonar </>
                                    )}
                                </button>
                                
                                <button onClick={() => setCreationMode('select')} className="w-full mt-3 text-slate-500 font-medium text-sm hover:text-indigo-600 transition-colors">Voltar para meus imóveis</button>
                            </div>
                        )}
                    </div>
                )}

                {/* STEP 2: Channel & AI Config */}
                {step === 2 && selectedProperty && (
                    <div className="animate-fade-in space-y-6">
                        <h3 className="text-lg font-bold text-slate-700">Estratégia & Canal</h3>
                        
                        {/* Show Imported Warning if draft */}
                        {selectedProperty.isDraft && (
                           <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg flex items-start gap-2 mb-4">
                              <Info className="text-amber-600 flex-shrink-0 mt-0.5" size={16} />
                              <div>
                                 <p className="text-xs font-bold text-amber-800">Imóvel Importado via IA</p>
                                 <p className="text-xs text-amber-700">Dados extraídos: {selectedProperty.title}. Verifique se tudo está correto no criativo.</p>
                              </div>
                           </div>
                        )}
                        
                        <div>
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3 block">1. Canal de Distribuição</label>
                            
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-600 mb-2">Tráfego Pago (Redes Sociais)</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <button 
                                            onClick={() => setChannel('Meta')}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium text-sm transition-all ${channel === 'Meta' ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500' : 'border-slate-200 text-slate-500 bg-white'}`}
                                        >
                                            <Instagram size={18} /> Social Ads
                                        </button>
                                        <button 
                                            onClick={() => setChannel('Google')}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium text-sm transition-all ${channel === 'Google' ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500' : 'border-slate-200 text-slate-500 bg-white'}`}
                                        >
                                            <LayoutTemplate size={18} /> Google Ads
                                        </button>
                                        <button 
                                            onClick={() => { setChannel('Arcads'); if(!arcadsScript) handleGenerateScript(); }}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium text-sm transition-all ${channel === 'Arcads' ? 'border-purple-500 bg-purple-50 text-purple-700 ring-1 ring-purple-500' : 'border-slate-200 text-slate-500 bg-white'}`}
                                        >
                                            <Video size={18} /> Arcads AI
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs font-bold text-slate-600 mb-2">Listas Próprias (Envio em Massa)</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            onClick={() => setChannel('WhatsApp')}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium text-sm transition-all ${channel === 'WhatsApp' ? 'border-green-500 bg-green-50 text-green-700 ring-1 ring-green-500' : 'border-slate-200 text-slate-500 bg-white'}`}
                                        >
                                            <MessageCircle size={18} /> WhatsApp
                                        </button>
                                        <button 
                                            onClick={() => setChannel('Email')}
                                            className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-medium text-sm transition-all ${channel === 'Email' ? 'border-amber-500 bg-amber-50 text-amber-700 ring-1 ring-amber-500' : 'border-slate-200 text-slate-500 bg-white'}`}
                                        >
                                            <Mail size={18} /> E-mail Mkt
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* LIST UPLOAD SECTION - MOVED HERE FOR BETTER UX */}
                        {(channel === 'Email' || channel === 'WhatsApp') && (
                            <div className="bg-slate-50 border-2 border-dashed border-indigo-200 rounded-xl p-5 animate-fade-in">
                                <h4 className="flex items-center gap-2 font-bold text-indigo-700 mb-1 text-sm">
                                    <FileSpreadsheet size={16} /> Importar Lista de Leads
                                </h4>
                                <p className="text-xs text-slate-500 mb-4">Para envio em massa via {channel}, faça upload do seu CSV ou Excel.</p>
                                
                                {!uploadedFile ? (
                                    <div className="bg-white rounded-lg p-4 text-center border border-slate-200 hover:border-indigo-300 transition-colors relative cursor-pointer group">
                                        <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" accept=".csv, .xlsx" />
                                        {isUploadingList ? (
                                            <div className="flex flex-col items-center gap-2 py-2">
                                                <Loader2 className="animate-spin text-indigo-600" />
                                                <span className="text-xs text-slate-500">Processando planilha...</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 py-2 group-hover:scale-105 transition-transform">
                                                <UploadCloud size={24} className="text-indigo-400" />
                                                <span className="text-xs font-bold text-slate-600">Clique para enviar arquivo</span>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-green-200 shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold text-xs">XLS</div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-700">{uploadedFile.name}</p>
                                                <p className="text-[10px] text-slate-500">{audienceSize} contatos válidos</p>
                                            </div>
                                        </div>
                                        <button onClick={() => { setUploadedFile(null); setAudienceSize(0); }} className="text-slate-400 hover:text-red-500 p-1"><X size={14}/></button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ARCADS CONFIG SECTION */}
                        {channel === 'Arcads' && (
                            <div className="space-y-6 animate-fade-in">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3 block">3. Escolha seu Ator IA</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {ARCADS_ACTORS.map(actor => (
                                            <div 
                                                key={actor.id}
                                                onClick={() => setSelectedActor(actor)}
                                                className={`cursor-pointer rounded-xl border-2 overflow-hidden transition-all ${selectedActor.id === actor.id ? 'border-purple-500 ring-2 ring-purple-200' : 'border-slate-100 opacity-60 hover:opacity-100'}`}
                                            >
                                                <img src={actor.thumbnailUrl} className="w-full h-24 object-cover" alt={actor.name} />
                                                <div className="p-2 bg-white">
                                                    <p className="text-[10px] font-bold text-slate-800 text-center">{actor.name}</p>
                                                    <p className="text-[8px] text-slate-500 text-center truncate">{actor.style}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">4. Roteiro do Vídeo</label>
                                        <button 
                                            onClick={handleGenerateScript}
                                            disabled={isGeneratingScript}
                                            className="text-[10px] font-bold text-purple-600 flex items-center gap-1 hover:underline"
                                        >
                                            {isGeneratingScript ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                                            Regerar com IA
                                        </button>
                                    </div>
                                    <textarea 
                                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 outline-none h-32 resize-none focus:border-purple-500 bg-purple-50/30"
                                        value={arcadsScript}
                                        onChange={(e) => setArcadsScript(e.target.value)}
                                        placeholder="O que o ator deve falar no vídeo..."
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1 italic">* O Arcads criará o vídeo sincronizando a fala do ator com este texto.</p>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">{channel === 'Arcads' ? '5.' : '2.'} Configuração de Conteúdo</label>
                            
                            <div className="space-y-3">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Público Alvo / Persona</label>
                                    <textarea 
                                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 outline-none h-20 resize-none focus:border-indigo-500"
                                        value={targetAudience}
                                        onChange={(e) => setTargetAudience(e.target.value)}
                                        placeholder="Ex: Investidores procurando renda passiva..."
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Tom de Voz</label>
                                    <select 
                                        value={tone}
                                        onChange={(e) => setTone(e.target.value)}
                                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 outline-none focus:border-indigo-500 bg-white"
                                    >
                                        <option value="Persuasivo e Profissional">Persuasivo e Profissional</option>
                                        <option value="Urgente e Oportunidade">Urgente (Escassez)</option>
                                        <option value="Exclusivo e Luxuoso">Exclusivo e Luxuoso</option>
                                        <option value="Amigável e Próximo">Amigável e Próximo</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                            <button onClick={() => setStep(1)} className="text-slate-500 text-sm font-medium">Voltar</button>
                            <button 
                                onClick={handleGenerate}
                                disabled={isLoading || ((channel === 'Email' || channel === 'WhatsApp') && !uploadedFile)}
                                className="bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles className="text-amber-300" />}
                                {isLoading ? 'Criando...' : 'Gerar Campanha'}
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3: Review & Publish */}
                {step === 3 && generatedAd && (
                    <div className="animate-fade-in flex flex-col space-y-6 pb-20 md:pb-0">
                        
                        {/* Content Edit */}
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-slate-400 uppercase block">Criativo Gerado</label>
                            <input type="text" defaultValue={generatedAd.title} className="w-full text-sm font-bold text-slate-800 border-b border-slate-200 pb-2 bg-transparent outline-none" />
                            <textarea defaultValue={generatedAd.copy} className="w-full text-sm text-slate-600 border border-slate-200 rounded-lg p-3 bg-slate-50 h-32 outline-none" />
                        </div>

                        {/* Audience Summary (Read Only here since moved to Step 2) */}
                        {(channel === 'Email' || channel === 'WhatsApp') && uploadedFile && (
                            <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 p-2 rounded-lg border border-green-100">
                                <CheckCircle size={14} /> 
                                <span>Lista <strong>{uploadedFile.name}</strong> carregada com {audienceSize} contatos.</span>
                            </div>
                        )}

                        {/* Financial Summary */}
                        <div className="bg-slate-900 rounded-2xl p-5 text-white">
                             {/* Only show day inputs for Ad Platforms */}
                             {!(channel === 'Email' || channel === 'WhatsApp') && (
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="text-xs text-slate-400 block mb-1">Diário (R$)</label>
                                        <input type="number" value={dailyBudget} onChange={(e) => setDailyBudget(Number(e.target.value))} className="w-full bg-slate-800 border-slate-700 rounded-lg py-1 px-2 text-sm font-bold" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-slate-400 block mb-1">Dias</label>
                                        <input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full bg-slate-800 border-slate-700 rounded-lg py-1 px-2 text-sm font-bold" />
                                    </div>
                                </div>
                             )}

                             <div className="space-y-2 border-t border-slate-700 pt-3">
                                <div className="flex justify-between text-xs">
                                    <span className="text-slate-400">Alcance Estimado</span>
                                    <span className="font-bold text-white">{projections.estimatedReach.toLocaleString()} {channel === 'Email' ? 'Envios' : 'Pessoas'}</span>
                                </div>
                                <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-700">
                                    <span className="text-slate-300">Total</span>
                                    <span className="text-cyan-400">R$ {projections.totalCost.toFixed(2)}</span>
                                </div>
                             </div>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => setStep(2)} className="flex-1 py-3 text-slate-500 font-medium hover:bg-slate-50 rounded-xl">Editar</button>
                            <button 
                                onClick={handlePublish}
                                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-green-200 transition-all flex items-center justify-center gap-2"
                            >
                                <CheckCircle size={18} /> 
                                {(channel === 'Email' || channel === 'WhatsApp') ? 'Disparar Agora' : 'Publicar'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* RIGHT PANEL: VISUAL PREVIEW */}
            <div className={`flex-1 bg-slate-50 p-8 flex items-center justify-center relative overflow-hidden ${step !== 3 ? 'hidden md:flex' : 'flex'}`}>
                {/* Background Blobs */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                
                {/* Device Mockup */}
                <div className={`relative ${channel === 'Email' ? 'w-[400px] h-[500px] bg-white rounded-lg shadow-xl border border-slate-200' : 'w-[300px] h-[600px] bg-black rounded-[3rem] shadow-2xl border-[8px] border-slate-800'} overflow-hidden transform transition-all hover:scale-[1.02]`}>
                    
                    {channel === 'Email' ? (
                        // Email Preview
                        <div className="h-full flex flex-col">
                            <div className="bg-slate-100 p-3 border-b border-slate-200 flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                <div className="ml-4 bg-white px-3 py-1 rounded text-xs text-slate-500 flex-1">Assunto: {generatedAd?.title || 'Oportunidade Exclusiva'}</div>
                            </div>
                            <div className="p-6 overflow-y-auto">
                                <h1 className="text-xl font-bold text-slate-800 mb-4">{generatedAd?.title}</h1>
                                {selectedProperty && <img src={selectedProperty.imageUrl} className="w-full h-48 object-cover rounded-lg mb-4" />}
                                <div className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{generatedAd?.copy}</div>
                                <button className="mt-6 bg-indigo-600 text-white w-full py-3 rounded-lg font-bold">Ver Imóvel</button>
                            </div>
                        </div>
                    ) : channel === 'Arcads' ? (
                        // Arcads Video Preview
                        <div className="w-full h-full bg-black relative flex items-center justify-center">
                            {arcadsVideoUrl ? (
                                <div className="w-full h-full flex flex-col relative">
                                    <video 
                                        src={arcadsVideoUrl} 
                                        className="w-full h-full object-cover" 
                                        controls 
                                        autoPlay 
                                        loop
                                    />
                                    <div className="p-4 bg-black/60 backdrop-blur-md flex justify-between items-center absolute bottom-0 left-0 right-0 border-t border-white/10 z-20">
                                        <div className="text-white">
                                            <p className="font-black text-[10px] uppercase tracking-wider">Anúncio Arcads AI</p>
                                            <p className="text-[8px] text-slate-400 font-black">ATOR: {selectedActor.name}</p>
                                        </div>
                                        <a href={arcadsVideoUrl} download className="bg-white text-black px-4 py-2 rounded-lg font-black text-[10px] uppercase flex items-center gap-1.5 hover:bg-slate-200 transition-all shadow-lg">
                                            <Download size={12} /> Baixar
                                        </a>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center p-8">
                                    <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Video className="text-purple-400" size={32} />
                                    </div>
                                    <p className="text-white font-bold">Processando Vídeo Arcads...</p>
                                    <p className="text-slate-400 text-xs mt-2">Sincronizando áudio com o ator {selectedActor.name}</p>
                                </div>
                            )}
                            <div className="absolute top-4 right-4 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg flex items-center gap-1 z-30">
                                <Sparkles size={10} /> ARCADS AI
                            </div>
                        </div>
                    ) : (
                        // Mobile/Social Preview
                        <div className="w-full h-full bg-slate-900 relative">
                             {/* Content Logic Same as before but adapted */}
                             {selectedProperty ? (
                                <>
                                   <img src={selectedProperty.imageUrl} className="w-full h-full object-cover opacity-90" />
                                   <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80"></div>
                                   {/* Overlays */}
                                   <div className="absolute bottom-8 left-4 right-4 text-white z-10">
                                      <div className="mb-3">
                                         <h2 className="font-bold text-xl leading-tight drop-shadow-lg mb-1">{step === 3 && generatedAd ? generatedAd.title : selectedProperty.title}</h2>
                                         <p className="text-xs opacity-90 line-clamp-3">{step === 3 && generatedAd ? generatedAd.copy : selectedProperty.description}</p>
                                      </div>
                                      <div className={`w-full py-3 rounded-xl font-bold text-center text-sm shadow-lg ${channel === 'WhatsApp' ? 'bg-green-500' : 'bg-blue-600'}`}>
                                         {channel === 'WhatsApp' ? 'Responder no WhatsApp' : 'Saiba Mais'}
                                      </div>
                                   </div>
                                </>
                             ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-white/50">
                                   <Smartphone size={48} />
                                </div>
                             )}
                        </div>
                    )}
                </div>
            </div>
          </div>
      )}

      {/* AUTH REQUEST MODAL */}
      {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-800">Pedir Autorização</h3>
                      <button onClick={() => setShowAuthModal(false)}><X size={20} className="text-slate-400" /></button>
                  </div>
                  <div className="p-6">
                      <p className="text-sm text-slate-500 mb-4">
                          Abaixo uma sugestão de mensagem para enviar ao proprietário solicitando permissão para trabalhar o imóvel.
                      </p>
                      
                      {isGeneratingAuth ? (
                          <div className="py-8 text-center text-indigo-600 flex flex-col items-center gap-2">
                              <Loader2 className="animate-spin" />
                              <span className="text-xs">Gerando mensagem com IA...</span>
                          </div>
                      ) : (
                          <>
                            <textarea 
                                className="w-full h-40 p-3 border border-slate-200 rounded-xl text-sm text-slate-700 bg-slate-50 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={authMessage}
                                onChange={(e) => setAuthMessage(e.target.value)}
                            ></textarea>
                            <div className="flex gap-3">
                                <button onClick={() => { navigator.clipboard.writeText(authMessage); triggerNotify("Mensagem copiada para a área de transferência!", "success"); }} className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                                    <Copy size={16} /> Copiar
                                </button>
                                <button onClick={() => { navigator.clipboard.writeText(authMessage); triggerNotify("Mensagem copiada! Cole no WhatsApp do proprietário.", "success"); }} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                                    <MessageCircle size={16} /> Copiar p/ WhatsApp
                                </button>
                            </div>
                          </>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};