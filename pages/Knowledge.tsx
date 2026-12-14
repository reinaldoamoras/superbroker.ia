import React, { useState, useEffect } from 'react';
import { User, UserRole, Article, TrainingModule } from '../types';
import { Newspaper, GraduationCap, PlayCircle, Clock, BookOpen, TrendingUp, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { generateDailyInsight } from '../services/geminiService';

interface KnowledgeProps {
  user: User;
}

// Mock Data
const MOCK_NEWS: Article[] = [
    { id: 'n1', title: 'Selic em Queda: O Momento Ideal para Financiar?', summary: 'Analistas preveem nova redução na taxa de juros, aquecendo o mercado imobiliário no próximo trimestre.', category: 'finance', imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80', date: 'Hoje', readTime: '5 min' },
    { id: 'n2', title: 'Bairros em Alta: Onde Investir em 2024', summary: 'Levantamento exclusivo mostra as regiões com maior potencial de valorização nas capitais.', category: 'market', imageUrl: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=600&q=80', date: 'Ontem', readTime: '8 min' },
    { id: 'n3', title: 'Decoração Sustentável Valoriza Imóveis em até 15%', summary: 'Como pequenas reformas ecológicas podem aumentar o valor de revenda e aluguel.', category: 'tips', imageUrl: 'https://images.unsplash.com/photo-1518544806352-0571850387b3?auto=format&fit=crop&w=600&q=80', date: '23 Out', readTime: '4 min' },
];

const MOCK_BROKER_TRAINING: TrainingModule[] = [
    { id: 't1', title: 'Mestre da Negociação Imobiliária', description: 'Aprenda gatilhos mentais e técnicas de fechamento para aumentar sua conversão.', targetRole: UserRole.BROKER, lessonsCount: 12, duration: '4h 30m', thumbnailUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80', progress: 45 },
    { id: 't2', title: 'Dominando o SuperAds IA', description: 'Como criar campanhas virais usando a inteligência artificial do SuperBroker.', targetRole: UserRole.BROKER, lessonsCount: 5, duration: '1h 15m', thumbnailUrl: 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?auto=format&fit=crop&w=600&q=80', progress: 0 },
    { id: 't3', title: 'Fotografia Imobiliária com Celular', description: 'Técnicas simples para fotos que vendem sem precisar de câmera profissional.', targetRole: UserRole.BROKER, lessonsCount: 8, duration: '2h', thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80', progress: 0 },
];

const MOCK_BUYER_TRAINING: TrainingModule[] = [
    { id: 'b1', title: 'A Jornada da Compra Inteligente', description: 'O passo a passo completo: da visita à entrega das chaves sem surpresas.', targetRole: UserRole.BUYER, lessonsCount: 6, duration: '1h 30m', thumbnailUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80', progress: 10 },
    { id: 'b2', title: 'Financiamento vs Consórcio', description: 'Entenda as diferenças matemáticas e escolha a melhor opção para o seu bolso.', targetRole: UserRole.BUYER, lessonsCount: 3, duration: '45m', thumbnailUrl: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=600&q=80', progress: 0 },
    { id: 'b3', title: 'Como Analisar a Vizinhança', description: 'Segurança, trânsito e valorização: o que olhar antes de fazer uma proposta.', targetRole: UserRole.BUYER, lessonsCount: 4, duration: '1h', thumbnailUrl: 'https://images.unsplash.com/photo-1577086281272-cc94e61d0bba?auto=format&fit=crop&w=600&q=80', progress: 0 },
];

export const Knowledge: React.FC<KnowledgeProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'news' | 'training'>('training');
  const [dailyInsight, setDailyInsight] = useState('');
  
  const isBroker = user.role !== UserRole.BUYER;
  const trainingModules = isBroker ? MOCK_BROKER_TRAINING : MOCK_BUYER_TRAINING;

  useEffect(() => {
    const fetchInsight = async () => {
      const insight = await generateDailyInsight(user.role);
      setDailyInsight(insight);
    };
    fetchInsight();
  }, [user.role]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <GraduationCap className="text-indigo-600" /> 
            {isBroker ? 'SuperBroker Academy' : 'Guia do Comprador Inteligente'}
          </h1>
          <p className="text-slate-500">
             {isBroker 
               ? 'Estratégias de elite e notícias do mercado para vender mais.' 
               : 'Tudo o que você precisa saber para realizar o sonho da casa própria.'}
          </p>
        </div>
        
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
            <button 
                onClick={() => setActiveTab('training')}
                className={`px-5 py-2.5 text-sm font-bold rounded-md transition-all flex items-center gap-2 ${activeTab === 'training' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <BookOpen size={16} /> Treinamentos
            </button>
            <button 
                onClick={() => setActiveTab('news')}
                className={`px-5 py-2.5 text-sm font-bold rounded-md transition-all flex items-center gap-2 ${activeTab === 'news' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <Newspaper size={16} /> Notícias & Blog
            </button>
        </div>
      </div>

      {/* Daily Insight - AI Powered */}
      <div className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200 rounded-2xl p-6 relative overflow-hidden">
         <div className="absolute top-0 right-0 opacity-10">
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

      {activeTab === 'training' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
             {/* Progress Card (Only for logged users really) */}
             <div className="col-span-full bg-slate-900 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center justify-between shadow-xl mb-4">
                <div className="flex items-center gap-6">
                   <div className="relative w-20 h-20">
                      <svg className="w-full h-full" viewBox="0 0 36 36">
                        <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#334155" strokeWidth="3" />
                        <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="20, 100" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center font-bold text-lg">20%</div>
                   </div>
                   <div>
                      <h2 className="text-2xl font-bold">Continue aprendendo, {user.name.split(' ')[0]}!</h2>
                      <p className="text-slate-400">Você completou 2 aulas esta semana. Mantenha o ritmo.</p>
                   </div>
                </div>
                <button className="mt-4 md:mt-0 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all">
                   Retomar Curso
                </button>
             </div>

             {trainingModules.map(module => (
                 <div key={module.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden">
                       <img src={module.thumbnailUrl} alt={module.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                       <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                          <PlayCircle size={48} className="text-white opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100" />
                       </div>
                       {module.progress > 0 && (
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-200">
                             <div className="h-full bg-emerald-500" style={{ width: `${module.progress}%` }}></div>
                          </div>
                       )}
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                       <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-2 uppercase">
                          <Clock size={12} /> {module.duration} • {module.lessonsCount} Aulas
                       </div>
                       <h3 className="font-bold text-lg text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{module.title}</h3>
                       <p className="text-sm text-slate-500 mb-4 line-clamp-2">{module.description}</p>
                       <div className="mt-auto">
                          <button className="w-full py-2 rounded-lg border border-slate-200 text-slate-600 font-bold text-sm hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all">
                             {module.progress > 0 ? 'Continuar' : 'Começar Agora'}
                          </button>
                       </div>
                    </div>
                 </div>
             ))}
          </div>
      ) : (
          <div className="animate-fade-in space-y-8">
             {/* Hero News */}
             <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 grid grid-cols-1 lg:grid-cols-2">
                <div className="relative h-64 lg:h-auto">
                   <img src={MOCK_NEWS[0].imageUrl} alt={MOCK_NEWS[0].title} className="w-full h-full object-cover" />
                   <div className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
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
                            <div className={`absolute top-3 left-3 px-2 py-1 rounded text-[10px] font-bold uppercase text-white ${news.category === 'market' ? 'bg-emerald-500' : 'bg-orange-500'}`}>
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
      )}
    </div>
  );
};