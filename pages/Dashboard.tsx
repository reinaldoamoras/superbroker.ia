
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';
import { Campaign, Property, Lead } from '../types';
import { TrendingUp, Users, MousePointer, DollarSign, Activity, AlertCircle, CheckCircle, Clock, XCircle, ShieldCheck, Trophy, Sparkles, BrainCircuit, ArrowUpRight, Phone, Zap, LucideIcon, X, Mail, MessageCircle, Calendar, MapPin, User, Compass, Glasses, Map, Flame, Thermometer, ArrowDownRight, FileText } from 'lucide-react';
import { analyzeNeighborhood } from '../services/geminiService';

interface DashboardProps {
  campaigns: Campaign[];
  properties: Property[];
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: LucideIcon;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between group hover:shadow-md transition-all">
    <div>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl font-black text-slate-800">{value}</h3>
      <p className={`text-[10px] mt-2 font-bold px-2 py-0.5 rounded-full inline-block ${subtext.startsWith('+') ? 'text-green-600 bg-green-50' : 'text-slate-500 bg-slate-50'}`}>
        {subtext}
      </p>
    </div>
    <div className={`p-3 rounded-xl ${color} text-white shadow-lg transform group-hover:scale-110 transition-transform`}>
      <Icon size={20} />
    </div>
  </div>
);

// MOCK LEADS COM SCORE
const MOCK_LEADS: Lead[] = [
    { id: 'l1', name: 'Ana Silva', email: 'ana@gmail.com', phone: '11999998888', propertyId: 'p1', status: 'new', origin: 'ads', createdAt: '2023-10-25', score: 92, temperature: 'burning', lastBehavior: 'Abriu tour virtual 3x hoje' },
    { id: 'l2', name: 'Carlos Oliveira', email: 'carlos@uol.com.br', phone: '11988887777', propertyId: 'p2', status: 'visit', origin: 'organic', createdAt: '2023-10-20', score: 65, temperature: 'warm', lastBehavior: 'Solicitou localização' },
    { id: 'l3', name: 'Beatriz Costa', email: 'bia@hotmail.com', phone: '11977776666', propertyId: 'p1', status: 'proposal', origin: 'ads', createdAt: '2023-10-22', value: 2500000, score: 88, temperature: 'hot', lastBehavior: 'Baixou minuta do contrato' },
    { id: 'l4', name: 'Marcos Reais', email: 'marcos@teste.com', phone: '11977776666', propertyId: 'p3', status: 'new', origin: 'referral', createdAt: '2023-10-28', score: 15, temperature: 'cold', lastBehavior: 'Apenas visualizou' },
];

const MOCK_ACTIVITIES = [
    { id: 1, type: 'visit', lead: 'Ana Silva', prop: 'Apto Jardins', time: 'Há 2 min', color: 'text-indigo-600 bg-indigo-50' },
    { id: 2, type: 'click', lead: 'Carlos Oliveira', prop: 'Casa Ilhabela', time: 'Há 15 min', color: 'text-blue-600 bg-blue-50' },
    { id: 3, type: 'lead', lead: 'José Mendes', prop: 'Studio Centro', time: 'Há 40 min', color: 'text-emerald-600 bg-emerald-50' },
    { id: 4, type: 'status', lead: 'Beatriz Costa', prop: 'Apto Jardins', time: 'Há 1h', color: 'text-amber-600 bg-amber-50' },
];

