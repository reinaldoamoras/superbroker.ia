import React, { useState, useEffect } from 'react';
import { User, Article } from '../types';
import { Newspaper, Clock, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { generateDailyInsight } from '../services/geminiService';

interface NewsProps {
  user: User;
}

const MOCK_NEWS: Article[] = [
    { id: 'n1', title: 'Selic em Queda: O Momento Ideal para Financiar?', summary: 'Analistas preveem nova redução na taxa de juros, aquecendo o mercado imobiliário no próximo trimestre.', category: 'finance', imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80', date: 'Hoje', readTime: '5 min' },
    { id: 'n2', title: 'Bairros em Alta: Onde Investir em 2024', summary: 'Levantamento exclusivo mostra as regiões com maior potencial de valorização nas capitais.', category: 'market', imageUrl: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=600&q=80', date: 'Ontem', readTime: '8 min' },
    { id: 'n3', title: 'Decoração Sustentável Valoriza Imóveis em até 15%', summary: 'Como pequenas reformas ecológicas podem aumentar o valor de revenda e aluguel.', category: 'tips', imageUrl: 'https://images.unsplash.com/photo-1518544806352-0571850387b3?auto=format&fit=crop&w=600&q=80', date: '23 Out', readTime: '4 min' },
];

export const News: React.FC<NewsProps> = ({ user }) => {
  const [dailyInsight, setDailyInsight] = useState('');

  useEffect(() => {
    const fetchInsight = async () => {
      const insight = await generateDailyInsight(user.role);
      setDailyInsight(insight);
    };
    fetchInsight();
  }, [user.role]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <Newspaper className="text-indigo-600" />
            Notícias & Insights
          </h1>
          <p className="text-slate-500">
             Mantenha-se atualizado com as tendências do mercado imobiliário.
          </p>
        </div>

      {/* Daily Insight - AI Powered */}
      <div className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200 rounded-2xl p-6 relative overflow-hidden shadow-sm">
         <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
            <Sparkles size={120} />
         </div>
         <div className="relative z-10 flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="bg-white/50 p-3 rounded-full">
               <Sparkles className="text-amber-600 animate-pulse" />
            </div>
            <div>
               <h3 className="font-bold text-amber-900 text-sm uppercase tracking-wide mb-1">Insight do Dia (IA)</h3>
               <p className="text-amber-900 font-medium text-lg italic">"{dailyInsight || 'Carregando sua dose diária de sabedoria...'}"</p>
            </div>
         </div>
      </div>

      <div className="animate-fade-in space-y-8">
         {/* Hero News */}
         <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 grid grid-cols-1 lg:grid-cols-2">
            <div className="relative h-64 lg:h-auto">
               <img src={MOCK_NEWS[0].imageUrl} alt={MOCK_NEWS[0].title} className="w-full h-full object-cover" />
               <div className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                  Destaque Financeiro
               </div>
            </div>
            <div className="p-8 flex flex-col justify-center">
               <div className="flex items-center gap-2 text-slate-400 text-sm mb-3">
                  <Clock size={16} /> {MOCK_NEWS[0].readTime} de leitura • {MOCK_NEWS[0].date}
               </div>
               <h2 className="text-3xl font-bold text-slate-800 mb-4 hover:text-indigo-600 cursor-pointer transition-colors">
                  {MOCK_NEWS[0].title}
               </h2>
               <p className="text-slate-600 mb-6 leading-relaxed">
                  {MOCK_NEWS[0].summary}
               </p>
               <button className="self-start flex items-center gap-2 font-bold text-indigo-600 hover:gap-3 transition-all">
                  Ler Notícia Completa <ArrowRight size={18} />
               </button>
            </div>
         </div>

         {/* Recent News Grid */}
         <div>
            <h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center gap-2">
               <TrendingUp size={20} /> Últimas do Mercado
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {MOCK_NEWS.slice(1).map(news => (
                  <div key={news.id} className="bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-lg transition-all group cursor-pointer">
                     <div className="h-48 overflow-hidden rounded-t-xl relative">
                        <img src={news.imageUrl} alt={news.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className={`absolute top-3 left-3 px-2 py-1 rounded text-[10px] font-bold uppercase text-white shadow-sm ${news.category === 'market' ? 'bg-emerald-500' : 'bg-orange-500'}`}>
                           {news.category === 'market' ? 'Mercado' : 'Dicas'}
                        </div>
                     </div>
                     <div className="p-5">
                        <h4 className="font-bold text-slate-800 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{news.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mb-4">{news.summary}</p>
                        <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-50 pt-3">
                           <span>{news.date}</span>
                           <span className="flex items-center gap-1"><Clock size={12}/> {news.readTime}</span>
                        </div>
                     </div>
                  </div>
               ))}
               
               {/* Fallback "More" Card */}
               <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-6 text-center hover:bg-indigo-50 hover:border-indigo-200 transition-all cursor-pointer group">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                     <Newspaper className="text-indigo-400" />
                  </div>
                  <h4 className="font-bold text-slate-600 mb-1">Ver Mais Notícias</h4>
                  <p className="text-xs text-slate-400">Acesse o arquivo completo</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};