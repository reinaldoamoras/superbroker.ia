import React, { useState } from 'react';
import { Binoculars, AlertTriangle, Lightbulb, Search, ArrowRight, Target, ShieldAlert, Zap } from 'lucide-react';
import { analyzeCompetitor } from '../services/geminiService';
import { CompetitorAnalysis } from '../types';

interface MarketSpyProps {
  onGenerateCounterCampaign: (analysis: CompetitorAnalysis) => void;
}

export const MarketSpy: React.FC<MarketSpyProps> = ({ onGenerateCounterCampaign }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<CompetitorAnalysis | null>(null);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeCompetitor(input);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="text-center space-y-4">
        <div className="inline-block p-3 bg-red-100 rounded-full mb-2">
           <Binoculars size={32} className="text-red-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">Espião de Concorrentes IA</h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          Cole o link de um anúncio concorrente ou descreva a oferta deles. Nossa IA vai encontrar os pontos fracos e preparar o contra-ataque.
        </p>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-lg border border-slate-200 flex items-center gap-2 relative z-10">
        <Search className="text-slate-400 ml-4" />
        <input 
          type="text" 
          placeholder="Cole a URL do Airbnb/Zap/Booking ou descreva o concorrente..." 
          className="flex-1 outline-none text-slate-800 p-3"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
        />
        <button 
          onClick={handleAnalyze}
          disabled={isLoading || !input.trim()}
          className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-red-200"
        >
          {isLoading ? 'Espionando...' : 'Analisar'}
          {!isLoading && <ArrowRight size={18} />}
        </button>
      </div>

      {isLoading && (
         <div className="text-center py-12">
            <div className="animate-spin w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full mx-auto mb-4"></div>
            <p className="text-slate-500 animate-pulse">Varrendo o mercado e identificando falhas...</p>
         </div>
      )}

      {analysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          
          <div className="md:col-span-2 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-xl flex items-center justify-between">
             <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Alvo Analisado</p>
                <h3 className="text-xl font-bold">{analysis.competitorName}</h3>
             </div>
             <Target className="text-red-500 w-10 h-10" />
          </div>

          <div className="bg-red-50 rounded-2xl p-6 border border-red-100">
            <h3 className="text-red-800 font-bold text-lg mb-4 flex items-center gap-2">
              <AlertTriangle size={20} /> Pontos Fracos Detectados
            </h3>
            <ul className="space-y-3">
              {analysis.weaknesses.map((w, i) => (
                <li key={i} className="flex gap-3 text-red-900 text-sm">
                  <span className="w-5 h-5 bg-red-200 text-red-700 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">{i+1}</span>
                  {w}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
            <h3 className="text-emerald-800 font-bold text-lg mb-4 flex items-center gap-2">
              <Lightbulb size={20} /> Oportunidades para Você
            </h3>
            <ul className="space-y-3">
              {analysis.opportunities.map((op, i) => (
                <li key={i} className="flex gap-3 text-emerald-900 text-sm">
                  <span className="w-5 h-5 bg-emerald-200 text-emerald-700 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">✓</span>
                  {op}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 bg-white rounded-2xl p-8 border border-indigo-100 shadow-xl ring-4 ring-indigo-50/50">
             <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
               <div>
                 <h3 className="text-slate-800 font-bold text-lg mb-2 flex items-center gap-2">
                    <ShieldAlert className="text-indigo-600" /> Plano de Contra-Ataque IA
                 </h3>
                 <p className="text-slate-600 leading-relaxed max-w-2xl">
                    {analysis.suggestedAction}
                 </p>
               </div>
               
               <button 
                onClick={() => onGenerateCounterCampaign(analysis)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 whitespace-nowrap group"
               >
                  <Zap size={18} className="text-amber-300 group-hover:scale-110 transition-transform"/> 
                  Gerar Campanha no SuperAds
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