export const Dashboard: React.FC<DashboardProps> = ({ campaigns, properties }) => {
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [activeTab, setActiveTab] = useState<'overview' | 'crm'>('overview');
  const [reportingSale, setReportingSale] = useState<Lead | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [saleValue, setSaleValue] = useState<number>(0);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const trustScore = 75;
  const trustLevel = 'Prata';

  const totalLeads = campaigns.reduce((acc, curr) => acc + curr.leads, 0) + leads.filter(l => l.origin === 'organic').length;
  const totalSpent = campaigns.reduce((acc, curr) => acc + curr.spent, 0);

  const data = [
    { name: 'Seg', leads: 4, clicks: 24 },
    { name: 'Ter', leads: 7, clicks: 35 },
    { name: 'Qua', leads: 5, clicks: 28 },
    { name: 'Qui', leads: 12, clicks: 45 },
    { name: 'Sex', leads: 9, clicks: 39 },
    { name: 'Sab', leads: 15, clicks: 55 },
    { name: 'Dom', leads: 10, clicks: 40 },
  ];

  const handleStatusChange = (leadId: string, newStatus: Lead['status']) => {
      if (newStatus === 'sold') {
          const lead = leads.find(l => l.id === leadId);
          if (lead) {
            setReportingSale(lead);
            const prop = properties.find(p => p.id === lead.propertyId);
            setSaleValue(prop ? prop.price : 0);
          }
      } else {
          setLeads(leads.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
      }
  };

  const confirmSale = () => {
      if (!reportingSale) return;
      setLeads(leads.map(l => l.id === reportingSale.id ? { ...l, status: 'sold', value: saleValue } : l));
      setReportingSale(null);
      setToastMessage("Venda registrada com sucesso! Nível de Confiança aumentado.");
      setTimeout(() => setToastMessage(null), 3500);
  };

  const handleOpenLead = (leadId: string) => {
      const lead = leads.find(l => l.id === leadId);
      if (lead) setSelectedLead(lead);
  };

  const getTempColor = (temp?: string) => {
    switch(temp) {
        case 'burning': return 'text-red-600 bg-red-100 animate-pulse';
        case 'hot': return 'text-orange-600 bg-orange-100';
        case 'warm': return 'text-blue-600 bg-blue-100';
        default: return 'text-slate-400 bg-slate-100';
    }
  };

  return (
    <div className="space-y-6 relative animate-fade-in">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-[100] bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-fade-in border border-emerald-400">
          <CheckCircle size={16} /> {toastMessage}
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Painel de Controle</h1>
          <p className="text-slate-500 font-medium text-sm">Monitoramento inteligente <span className="text-indigo-600 font-bold">Brain IA Scoring.</span></p>
        </div>
        
        <div className="flex bg-white rounded-xl p-1 border border-slate-200 shadow-sm">
            <button 
                onClick={() => setActiveTab('overview')}
                className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                Visão Geral
            </button>
            <button 
                onClick={() => setActiveTab('crm')}
                className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'crm' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                Pipeline
            </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
          <>
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden border border-white/5">
                <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-[100px] -mr-20 -mt-20 animate-pulse"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg">
                           <BrainCircuit size={20} className="text-amber-300" />
                        </div>
                        <h2 className="font-black text-lg uppercase tracking-widest">SuperBroker <span className="text-cyan-400">Brain IA</span></h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {leads.sort((a,b) => (b.score || 0) - (a.score || 0)).slice(0, 3).map((lead, idx) => (
                           <div 
                                key={lead.id}
                                onClick={() => handleOpenLead(lead.id)}
                                className={`bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 hover:bg-white/10 hover:scale-[1.03] transition-all cursor-pointer group relative overflow-hidden`}
                            >
                               <div className="flex justify-between items-start mb-3">
                                  <span className="text-[9px] font-black text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                                      {lead.score && lead.score > 80 ? <Flame size={12} className="text-amber-400" /> : <Activity size={12} />}
                                      Prioridade {idx + 1}
                                  </span>
                                  <div className={`px-2 py-0.5 rounded-full text-[9px] font-black ${getTempColor(lead.temperature)}`}>
                                      {lead.score}% Intenção
                                  </div>
                               </div>
                               <p className="text-sm font-bold text-white mb-2 leading-tight">O Lead <strong>{lead.name}</strong> está {lead.temperature === 'burning' ? 'com pressa' : 'muito quente'}!</p>
                               <p className="text-[10px] text-indigo-200/60 mb-4 italic font-medium">"{lead.lastBehavior}"</p>
                               <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-300 group-hover:underline">
                                  <Phone size={12} /> Contactar agora <ArrowUpRight size={12} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                <StatCard title="Leads Totais" value={totalLeads} subtext="+12% vs ontem" icon={Users} color="bg-blue-600" />
                <StatCard title="Investimento" value={`R$ ${totalSpent.toLocaleString('pt-BR')}`} subtext="Controle SuperAds" icon={DollarSign} color="bg-emerald-600" />
                <StatCard title="Temperatura" value="84%" subtext="Leads Burning" icon={Flame} color="bg-orange-600" />
                <StatCard title="Reputação" value={`${trustScore}/100`} subtext={`Nível ${trustLevel}`} icon={ShieldCheck} color="bg-amber-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                {/* Atividade Recente */}
                <div className="lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Activity size={16} className="text-indigo-600" /> Atividade Recente
                    </h3>
                    <div className="space-y-4 flex-1">
                        {MOCK_ACTIVITIES.map(act => (
                            <div key={act.id} className="flex gap-3 animate-fade-in">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${act.color}`}>
                                    {act.type === 'visit' ? <Compass size={14}/> : act.type === 'click' ? <MousePointer size={14}/> : <User size={14}/>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-slate-800 truncate">
                                        {act.lead} <span className="font-normal text-slate-500">interagiu com</span> {act.prop}
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-bold">{act.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-6 w-full py-2 border border-slate-100 rounded-xl text-[10px] font-black uppercase text-slate-500 hover:bg-slate-50 transition-all">Ver Histórico Completo</button>
                </div>

                <div className="lg:col-span-8 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Mapa de Calor (Intenção)</h3>
                        <div className="flex gap-4">
                            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-600"></div><span className="text-[10px] font-bold text-slate-500 uppercase">Leads</span></div>
                            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-400"></div><span className="text-[10px] font-bold text-slate-500 uppercase">Cliques</span></div>
                        </div>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                            <Tooltip 
                                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                                itemStyle={{fontSize: '12px', fontWeight: 'bold'}}
                            />
                            <Line type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={4} dot={{r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff'}} />
                            <Line type="monotone" dataKey="clicks" stroke="#fb923c" strokeWidth={3} dot={false} strokeDasharray="5 5" />
                        </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
          </>
      ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {['new', 'visit', 'proposal', 'sold'].map((status) => (
                  <div key={status} className="bg-slate-50 rounded-[2rem] p-5 flex flex-col h-[650px] border border-slate-200/60 shadow-inner">
                      <div className="flex justify-between items-center mb-6">
                          <h4 className="font-black text-slate-700 uppercase text-[11px] tracking-widest flex items-center gap-2">
                              {status === 'new' ? <Zap size={14} className="text-indigo-600"/> : 
                               status === 'visit' ? <Compass size={14} className="text-blue-600"/> : 
                               status === 'proposal' ? <FileText size={14} className="text-amber-600"/> : 
                               <CheckCircle size={14} className="text-emerald-600"/>}
                              {status === 'new' ? 'Novos' : status === 'visit' ? 'Visitas' : status === 'proposal' ? 'Propostas' : 'Vendidos'}
                          </h4>
                          <span className="bg-white px-2.5 py-1 rounded-lg text-[10px] font-black text-slate-500 shadow-sm border border-slate-100">
                              {leads.filter(l => l.status === status).length}
                          </span>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto space-y-4 px-1 custom-scrollbar">
                          {leads.filter(l => l.status === status).sort((a,b) => (b.score || 0) - (a.score || 0)).map(lead => (
                              <div 
                                key={lead.id} 
                                onClick={() => setSelectedLead(lead)}
                                className="bg-white p-4 rounded-2xl shadow-sm border-2 border-transparent hover:border-indigo-500 hover:shadow-xl transition-all cursor-pointer group animate-fade-in"
                              >
                                  <div className="flex justify-between items-start mb-3">
                                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${getTempColor(lead.temperature)}`}>
                                          {lead.temperature === 'burning' || lead.temperature === 'hot' ? <Flame size={10} /> : <Thermometer size={10} />}
                                          {lead.score}%
                                      </div>
                                      <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">{new Date(lead.createdAt).toLocaleDateString('pt-BR', {day: '2-digit', month: 'short'})}</span>
                                  </div>

                                  <h5 className="font-black text-slate-800 text-sm mb-1 group-hover:text-indigo-600 transition-colors">{lead.name}</h5>
                                  <p className="text-[10px] text-slate-400 italic mb-4 font-medium line-clamp-2">"{lead.lastBehavior}"</p>
                                  
                                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                                      <div 
                                        className={`h-full rounded-full transition-all duration-1000 ${
                                            (lead.score || 0) > 80 ? 'bg-orange-500' : (lead.score || 0) > 50 ? 'bg-indigo-500' : 'bg-slate-300'
                                        }`}
                                        style={{ width: `${lead.score}%` }}
                                      ></div>
                                  </div>
                                  
                                  {status !== 'sold' && (
                                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); handleStatusChange(lead.id, status === 'new' ? 'visit' : status === 'visit' ? 'proposal' : 'sold'); }}
                                            className="flex-1 py-2 text-[10px] bg-slate-900 hover:bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg"
                                          >
                                              Avançar
                                          </button>
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  </div>
              ))}
          </div>
      )}

      {/* LEAD DETAILS MODAL */}
      {selectedLead && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
              <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden animate-scale-in flex flex-col max-h-[90vh] border border-white/20">
                  <div className="bg-slate-900 p-8 flex justify-between items-start relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                     <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${getTempColor(selectedLead.temperature)}`}>
                                {selectedLead.score}% Intenção de Compra
                            </span>
                        </div>
                        <h2 className="text-3xl font-black text-white tracking-tight mb-1">{selectedLead.name}</h2>
                        <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <MapPin size={14} /> {properties.find(p => p.id === selectedLead.propertyId)?.title}
                        </p>
                     </div>
                     <button onClick={() => setSelectedLead(null)} className="text-white/40 hover:text-white p-2 rounded-full transition-colors relative z-10">
                        <X size={24} />
                     </button>
                  </div>

                  <div className="p-8 space-y-8 overflow-y-auto bg-slate-50/50">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">WhatsApp Business</p>
                            <p className="text-slate-800 font-black text-lg">{selectedLead.phone}</p>
                        </div>
                        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2">E-mail Cadastrado</p>
                            <p className="text-slate-800 font-bold text-xs truncate mt-1">{selectedLead.email}</p>
                        </div>
                     </div>

                     <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 p-6 rounded-3xl shadow-inner">
                         <h4 className="text-orange-900 font-black text-[11px] uppercase tracking-widest mb-3 flex items-center gap-2">
                             <Sparkles size={16} className="text-orange-600" /> Insight do Assistente IA
                         </h4>
                         <p className="text-sm text-orange-900 leading-relaxed font-bold italic">
                             "Lead altamente engajado com o tour virtual e materiais de vizinhança. Demonstrou pico de interesse nas últimas 48h. Sugerimos abordagem via WhatsApp focando em condições de financiamento imediato."
                         </p>
                     </div>

                     <div className="space-y-4">
                         <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest">Ações Rápidas de Conversão</h3>
                         <div className="flex gap-4">
                            <a 
                              href={`https://wa.me/55${selectedLead.phone.replace(/\D/g,'')}`} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-emerald-200 transition-all uppercase text-xs tracking-widest"
                            >
                                <MessageCircle size={20} /> WhatsApp
                            </a>
                            <a 
                              href={`tel:${selectedLead.phone.replace(/\D/g,'')}`}
                              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-200 transition-all uppercase text-xs tracking-widest"
                            >
                                <Phone size={20} /> Ligar
                            </a>
                         </div>
                     </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
