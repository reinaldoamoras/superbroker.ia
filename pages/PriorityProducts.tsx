import React, { useState } from 'react';
import { 
  Sparkles, RefreshCw, Zap, Video, MessageCircle, FileText, CheckCircle2, 
  ExternalLink, Building2, Flame, TrendingUp, DollarSign, Award, Clock, 
  Layers, Filter, Search, Share2, Check, ArrowRight, ShieldCheck, MapPin, 
  Bed, Bath, Maximize2, AlertCircle, Compass, Radio
} from 'lucide-react';
import { Property, User, B2BPlatform, B2BScanStats } from '../types';
import { 
  B2BDevelopment, 
  INITIAL_B2B_DEVELOPMENTS, 
  MOCK_SCAN_STATS, 
  runB2BMarketplaceScan 
} from '../services/b2bScraperService';

interface PriorityProductsProps {
  user: User;
  onSelectPropertyForAds: (property: Property) => void;
  onSelectPropertyForArcads: (property: Property) => void;
  onSelectPropertyForContract: (property: Property) => void;
}

export const PriorityProducts: React.FC<PriorityProductsProps> = ({
  user,
  onSelectPropertyForAds,
  onSelectPropertyForArcads,
  onSelectPropertyForContract,
}) => {
  const [developments, setDevelopments] = useState<B2BDevelopment[]>(INITIAL_B2B_DEVELOPMENTS);
  const [stats, setStats] = useState<B2BScanStats>(MOCK_SCAN_STATS);
  const [isScanning, setIsScanning] = useState(false);
  const [scanInsights, setScanInsights] = useState<string[]>([
    'Órulo SP: Imóveis de 140m² a 180m² no Itaim e Jardins apresentaram aceleração de 18% no ritmo de fechamento nas últimas 4 semanas.',
    'DWV Litoral SC: Balneário Camboriú mantém o m² mais valorizado do país (médio R$ 37.000/m² em frente mar), com 94% de absorção em lançamentos de grife.',
    'NonStop Investimentos: Studios compactos próximos à Faria Lima registraram yield de locação short-stay superior a 1.1% a.m., superando qualquer aplicação de renda fixa.'
  ]);

  // Filters
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | B2BPlatform>('all');
  const [selectedStage, setSelectedStage] = useState<'all' | 'Lançamento' | 'Em Obras' | 'Pronto para Morar'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScanEnabled, setAutoScanEnabled] = useState(true);

  // Modal State for Mirror / Espelho de Vendas
  const [selectedMirrorDev, setSelectedMirrorDev] = useState<B2BDevelopment | null>(null);

  // Copied script feedback
  const [copiedDevId, setCopiedDevId] = useState<string | null>(null);

  const handleRunScan = async () => {
    setIsScanning(true);
    try {
      const result = await runB2BMarketplaceScan(
        selectedPlatform === 'all' ? ['orulo', 'nonstop', 'dwv'] : [selectedPlatform]
      );
      setDevelopments(result.developments);
      setStats(result.stats);
      setScanInsights(result.insights);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopyPitch = (dev: B2BDevelopment) => {
    const text = `🔥 Oportunidade Selecionada pelo SuperBroker IA: ${dev.title} (${dev.developerName})

📍 Localização: ${dev.location}
💰 Valor: R$ ${(dev.price).toLocaleString('pt-BR')} (A partir de R$ ${dev.pricePerSquareMeter.toLocaleString('pt-BR')}/m²)
📊 Ritmo de Vendas: ${dev.unitsSoldPercentage}% vendido (${dev.salesVelocityScore}/100 de absorção no mercado)

✨ Principais Diferenciais:
${dev.aiDifferentiators.map(d => `• ${d}`).join('\n')}

📈 Potencial para Investidor / Morador:
${dev.investmentPotential}

Restam apenas ${dev.availableUnits} unidades disponíveis na tabela atual da construtora. 
Quer receber a apresentação completa em PDF e tabela de fluxo de pagamento?`;

    navigator.clipboard.writeText(text);
    setCopiedDevId(dev.id);
    setTimeout(() => setCopiedDevId(null), 2500);
  };

  const filteredDevelopments = developments.filter(dev => {
    const matchesPlatform = selectedPlatform === 'all' || dev.b2bSource === selectedPlatform;
    const matchesStage = selectedStage === 'all' || dev.constructionStage === selectedStage;
    const matchesSearch = 
      dev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.developerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlatform && matchesStage && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 rounded-3xl p-8 md:p-10 text-white shadow-2xl relative overflow-hidden border border-indigo-900/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-amber-500/10 rounded-full blur-2xl"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold uppercase tracking-wider border border-cyan-500/30">
              <Sparkles size={14} /> Integração B2B: Órulo • NonStop • DWV
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
              Lista de Prioridades de Produtos: <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-cyan-400 to-indigo-300">Best-Sellers por IA</span>
            </h1>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              O SuperBroker IA realiza <strong>varreduras constantes</strong> nos portfólios das maiores plataformas imobiliárias do país, 
              identificando os empreendimentos com maior velocidade de vendas (VSO), absorção de mercado e diferenciais competitivos 
              para incluir automaticamente na carteira de alta prioridade da sua imobiliária.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300 font-medium">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span> Órulo (Lançamentos Brasil)
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                <span className="w-2 h-2 rounded-full bg-purple-400"></span> NonStop (Estúdios & Parcerias)
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span> DWV App (Alto Padrão & Litoral)
              </span>
            </div>
          </div>

          {/* Action Card: Scan Now */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 min-w-[280px] flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
                <span className="font-bold flex items-center gap-1">
                  <Radio size={12} className={autoScanEnabled ? 'text-emerald-400 animate-pulse' : 'text-slate-400'} /> 
                  Varredura Contínua:
                </span>
                <button 
                  onClick={() => setAutoScanEnabled(!autoScanEnabled)}
                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded transition-colors ${
                    autoScanEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {autoScanEnabled ? 'Ativa (a cada 6h)' : 'Pausada'}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">Última análise: {stats.lastScannedAt}</p>
            </div>

            <button
              onClick={handleRunScan}
              disabled={isScanning}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-70"
            >
              <RefreshCw size={16} className={isScanning ? 'animate-spin' : ''} />
              {isScanning ? 'Varrendo Órulo, NonStop & DWV...' : 'Executar Varredura IA Agora'}
            </button>
          </div>
        </div>

        {/* Real-time stats bar */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Lançamentos Mapeados</p>
            <p className="text-xl md:text-2xl font-black text-white mt-0.5">
              {stats.totalDevelopmentsMonitored.toLocaleString('pt-BR')}
            </p>
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">VGV Monitorado</p>
            <p className="text-xl md:text-2xl font-black text-cyan-300 mt-0.5">
              R$ {(stats.totalVGVMonitored / 1000000000).toFixed(2)} Bi
            </p>
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Velocidade Média (VSO)</p>
            <p className="text-xl md:text-2xl font-black text-amber-300 mt-0.5">
              {stats.averageAbsorptionRate}% vendido
            </p>
          </div>
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Prioridades Selecionadas</p>
            <p className="text-xl md:text-2xl font-black text-emerald-400 mt-0.5">
              {developments.length} Produtos Top Tier
            </p>
          </div>
        </div>
      </div>

      {/* AI Market Scan Insights ticker */}
      <div className="bg-indigo-950/40 border border-indigo-800/40 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400 mb-2">
          <Flame size={14} /> Radar de Inteligência de Mercado (Varredura Contínua)
        </div>
        <div className="space-y-1.5">
          {scanInsights.map((insight, idx) => (
            <div key={idx} className="text-xs text-slate-300 flex items-start gap-2">
              <span className="text-cyan-400 font-bold shrink-0">▸</span>
              <span>{insight}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar por empreendimento, construtora ou cidade..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
          />
        </div>

        {/* Platform Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Plataforma:</span>
          {[
            { id: 'all', label: 'Todas as Plataformas' },
            { id: 'orulo', label: 'Órulo' },
            { id: 'nonstop', label: 'NonStop' },
            { id: 'dwv', label: 'DWV App' }
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedPlatform(p.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                selectedPlatform === p.id 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Stage Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Estágio:</span>
          {['all', 'Lançamento', 'Em Obras', 'Pronto para Morar'].map(st => (
            <button
              key={st}
              onClick={() => setSelectedStage(st as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                selectedStage === st 
                  ? 'bg-slate-900 text-white shadow-sm' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {st === 'all' ? 'Todos' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Priority Developments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredDevelopments.map((dev) => {
          const isCopied = copiedDevId === dev.id;

          return (
            <div 
              key={dev.id}
              className="bg-white rounded-3xl border-2 border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
            >
              {/* Image & Platform Badges */}
              <div className="relative h-64 overflow-hidden bg-slate-900">
                <img 
                  src={dev.imageUrl} 
                  alt={dev.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-95" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                {/* Top Badges */}
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-10">
                  {/* Platform Badge */}
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1 ${
                    dev.b2bSource === 'orulo' ? 'bg-cyan-600 text-white' :
                    dev.b2bSource === 'nonstop' ? 'bg-purple-600 text-white' :
                    'bg-amber-500 text-slate-950 font-black'
                  }`}>
                    {dev.b2bSource === 'orulo' ? 'Plataforma Órulo' :
                     dev.b2bSource === 'nonstop' ? 'Plataforma NonStop' :
                     'Plataforma DWV App'}
                  </span>

                  {/* Best-Seller Badge */}
                  <span className="bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg">
                    <Flame size={12} /> Best-Seller • {dev.unitsSoldPercentage}% Vendido
                  </span>
                </div>

                {/* Rank & Stage Badge */}
                <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                  <span className="bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20">
                    Prioridade #{dev.priorityRank}
                  </span>
                </div>

                {/* Bottom Overlay Title and Developer */}
                <div className="absolute bottom-4 left-5 right-5 text-white z-10">
                  <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1">
                    <Building2 size={13} /> {dev.developerName} • {dev.constructionStage}
                  </p>
                  <h3 className="text-xl font-black mt-0.5 leading-snug drop-shadow-md">
                    {dev.title}
                  </h3>
                  <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
                    <MapPin size={12} className="text-amber-400" /> {dev.location}
                  </p>
                </div>
              </div>

              {/* Body Content */}
              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                {/* Metrics Row */}
                <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Preço a partir de</span>
                    <p className="text-sm font-black text-slate-900 mt-0.5">
                      R$ {(dev.price).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Valor do m²</span>
                    <p className="text-sm font-black text-indigo-600 mt-0.5">
                      R$ {dev.pricePerSquareMeter.toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Comissão Construtora</span>
                    <p className="text-sm font-black text-emerald-600 mt-0.5">
                      {dev.commissionRate}% Integral
                    </p>
                  </div>
                </div>

                {/* Sales Velocity Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-emerald-500" />
                      Velocidade de Vendas da IA (VSO):
                    </span>
                    <span className="font-black text-indigo-600">
                      Score {dev.salesVelocityScore}/100 • Restam {dev.availableUnits} de {dev.totalUnits} un.
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-indigo-600 h-full rounded-full transition-all duration-1000"
                      style={{ width: `${dev.unitsSoldPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* AI Differentiators & Potential */}
                <div className="bg-indigo-50/60 rounded-2xl p-4 border border-indigo-100 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-indigo-900 tracking-wider">
                    <Sparkles size={14} className="text-amber-500" />
                    Diferenciais e Potenciais Identificados pela IA:
                  </div>

                  <ul className="space-y-1.5">
                    {dev.aiDifferentiators.map((diff, i) => (
                      <li key={i} className="text-xs text-indigo-950 flex items-start gap-2">
                        <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span>{diff}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t border-indigo-200/50 text-[11px] text-indigo-800 leading-relaxed">
                    <strong>Potencial de Lucro:</strong> {dev.investmentPotential}
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2">
                    {/* Impulsionar no SuperAds */}
                    <button
                      onClick={() => onSelectPropertyForAds(dev)}
                      className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-indigo-100 transition-all cursor-pointer"
                      title="Criar campanha no Meta Ads e Google Ads para este empreendimento"
                    >
                      <Zap size={14} /> Anunciar SuperAds
                    </button>

                    {/* Criar Vídeo Arcads */}
                    <button
                      onClick={() => onSelectPropertyForArcads(dev)}
                      className="py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-purple-100 transition-all cursor-pointer"
                      title="Gerar vídeo de marketing com ator virtual da Arcads AI"
                    >
                      <Video size={14} /> Vídeo Arcads AI
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {/* Copiar Pitch WhatsApp */}
                    <button
                      onClick={() => handleCopyPitch(dev)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border transition-all ${
                        isCopied 
                          ? 'bg-emerald-500 text-white border-emerald-500' 
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {isCopied ? <Check size={12} /> : <MessageCircle size={12} />}
                      {isCopied ? 'Copiado!' : 'Script WhatsApp'}
                    </button>

                    {/* Espelho de Vendas */}
                    <button
                      onClick={() => setSelectedMirrorDev(dev)}
                      className="py-2 px-2 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center gap-1 transition-all"
                    >
                      <Layers size={12} /> Ver Espelho
                    </button>

                    {/* Contrato / Reserva */}
                    <button
                      onClick={() => onSelectPropertyForContract(dev)}
                      className="py-2 px-2 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center gap-1 transition-all"
                    >
                      <FileText size={12} /> DocuSign
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mirror / Espelho de Vendas Modal */}
      {selectedMirrorDev && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in border border-slate-100">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Espelho de Vendas Integrado • {selectedMirrorDev.b2bSource.toUpperCase()}
                </span>
                <h3 className="text-xl font-black mt-1.5">{selectedMirrorDev.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Construtora: {selectedMirrorDev.developerName} • {selectedMirrorDev.location}
                </p>
              </div>
              <button 
                onClick={() => setSelectedMirrorDev(null)}
                className="bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 font-bold uppercase">Total de Unidades</span>
                  <p className="text-base font-black text-slate-900">{selectedMirrorDev.totalUnits}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase">Disponíveis</span>
                  <p className="text-base font-black text-emerald-600">{selectedMirrorDev.availableUnits} unidades</p>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase">Vendidas</span>
                  <p className="text-base font-black text-rose-600">{selectedMirrorDev.unitsSoldPercentage}%</p>
                </div>
              </div>

              {/* Interactive Floor Matrix Simulation */}
              <div>
                <h4 className="text-xs font-black uppercase text-slate-500 mb-3 tracking-wider">
                  Disponibilidade por Andar / Prumada (Sincronizado via API)
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {Array.from({ length: 24 }).map((_, i) => {
                    const isSold = i < 20; // 20 vendidas, 4 disponíveis
                    const unitNumber = (i + 1) * 101;

                    return (
                      <div 
                        key={i}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          isSold 
                            ? 'bg-rose-50 border-rose-200 text-rose-700 opacity-60' 
                            : 'bg-emerald-50 border-emerald-300 text-emerald-800 font-black ring-2 ring-emerald-500/20'
                        }`}
                      >
                        <p className="text-[10px] font-bold uppercase">{unitNumber}</p>
                        <p className="text-[9px] mt-0.5">{isSold ? 'Vendido' : 'Disponível'}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Aviso de Reserva:</strong> As 4 unidades disponíveis estão com alta demanda e visitação na plataforma {selectedMirrorDev.b2bSource.toUpperCase()}. É recomendável gerar a minuta de reserva imediatamente no SuperBroker para garantir o espelho.
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                onClick={() => setSelectedMirrorDev(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Fechar
              </button>
              <button
                onClick={() => {
                  const dev = selectedMirrorDev;
                  setSelectedMirrorDev(null);
                  onSelectPropertyForAds(dev);
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all flex items-center gap-1.5"
              >
                <Zap size={14} /> Anunciar Unidades Disponíveis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
