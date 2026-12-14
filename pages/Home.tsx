
import React, { useState } from 'react';
import { Search, Filter, MapPin, Bed, Bath, User, Plane, Key, Home as HomeIcon, Share2, Compass, Glasses, X, Loader2, Map, Sparkles, ExternalLink, MessageSquare, Zap, Check } from 'lucide-react';
import { Property, ListingType } from '../types';
import { analyzeNeighborhood, getSmartMarketInsights } from '../services/geminiService';

interface HomeProps {
  properties: Property[];
  onBoost: (property: Property) => void;
}

export const Home: React.FC<HomeProps> = ({ properties, onBoost }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeType, setActiveType] = useState<ListingType | 'all'>('all');
  
  // Smart Insight State
  const [smartInsight, setSmartInsight] = useState<{answer: string, sources: any[], grounded?: boolean, fallbackUsed?: boolean} | null>(null);
  const [isSearchingInsights, setIsSearchingInsights] = useState(false);
  const [smartInsightError, setSmartInsightError] = useState<string | null>(null);

  // Immersive Experience State
  const [selectedImmersiveProp, setSelectedImmersiveProp] = useState<Property | null>(null);
  const [immersiveAnalysis, setImmersiveAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedViralId, setCopiedViralId] = useState<string | null>(null);

  const handleViralize = (property: Property) => {
    const text = `🔥 Oportunidade Exclusiva: ${property.title} em ${property.location}
💰 R$ ${property.price.toLocaleString('pt-BR')} • ${property.area}m² • ${property.bedrooms} dormitórios (${property.bathrooms} banheiros)
✨ Diferenciais: ${property.features.join(', ')}

📱 Fale comigo agora para agendar sua visita exclusiva antes que seja vendido!`;
    navigator.clipboard.writeText(text);
    setCopiedViralId(property.id);
    setTimeout(() => setCopiedViralId(null), 2500);
  };

  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = activeType === 'all' || p.listingType === activeType;
    return matchesSearch && matchesType;
  });

  const handleSmartSearch = async () => {
    if (searchTerm.length < 10) return;
    setIsSearchingInsights(true);
    setSmartInsight(null);
    setSmartInsightError(null);
    try {
        const result = await getSmartMarketInsights(searchTerm);
        setSmartInsight(result);
    } catch (e: any) {
        setSmartInsightError(e?.message || 'A IA está indisponível agora. Tente novamente em instantes.');
    } finally {
        setIsSearchingInsights(false);
    }
  };

  const handleOpenImmersive = async (property: Property) => {
    setSelectedImmersiveProp(property);
    setIsAnalyzing(true);
    setImmersiveAnalysis('');
    
    try {
        const analysis = await analyzeNeighborhood(property.location);
        setImmersiveAnalysis(analysis);
    } catch (e) {
        setImmersiveAnalysis("Não foi possível carregar a análise da vizinhança.");
    } finally {
        setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero / Search Section */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-400/20 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse"></div>
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">O SuperApp do Mercado Imobiliário</h1>
          <p className="text-indigo-200 mb-8 max-w-xl text-lg">
            Vendas, Aluguéis e Temporada com <span className="text-white font-bold">Busca Inteligente Conectada ao Google.</span>
          </p>
          
          <div className="bg-white p-2 rounded-2xl shadow-lg max-w-2xl flex flex-col gap-2 ring-4 ring-indigo-500/30">
             <div className="flex gap-2 px-2 pt-1 overflow-x-auto">
               <button 
                 onClick={() => setActiveType('all')}
                 className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${activeType === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}
               >
                 Todos
               </button>
               <button 
                 onClick={() => setActiveType('sale')}
                 className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${activeType === 'sale' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}
               >
                 <HomeIcon size={12}/> Comprar
               </button>
               <button 
                 onClick={() => setActiveType('rent')}
                 className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${activeType === 'rent' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}
               >
                 <Key size={12}/> Alugar
               </button>
             </div>
             <div className="flex items-center gap-2 border-t border-slate-100 pt-2 relative">
                <Search className="text-slate-400 ml-3" size={20} />
                <input 
                  type="text" 
                  placeholder="Pergunte: 'Como está o mercado no Jardins?' ou busque imóveis..." 
                  className="flex-1 outline-none text-slate-800 placeholder-slate-400 p-2 text-sm md:text-base"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSmartSearch()}
                />
                <button 
                    onClick={handleSmartSearch}
                    disabled={isSearchingInsights}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-200"
                >
                  {isSearchingInsights ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} className="text-amber-300" />}
                  <span className="hidden sm:inline">IA Insight</span>
                </button>
             </div>
          </div>
        </div>
      </div>

      {smartInsightError && (
          <div role="alert" className="bg-red-50 border border-red-200 rounded-3xl p-5 text-red-800 shadow-sm">
              <p className="font-bold">Não foi possível gerar o insight agora.</p>
              <p className="text-sm mt-1">{smartInsightError}</p>
          </div>
      )}

      {/* SMART INSIGHT VIEW */}
      {smartInsight && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 shadow-sm animate-scale-in">
              <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="text-indigo-600" />
                    <h3 className="font-bold text-indigo-900">Resposta Inteligente SuperBroker</h3>
                  </div>
                  <button onClick={() => setSmartInsight(null)} className="text-indigo-400 hover:text-indigo-600"><X size={20}/></button>
              </div>
              <div className="prose prose-sm max-w-none text-indigo-900 leading-relaxed">
                  {smartInsight.answer}
              </div>
              {smartInsight.fallbackUsed && (
                  <p className="mt-3 text-xs font-semibold text-amber-700">
                      Busca em tempo real indisponível agora; resposta gerada sem fontes atuais.
                  </p>
              )}
              {smartInsight.sources.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-indigo-200/50">
                      <p className="text-[10px] font-black uppercase text-indigo-400 mb-2">Fontes Verificadas (Google Search):</p>
                      <div className="flex flex-wrap gap-2">
                          {smartInsight.sources.map((src: any, idx: number) => (
                             <a key={idx} href={src.web?.uri || '#'} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[10px] bg-white px-2 py-1 rounded-md border border-indigo-100 text-indigo-600 hover:bg-indigo-100 transition-colors">
                                <ExternalLink size={10} /> {src.web?.title || 'Fonte'}
                             </a>
                          ))}
                      </div>
                  </div>
              )}
          </div>
      )}

      {/* Listings Grid */}
      <div>
        <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Portfólio em Destaque</h2>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">{filteredProperties.length} imóveis disponíveis</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <div key={property.id} className="bg-white rounded-3xl shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 overflow-hidden group flex flex-col h-full">
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={property.imageUrl} 
                  alt={property.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start bg-gradient-to-b from-black/60 to-transparent">
                   <div className="flex flex-wrap gap-1">
                      {property.integrations?.map(p => (
                         <div key={p} className={`text-[9px] font-black px-2.5 py-1 rounded uppercase text-white shadow-sm border border-white/20
                           ${p === 'airbnb' ? 'bg-[#ff5a5f]' : p === 'booking' ? 'bg-[#003580]' : 'bg-indigo-600'}
                         `}>
                           {p}
                         </div>
                      ))}
                   </div>
                   <button 
                     onClick={() => handleOpenImmersive(property)}
                     className="bg-white/10 backdrop-blur-md hover:bg-indigo-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase flex items-center gap-1.5 transition-all border border-white/20"
                   >
                       <Map size={14} /> Vizinhos
                   </button>
                </div>
                <div className="absolute bottom-4 right-4 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-2xl text-sm font-black text-white shadow-xl border border-white/10">
                  R$ {property.price.toLocaleString('pt-BR')} <span className="text-[10px] font-normal opacity-60 uppercase">{property.period ? `/${property.period}` : ''}</span>
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between mb-2">
                   <div>
                        <div className="flex items-center gap-2 mb-2">
                           <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg border-2 
                              ${property.listingType === 'sale' ? 'text-blue-600 border-blue-100 bg-blue-50' : 
                                property.listingType === 'rent' ? 'text-purple-600 border-purple-100 bg-purple-50' : 
                                'text-pink-600 border-pink-100 bg-pink-50'}`}>
                              {property.listingType === 'sale' ? 'VENDA' : property.listingType === 'rent' ? 'ALUGUEL' : 'TEMPORADA'}
                           </span>
                        </div>
                        <h3 className="font-black text-xl text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">{property.title}</h3>
                        <div className="flex items-center text-slate-500 text-xs mt-1 font-medium">
                            <MapPin size={14} className="mr-1 text-slate-400" />
                            {property.location}
                        </div>
                   </div>
                </div>

                <div className="flex items-center gap-4 my-5 text-slate-600">
                  <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                    <Bed size={16} className="text-indigo-500" />
                    <span className="text-xs font-bold">{property.bedrooms} Dorms</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                    <Bath size={16} className="text-indigo-500" />
                    <span className="text-xs font-bold">{property.bathrooms} Banheiros</span>
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-100 flex gap-3">
                   <button 
                    onClick={() => handleViralize(property)}
                    className={`flex-1 font-black py-3 rounded-2xl transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2 ${
                      copiedViralId === property.id
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                   >
                    {copiedViralId === property.id ? <Check size={14} /> : <Share2 size={14}/>}
                    {copiedViralId === property.id ? 'Copiado!' : 'Viralizar'}
                   </button>
                   <button 
                    onClick={() => onBoost(property)}
                    className="flex-1 bg-slate-900 hover:bg-indigo-600 text-white font-black py-3 rounded-2xl transition-all shadow-lg hover:shadow-indigo-200 text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                   >
                    <Zap size={14} className="text-amber-300" />
                    SuperAds
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* IMMERSIVE EXPERIENCE MODAL (Map 360) */}
      {selectedImmersiveProp && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <div className="bg-slate-900 rounded-[2.5rem] w-full max-w-6xl h-[85vh] flex flex-col md:flex-row overflow-hidden shadow-2xl border border-slate-700 relative animate-scale-in">
                  
                  {/* Close Button */}
                  <button 
                    onClick={() => setSelectedImmersiveProp(null)}
                    className="absolute top-6 right-6 z-50 bg-white/10 hover:bg-red-500 text-white p-2 rounded-full transition-all border border-white/20"
                  >
                      <X size={24} />
                  </button>

                  {/* LEFT: VISUAL (Map/360) */}
                  <div className="flex-1 relative bg-black h-1/2 md:h-full group">
                      <div className="absolute top-6 left-6 z-10 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-3">
                          <Compass className="text-cyan-400 animate-pulse" size={18} />
                          <span className="text-xs font-black text-white uppercase tracking-widest">Radar de Vizinhança</span>
                      </div>
                      
                      <iframe 
                        width="100%" 
                        height="100%" 
                        frameBorder="0" 
                        scrolling="no" 
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedImmersiveProp.location)}&t=k&z=17&ie=UTF8&iwloc=&output=embed`}
                        className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-1000"
                        title="Map View"
                      ></iframe>

                      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent pointer-events-none">
                          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">{selectedImmersiveProp.title}</h2>
                          <div className="flex items-center gap-2 text-cyan-400 text-sm font-bold">
                             <MapPin size={16} /> {selectedImmersiveProp.location}
                          </div>
                      </div>
                  </div>

                  {/* RIGHT: AI ANALYSIS */}
                  <div className="w-full md:w-96 bg-slate-900 border-l border-white/5 flex flex-col h-1/2 md:h-full">
                      <div className="p-8 border-b border-white/5 bg-white/5">
                          <div className="flex items-center gap-3 mb-3">
                             <div className="p-2 bg-indigo-600 rounded-xl"><Glasses className="text-white" size={20} /></div>
                             <h3 className="font-black text-white uppercase tracking-wider text-sm">Brain IA Analytics</h3>
                          </div>
                          <p className="text-slate-400 text-[10px] leading-relaxed uppercase font-bold">
                             Escaneamento multidimensional de entorno via Google Maps Grounding.
                          </p>
                      </div>

                      <div className="flex-1 p-8 overflow-y-auto custom-scrollbar bg-slate-950/30">
                          {isAnalyzing ? (
                              <div className="flex flex-col items-center justify-center h-full space-y-6">
                                  <div className="relative">
                                     <div className="w-20 h-20 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                                     <div className="absolute inset-0 flex items-center justify-center">
                                         <Sparkles size={24} className="text-indigo-400 animate-pulse" />
                                     </div>
                                  </div>
                                  <div className="text-center space-y-2">
                                    <p className="text-white font-black text-sm uppercase tracking-widest">Sincronizando...</p>
                                    <p className="text-slate-500 text-[10px] uppercase font-bold italic">Processando pontos de interesse...</p>
                                  </div>
                              </div>
                          ) : (
                              <div className="space-y-6 animate-fade-in">
                                  <div className="prose prose-invert prose-sm text-slate-300 leading-relaxed font-medium">
                                      {immersiveAnalysis}
                                  </div>
                                  
                                  <div className="grid grid-cols-1 gap-4 mt-8">
                                      <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                          <div className="flex justify-between items-center mb-3">
                                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Segurança Local</p>
                                            <span className="text-xs font-bold text-green-400">92/100</span>
                                          </div>
                                          <div className="flex gap-1.5 h-1.5">
                                             {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="flex-1 bg-green-500 rounded-full"></div>)}
                                             {[1,2].map(i => <div key={i} className="flex-1 bg-white/10 rounded-full"></div>)}
                                          </div>
                                      </div>
                                      <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                          <div className="flex justify-between items-center mb-3">
                                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Comércio & Lazer</p>
                                            <span className="text-xs font-bold text-indigo-400">Alta Densidade</span>
                                          </div>
                                          <div className="flex gap-1.5 h-1.5">
                                             {[1,2,3,4,5,6,7,8,9,10].map(i => <div key={i} className="flex-1 bg-indigo-500 rounded-full"></div>)}
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          )}
                      </div>

                      <div className="p-8 border-t border-white/5">
                          <button 
                             onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedImmersiveProp.location)}`, '_blank')}
                             className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-indigo-900/50 flex items-center justify-center gap-3"
                          >
                             <Map size={18} /> Abrir Mapa Completo
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
