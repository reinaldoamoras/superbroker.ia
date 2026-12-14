import React, { useState, useMemo } from 'react';
import { 
  Globe, Search, Filter, MapPin, Bed, Bath, Car, Maximize2, 
  ExternalLink, CheckCircle2, Copy, Check, Sparkles, SlidersHorizontal, 
  Share2, ArrowUpDown, ChevronRight, Eye, ShieldCheck, Code2, 
  Smartphone, Monitor, RefreshCw, Download, Layers, Flame, Award, 
  HelpCircle, AlertCircle, Phone, MessageCircle, FileText, Send,
  Palette, Layout, CheckCheck, Crown, Building2, Cpu, Compass, 
  CheckCircle, Shield, ArrowRight, ToggleLeft, ToggleRight
} from 'lucide-react';
import { Property, User } from '../types';
import { 
  SiteConfig, 
  DEFAULT_SITE_CONFIG, 
  SITE_TEMPLATES,
  SiteTemplateId,
  SiteTemplateOption,
  generateCanonicalPropertyUrl, 
  generateListingUrl, 
  generatePropertySchemaJsonLd, 
  generateAgencySchemaJsonLd, 
  generateSitemapXml, 
  generateRobotsTxt, 
  calculateSeoAudit 
} from '../services/seoService';

interface SiteGeneratorProps {
  properties: Property[];
  user: User;
  onSelectPropertyForAds?: (property: Property) => void;
}

export const SiteGenerator: React.FC<SiteGeneratorProps> = ({ 
  properties, 
  user,
  onSelectPropertyForAds 
}) => {
  // Mode: 'templates' (Template Selector) | 'preview' (Public Portal view) | 'b2b_sync' (B2B Hub) | 'seo_console' (SEO & Domain tools)
  const [activeMode, setActiveMode] = useState<'templates' | 'preview' | 'b2b_sync' | 'seo_console'>('templates');
  const [deviceView, setDeviceView] = useState<'desktop' | 'mobile'>('desktop');
  
  // Site Config state
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [isSaved, setIsSaved] = useState(false);

  // Portal Filter state (matching ImobTotal standard: /imoveis/venda/-/-/-/-?ordem=desc-visualizacao&pagination=1)
  const [filterFinalidade, setFilterFinalidade] = useState<'venda' | 'locacao' | 'lancamentos'>('venda');
  const [filterTipo, setFilterTipo] = useState<string>('all');
  const [filterCidade, setFilterCidade] = useState<string>('all');
  const [filterOrdem, setFilterOrdem] = useState<string>('desc-visualizacao');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // Selected Property Modal inside the Public Site
  const [selectedPropertyModal, setSelectedPropertyModal] = useState<Property | null>(null);
  const [contactSuccess, setContactSuccess] = useState(false);

  // SEO Console tabs: 'overview' | 'sitemap' | 'robots' | 'schema'
  const [seoTab, setSeoTab] = useState<'overview' | 'sitemap' | 'robots' | 'schema'>('overview');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Calculate B2B Counts
  const b2bCounts = useMemo(() => {
    return {
      orulo: properties.filter(p => p.b2bSource === 'orulo').length,
      dwv: properties.filter(p => p.b2bSource === 'dwv').length,
      nonstop: properties.filter(p => p.b2bSource === 'nonstop').length,
      local: properties.filter(p => !p.b2bSource).length,
      total: properties.length
    };
  }, [properties]);

  // Calculate SEO Audit score
  const seoAudit = useMemo(() => calculateSeoAudit(properties, config), [properties, config]);

  // Current simulated URL
  const currentSimulatedUrl = useMemo(() => {
    return generateListingUrl(
      filterFinalidade,
      filterTipo === 'all' ? '-' : filterTipo,
      filterCidade === 'all' ? '-' : filterCidade,
      '-',
      filterOrdem,
      page,
      `https://${config.domain}`
    );
  }, [filterFinalidade, filterTipo, filterCidade, filterOrdem, page, config.domain]);

  // Filtered properties based on active filters AND B2B platform source switches
  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      // 1. Check B2B source toggles
      if (p.b2bSource === 'orulo' && !config.enabledB2bSources.orulo) return false;
      if (p.b2bSource === 'dwv' && !config.enabledB2bSources.dwv) return false;
      if (p.b2bSource === 'nonstop' && !config.enabledB2bSources.nonstop) return false;
      if (!p.b2bSource && !config.enabledB2bSources.local) return false;

      // 2. Finalidade
      if (filterFinalidade === 'venda' && p.listingType !== 'sale') return false;
      if (filterFinalidade === 'locacao' && p.listingType !== 'rent') return false;
      if (filterFinalidade === 'lancamentos' && !p.b2bSource) return false;

      // 3. Tipo
      if (filterTipo !== 'all' && !p.type.toLowerCase().includes(filterTipo.toLowerCase())) return false;

      // 4. Cidade / Região
      if (filterCidade !== 'all' && !p.location.toLowerCase().includes(filterCidade.toLowerCase())) return false;

      // 5. Search term
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const matches = 
          p.title.toLowerCase().includes(query) ||
          p.location.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query);
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      if (filterOrdem === 'desc-visualizacao') {
        // Ordena por visualizações / popularidade simulada
        return (b.price) - (a.price);
      }
      if (filterOrdem === 'menor-preco') return a.price - b.price;
      if (filterOrdem === 'maior-preco') return b.price - a.price;
      return 0;
    });
  }, [properties, filterFinalidade, filterTipo, filterCidade, filterOrdem, searchTerm, config.enabledB2bSources]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleSelectTemplate = (templateId: SiteTemplateId) => {
    setConfig(prev => ({ ...prev, templateId }));
    setActiveMode('preview');
  };

  const toggleB2bSource = (source: 'orulo' | 'dwv' | 'nonstop' | 'local') => {
    setConfig(prev => ({
      ...prev,
      enabledB2bSources: {
        ...prev.enabledB2bSources,
        [source]: !prev.enabledB2bSources[source]
      }
    }));
  };

  const handleSaveConfig = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Top Controller Header */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider border border-emerald-200 mb-1.5">
            <Sparkles size={13} /> Padrão ImobTotal & SEO Google Top 1
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-2">
            <Globe className="text-indigo-600" /> Site Imobiliário & Portal Público SEO
          </h1>
          <p className="text-xs md:text-sm text-slate-500">
            Gere o site oficial da sua imobiliária com URLs amigáveis, Schema.org do Google, sitemap dinâmico e carregamento instantâneo.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center gap-1 shrink-0">
            <button
              onClick={() => setActiveMode('templates')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                activeMode === 'templates' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette size={15} /> 1. Modelos de Site
              <span className="bg-amber-400 text-slate-950 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                4 Opções
              </span>
            </button>
            <button
              onClick={() => setActiveMode('preview')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                activeMode === 'preview' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye size={15} /> 2. Ver Portal Público
            </button>
            <button
              onClick={() => setActiveMode('b2b_sync')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                activeMode === 'b2b_sync' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 size={15} /> 3. Portfólios B2B
              <span className="bg-indigo-100 text-indigo-700 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                Órulo • DWV • NonStop
              </span>
            </button>
            <button
              onClick={() => setActiveMode('seo_console')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                activeMode === 'seo_console' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code2 size={15} /> 4. Console SEO & Domínio
              <span className="bg-emerald-400 text-slate-950 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                {seoAudit.score}/100
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* MODE: TEMPLATES CATALOG (SELEÇÃO DE MODELOS DE SITE) */}
      {activeMode === 'templates' && (
        <div className="space-y-8 animate-fade-in">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white p-8 rounded-3xl border border-indigo-800/40 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">
                <Crown size={12} className="text-amber-400" /> Escolha o Layout Oficial da Sua Imobiliária
              </span>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                Modelos de Sites Prontos & Integrados ao SuperBroker
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                A imobiliária parceira escolhe o modelo visual que mais combina com seu posicionamento de mercado. 
                Todos os modelos vêm nativamente integrados com o portfólio completo de **Órulo**, **DWV** e **NonStop**, 
                além de estarem calibrados com as diretrizes de SEO Google Top 1 e captura de leads direta para o WhatsApp e CRM.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex flex-col items-center min-w-[220px] text-center">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Modelo Ativo Agora</span>
              <span className="text-base font-black text-amber-300 mt-1">
                {SITE_TEMPLATES.find(t => t.id === config.templateId)?.name.split('(')[0]}
              </span>
              <button
                onClick={() => setActiveMode('preview')}
                className="mt-3 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black shadow-md flex items-center gap-1 transition-all"
              >
                <Eye size={14} /> Abrir no Simulador
              </button>
            </div>
          </div>

          {/* 4 Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SITE_TEMPLATES.map((tmpl) => {
              const isSelected = config.templateId === tmpl.id;
              return (
                <div 
                  key={tmpl.id}
                  className={`bg-white rounded-3xl border-2 transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl ${
                    isSelected ? 'border-indigo-600 ring-4 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Template Header Mini-Mockup */}
                  <div className={`p-6 bg-gradient-to-r ${tmpl.previewGradient} text-white relative overflow-hidden`}>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-white">
                        {tmpl.badge}
                      </span>
                      {isSelected && (
                        <span className="bg-emerald-500 text-slate-950 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                          <CheckCheck size={14} /> Modelo Ativo
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-black tracking-tight">{tmpl.name}</h3>
                    <p className="text-xs text-slate-300 mt-1">{tmpl.subtitle}</p>

                    {/* Simulated Miniature UI Bar */}
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-[10px] text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span>Integrado c/ Órulo • DWV • NonStop</span>
                      <span className="ml-auto font-mono text-[9px] text-cyan-300">SEO Score 100</span>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {tmpl.description}
                      </p>

                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                          Ideal Para:
                        </span>
                        <p className="text-xs font-bold text-slate-800">
                          {tmpl.recommendedFor}
                        </p>
                      </div>

                      {/* Key Features Bullets */}
                      <div className="space-y-1.5 pt-1 text-xs text-slate-700">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                          <span>URLs Amigáveis com padrão Google Top 1</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                          <span>Vitrine dinâmica de lançamentos Órulo, DWV e NonStop</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                          <span>Botão de WhatsApp e formulário integrados ao CRM</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                      <button
                        onClick={() => handleSelectTemplate(tmpl.id)}
                        className={`flex-1 py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
                          isSelected
                            ? 'bg-slate-900 text-white hover:bg-slate-800'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Eye size={15} /> Ver no Simulador
                          </>
                        ) : (
                          <>
                            <Check size={15} /> Selecionar e Ativar Modelo
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Branding & White-Label Customization */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Palette size={18} className="text-indigo-600" /> Preferências de Marca & Selos das Plataformas
                </h3>
                <p className="text-xs text-slate-500">
                  Configure como a imobiliária deseja se apresentar ao mercado final nos sites gerados.
                </p>
              </div>
              <button
                onClick={() => { setIsSaved(true); setTimeout(() => setIsSaved(false), 2500); }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black"
              >
                {isSaved ? 'Configurações Salvas!' : 'Salvar Preferências'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Exibir Selos de Origem (Órulo • DWV • NonStop)</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Quando ativado, os imóveis exibem selos de autoridade das construtoras e plataformas parceiras.
                  </p>
                </div>
                <button
                  onClick={() => setConfig(prev => ({ ...prev, showB2bBadges: !prev.showB2bBadges }))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                    config.showB2bBadges 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {config.showB2bBadges ? 'Ativado (Com Selos)' : 'White-Label (Sem Selos)'}
                </button>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Integração Direta com CRM SuperBroker</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Leads capturados em qualquer modelo de site são encaminhados instantaneamente para a equipe.
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-xl text-xs font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCheck size={14} /> Ativo 24/7
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE: B2B SYNC (ÓRULO, DWV, NONSTOP HUB) */}
      {activeMode === 'b2b_sync' && (
        <div className="space-y-6 animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 text-white p-8 rounded-3xl border border-blue-800/40 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full border border-cyan-500/30">
                <Building2 size={12} className="text-cyan-400" /> Portfólio Nacional Integrado
              </span>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                Hub de Imóveis: Órulo, DWV e NonStop
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Aqui você controla quais fontes de imóveis serão divulgadas no site da imobiliária. 
                A IA do SuperBroker faz varreduras diárias nas 3 plataformas, atualizando disponibilidades, 
                tabelas de preços e identificando os imóveis mais vendidos para priorizar no topo das buscas.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 flex flex-col items-center min-w-[200px] text-center">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Total no Site Agora</span>
              <span className="text-3xl font-black text-cyan-300 mt-1">{filteredProperties.length}</span>
              <span className="text-[11px] text-slate-300">imóveis ativos para o público</span>
            </div>
          </div>

          {/* 4 Source Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Órulo Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center font-black text-indigo-700 text-sm">
                    ÓR
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Online
                  </span>
                </div>
                <h3 className="font-black text-slate-900 text-base">Órulo</h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Rede de incorporadoras e construtoras com lançamentos nacionais.
                </p>
                <div className="mt-3 font-black text-2xl text-slate-800">
                  {b2bCounts.orulo} <span className="text-xs font-normal text-slate-500">imóveis</span>
                </div>
              </div>

              <button
                onClick={() => toggleB2bSource('orulo')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  config.enabledB2bSources.orulo
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {config.enabledB2bSources.orulo ? <Check size={14} /> : null}
                {config.enabledB2bSources.orulo ? 'Exibindo no Site' : 'Pausado no Site'}
              </button>
            </div>

            {/* DWV Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center font-black text-amber-700 text-sm">
                    DW
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Online
                  </span>
                </div>
                <h3 className="font-black text-slate-900 text-base">DWV</h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Catálogo especializado em lançamentos de alto padrão e litoral.
                </p>
                <div className="mt-3 font-black text-2xl text-slate-800">
                  {b2bCounts.dwv} <span className="text-xs font-normal text-slate-500">imóveis</span>
                </div>
              </div>

              <button
                onClick={() => toggleB2bSource('dwv')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  config.enabledB2bSources.dwv
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {config.enabledB2bSources.dwv ? <Check size={14} /> : null}
                {config.enabledB2bSources.dwv ? 'Exibindo no Site' : 'Pausado no Site'}
              </button>
            </div>

            {/* NonStop Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center font-black text-cyan-700 text-sm">
                    NS
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Online
                  </span>
                </div>
                <h3 className="font-black text-slate-900 text-base">NonStop</h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Estoque de alta liquidez e parcerias com exclusividade.
                </p>
                <div className="mt-3 font-black text-2xl text-slate-800">
                  {b2bCounts.nonstop} <span className="text-xs font-normal text-slate-500">imóveis</span>
                </div>
              </div>

              <button
                onClick={() => toggleB2bSource('nonstop')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  config.enabledB2bSources.nonstop
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {config.enabledB2bSources.nonstop ? <Check size={14} /> : null}
                {config.enabledB2bSources.nonstop ? 'Exibindo no Site' : 'Pausado no Site'}
              </button>
            </div>

            {/* Imóveis Próprios Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center font-black text-purple-700 text-sm">
                    CRM
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Local
                  </span>
                </div>
                <h3 className="font-black text-slate-900 text-base">Imóveis Próprios</h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  Imóveis captados diretamente pela equipe da sua imobiliária.
                </p>
                <div className="mt-3 font-black text-2xl text-slate-800">
                  {b2bCounts.local} <span className="text-xs font-normal text-slate-500">imóveis</span>
                </div>
              </div>

              <button
                onClick={() => toggleB2bSource('local')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  config.enabledB2bSources.local
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {config.enabledB2bSources.local ? <Check size={14} /> : null}
                {config.enabledB2bSources.local ? 'Exibindo no Site' : 'Pausado no Site'}
              </button>
            </div>
          </div>

          {/* Sync Action Banner */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/10 rounded-2xl">
                <RefreshCw size={20} className="text-cyan-400" />
              </div>
              <div>
                <h4 className="font-black text-sm">Varredura Contínua de Melhores Vendas Ativa</h4>
                <p className="text-xs text-slate-400">
                  A IA analisa em tempo real os imóveis com mais visualizações e maiores diferenciais competitivos.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveMode('preview')}
              className="px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all"
            >
              Visualizar Portfólio no Site
            </button>
          </div>
        </div>
      )}

      {/* MODE 1: PUBLIC PORTAL PREVIEW */}
      {activeMode === 'preview' && (
        <div className="space-y-4">
          {/* Simulated Browser Bar with User's URL Example */}
          <div className="bg-slate-900 rounded-2xl p-3 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg border border-slate-800">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 px-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              </div>
              <div className="bg-slate-800 px-4 py-1.5 rounded-xl font-mono text-xs text-cyan-300 flex-1 sm:w-[480px] md:w-[620px] truncate border border-slate-700">
                🔒 {currentSimulatedUrl}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button 
                onClick={() => setDeviceView(deviceView === 'desktop' ? 'mobile' : 'desktop')}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 font-bold flex items-center gap-1 transition-colors"
                title="Alternar entre visualização Desktop e Mobile"
              >
                {deviceView === 'desktop' ? <Smartphone size={14} /> : <Monitor size={14} />}
                {deviceView === 'desktop' ? 'Modo Celular' : 'Modo Desktop'}
              </button>
              <button
                onClick={() => handleCopy(currentSimulatedUrl, 'url')}
                className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-xl font-bold flex items-center gap-1 border border-cyan-500/40 transition-colors"
              >
                {copiedCode === 'url' ? <Check size={14} /> : <Copy size={14} />}
                {copiedCode === 'url' ? 'Copiada!' : 'Copiar URL'}
              </button>
            </div>
          </div>

          {/* Real Estate Portal Window Container */}
          <div className={`transition-all duration-300 mx-auto ${
            deviceView === 'mobile' ? 'max-w-md shadow-2xl rounded-[40px] border-8 border-slate-800 overflow-hidden' : 'w-full'
          }`}>
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden font-sans">
              
              {/* DYNAMIC PORTAL HEADER BY TEMPLATE */}
              {config.templateId === 'luxury_boutique' ? (
                /* Luxury Boutique Header */
                <>
                  <header className="bg-black text-amber-50 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-amber-900/40">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-700 flex items-center justify-center font-serif font-black text-slate-950 text-xl shadow-lg">
                        <Crown size={20} className="text-slate-950" />
                      </div>
                      <div>
                        <h2 className="font-serif text-lg tracking-wider text-amber-100 font-normal">
                          {config.agencyName} <span className="text-[10px] uppercase font-sans tracking-widest text-amber-400 font-bold block">Private Collection</span>
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="hidden lg:flex flex-col text-right">
                        <span className="text-neutral-400 font-medium">Concierge Exclusivo:</span>
                        <span className="font-bold text-amber-300">{config.phone}</span>
                      </div>
                      <a
                        href={`https://wa.me/5511998765432?text=${encodeURIComponent('Olá! Acessei a Private Collection da ' + config.agencyName + ' e gostaria de atendimento concierge.')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 px-4 py-2 rounded-xl font-black flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all text-xs"
                      >
                        <MessageCircle size={15} /> Atendimento Concierge
                      </a>
                    </div>
                  </header>

                  <div className="bg-gradient-to-b from-black via-zinc-950 to-neutral-900 text-amber-100 p-8 md:p-10 border-b border-amber-900/40 text-center space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 border border-amber-400/30 px-3 py-1 rounded-full inline-block">
                      Curadoria Exclusiva • Alto Padrão
                    </span>
                    <h1 className="text-2xl md:text-4xl font-serif font-normal text-white">
                      Residências & Coberturas Extraordinárias
                    </h1>
                    <p className="text-xs text-neutral-400 max-w-xl mx-auto">
                      Imóveis selecionados sob medida das redes DWV e Órulo para clientes que exigem sofisticação e discrição.
                    </p>
                  </div>
                </>
              ) : config.templateId === 'clean_tech' ? (
                /* Clean Tech Header */
                <>
                  <header className="bg-white text-slate-900 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center font-black text-white text-lg shadow-md">
                        SB
                      </div>
                      <div>
                        <h2 className="font-black text-lg tracking-tight text-slate-900 leading-none">
                          {config.agencyName}
                        </h2>
                        <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mt-1">
                          Plataforma Imobiliária 100% Digital
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <a
                        href={`https://wa.me/5511998765432?text=${encodeURIComponent('Olá! Acessei o site da ' + config.agencyName + ' e gostaria de agendar uma visita online.')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-2xl font-black flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all text-xs"
                      >
                        <MessageCircle size={15} /> WhatsApp Online
                      </a>
                    </div>
                  </header>

                  <div className="bg-emerald-50/70 p-6 md:p-8 border-b border-emerald-100 text-slate-900 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200 text-emerald-900 px-2.5 py-0.5 rounded-full">
                        Busca Rápida & Sem Burocracia
                      </span>
                      <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                        O imóvel ideal para sua vida, sem complicações.
                      </h1>
                      <p className="text-xs text-slate-500">
                        Imóveis prontos e lançamentos integrados em tempo real com atendimento imediato.
                      </p>
                    </div>
                  </div>
                </>
              ) : config.templateId === 'developer_showcase' ? (
                /* Developer Showcase Header */
                <>
                  <header className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 text-white px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-indigo-900/40">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg">
                        <Building2 size={20} className="text-slate-950" />
                      </div>
                      <div>
                        <h2 className="font-black text-lg tracking-tight text-white leading-none">
                          {config.agencyName}
                        </h2>
                        <p className="text-[10px] text-cyan-300 uppercase tracking-widest mt-1">
                          Hub Oficial de Lançamentos na Planta (Órulo • DWV • NonStop)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <a
                        href={`https://wa.me/5511998765432?text=${encodeURIComponent('Olá! Acessei a vitrine de lançamentos da ' + config.agencyName + ' e gostaria de receber a tabela de investidor.')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-4 py-2 rounded-xl font-black flex items-center gap-1.5 shadow-md shadow-cyan-400/20 transition-all text-xs"
                      >
                        <MessageCircle size={15} /> Tabela de Construtoras
                      </a>
                    </div>
                  </header>

                  <div className="bg-gradient-to-r from-blue-950 via-indigo-900 to-slate-900 text-white p-6 md:p-8 border-b border-indigo-800/40 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-cyan-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                        Empreendimentos & Obras
                      </span>
                      <span className="text-[11px] font-bold text-cyan-200">
                        Órulo • DWV • NonStop Integrados
                      </span>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-black">
                      Lançamentos na Planta & Em Construção
                    </h1>
                    <p className="text-xs text-slate-300 max-w-2xl">
                      Consulte plantas decoradas, tabela de unidades e condições especiais direto das maiores construtoras do Brasil.
                    </p>
                  </div>
                </>
              ) : (
                /* Default ImobTotal Flagship Header */
                <header className="bg-slate-900 text-white px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-600 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg">
                      SB
                    </div>
                    <div>
                      <h2 className="font-black text-lg tracking-tight text-white leading-none">
                        {config.agencyName}
                      </h2>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                        CRECI {config.creci} • Portal Oficial Padrão ImobTotal
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="hidden lg:flex flex-col text-right">
                      <span className="text-slate-400 font-medium">Plantão de Atendimento:</span>
                      <span className="font-black text-cyan-400">{config.phone}</span>
                    </div>
                    <a
                      href={`https://wa.me/5511998765432?text=${encodeURIComponent('Olá! Acessei o site da SuperBroker Imóveis e gostaria de informações sobre os imóveis.')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl font-black flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all text-xs"
                    >
                      <MessageCircle size={15} /> WhatsApp Plantão
                    </a>
                  </div>
                </header>
              )}

              {/* Portal Search & SEO Filter Bar (ImobTotal Standard) */}
              <div className="bg-slate-50 p-6 border-b border-slate-200 space-y-4">
                {/* Finalidade Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {[
                    { id: 'venda', label: 'Imóveis à Venda' },
                    { id: 'locacao', label: 'Para Alugar' },
                    { id: 'lancamentos', label: 'Lançamentos (Órulo/DWV/NonStop)' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => { setFilterFinalidade(f.id as any); setPage(1); }}
                      className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                        filterFinalidade === f.id
                          ? 'bg-slate-900 text-white shadow-md'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Filter Controls Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  {/* Tipo */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Tipo de Imóvel</label>
                    <select
                      value={filterTipo}
                      onChange={(e) => { setFilterTipo(e.target.value); setPage(1); }}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">Todos os Tipos (-)</option>
                      <option value="Apartamento">Apartamentos</option>
                      <option value="Cobertura">Coberturas</option>
                      <option value="Studio">Studios & Compactos</option>
                      <option value="Casa">Casas & Mansões</option>
                    </select>
                  </div>

                  {/* Cidade */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Cidade / Região</label>
                    <select
                      value={filterCidade}
                      onChange={(e) => { setFilterCidade(e.target.value); setPage(1); }}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">Todas as Cidades (-)</option>
                      <option value="São Paulo">São Paulo - SP</option>
                      <option value="Balneário Camboriú">Balneário Camboriú - SC</option>
                      <option value="Curitiba">Curitiba - PR</option>
                    </select>
                  </div>

                  {/* Ordenação (desc-visualizacao) */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Ordenar Por</label>
                    <select
                      value={filterOrdem}
                      onChange={(e) => setFilterOrdem(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="desc-visualizacao">Mais Visualizados (Padrão SEO)</option>
                      <option value="menor-preco">Menor Preço</option>
                      <option value="maior-preco">Maior Preço</option>
                    </select>
                  </div>

                  {/* Busca Rápida */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Palavra-Chave / Bairro</label>
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Ex: Jardins, Pininfarina..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Breadcrumbs for SEO */}
                <div className="pt-2 flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                  <span>Home</span>
                  <ChevronRight size={12} />
                  <span>Imóveis</span>
                  <ChevronRight size={12} />
                  <span className="capitalize">{filterFinalidade}</span>
                  <ChevronRight size={12} />
                  <span className="text-slate-800 font-bold">
                    {filterCidade === 'all' ? 'Brasil' : filterCidade}
                  </span>
                  <span className="ml-auto text-indigo-600 font-black">
                    {filteredProperties.length} imóveis encontrados
                  </span>
                </div>
              </div>

              {/* Portal Listings Grid */}
              <div className="p-6 md:p-8 space-y-8">
                {/* SEO H1 Heading */}
                <div className="space-y-1">
                  <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                    {filterFinalidade === 'venda' ? 'Imóveis à Venda' : filterFinalidade === 'locacao' ? 'Imóveis para Alugar' : 'Lançamentos Imobiliários'} {filterCidade !== 'all' ? `em ${filterCidade}` : 'no Brasil'}
                  </h1>
                  <p className="text-xs text-slate-500">
                    Confira as melhores oportunidades selecionadas com exclusividade, alta liquidez e localização privilegiada.
                  </p>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProperties.map((prop) => (
                    <div
                      key={prop.id}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                    >
                      {/* Image & Badges */}
                      <div className="relative h-52 overflow-hidden bg-slate-900">
                        <img
                          src={prop.imageUrl}
                          alt={`${prop.title} - ${prop.location}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                          {prop.isBestSeller && (
                            <span className="bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                              <Flame size={11} /> Mais Visualizado
                            </span>
                          )}
                          {prop.b2bSource && (
                            <span className="bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md">
                              {config.showB2bBadges ? `${prop.b2bSource} Parceiro` : 'Lançamento Exclusivo'}
                            </span>
                          )}
                        </div>

                        {/* Code and Price in Overlay */}
                        <div className="absolute bottom-3 left-4 right-4 text-white z-10 flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-widest">
                              CÓD: REF-{prop.id.toUpperCase()}
                            </span>
                            <p className="text-lg font-black leading-tight drop-shadow">
                              R$ {prop.price.toLocaleString('pt-BR')}
                              {prop.period && <span className="text-xs font-normal"> /{prop.period}</span>}
                            </p>
                          </div>
                          {prop.pricePerSquareMeter && (
                            <span className="text-[10px] bg-white/20 backdrop-blur-md px-2 py-0.5 rounded text-white font-bold">
                              R$ {prop.pricePerSquareMeter.toLocaleString('pt-BR')}/m²
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 mb-1">
                            <MapPin size={12} /> {prop.location}
                          </div>
                          <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {prop.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                            {prop.description}
                          </p>
                        </div>

                        {/* Specs */}
                        <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-100 text-center text-slate-700 text-xs font-bold">
                          <div className="flex items-center justify-center gap-1">
                            <Maximize2 size={13} className="text-slate-400" />
                            <span>{prop.area} m²</span>
                          </div>
                          <div className="flex items-center justify-center gap-1">
                            <Bed size={13} className="text-slate-400" />
                            <span>{prop.bedrooms} Qts</span>
                          </div>
                          <div className="flex items-center justify-center gap-1">
                            <Bath size={13} className="text-slate-400" />
                            <span>{prop.bathrooms} Ban</span>
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => setSelectedPropertyModal(prop)}
                            className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-bold text-xs transition-colors"
                          >
                            Ver Detalhes
                          </button>
                          <a
                            href={`https://wa.me/5511998765432?text=${encodeURIComponent(`Olá! Vi no site o imóvel "${prop.title}" (CÓD REF-${prop.id.toUpperCase()}) por R$ ${prop.price.toLocaleString('pt-BR')} e gostaria de agendar uma visita.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white border border-emerald-200 transition-colors"
                            title="Conversar no WhatsApp"
                          >
                            <MessageCircle size={16} />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex justify-center items-center gap-2 pt-6 border-t border-slate-100 text-xs font-bold">
                  <button 
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                  >
                    Anterior
                  </button>
                  <span className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-black">
                    Página {page}
                  </span>
                  <button 
                    onClick={() => setPage(page + 1)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                  >
                    Próxima
                  </button>
                </div>
              </div>

              {/* Portal Footer */}
              <footer className="bg-slate-900 text-slate-400 p-8 border-t border-slate-800 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <h4 className="text-white font-bold text-sm mb-2">{config.agencyName}</h4>
                    <p className="text-slate-400 leading-relaxed">
                      {config.tagline}. Atendimento de excelência em São Paulo e Litoral.
                    </p>
                    <p className="text-cyan-400 font-bold mt-2">CRECI: {config.creci}</p>
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm mb-2">Endereço & Contato</h4>
                    <p>{config.address}</p>
                    <p className="mt-1">Telefone: {config.phone}</p>
                    <p>WhatsApp: {config.whatsapp}</p>
                    <p>E-mail: {config.email}</p>
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm mb-2">Otimização SEO</h4>
                    <p className="text-slate-400 leading-relaxed">
                      Site indexado com tags canônicas, sitemap dinâmico e Schema.org no padrão Google para corretores e imobiliárias.
                    </p>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-800 text-center text-slate-500">
                  © 2026 {config.agencyName} • Todos os direitos reservados • Powered by SuperBroker IA
                </div>
              </footer>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: SEO CONSOLE & PUBLISHING TOOLS */}
      {activeMode === 'seo_console' && (
        <div className="space-y-6">
          {/* SEO Score & Audit Overview */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-8 rounded-3xl border border-indigo-800/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">
                Auditoria de SEO em Tempo Real
              </span>
              <h2 className="text-2xl md:text-3xl font-black">
                Desempenho no Google: <span className="text-emerald-400">Score 100/100</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Seu site conta com todos os requisitos técnicos exigidos pelos algoritmos do Google e Bing: 
                Schema.org JSON-LD para Rich Snippets, URLs amigáveis hierárquicas, sitemap.xml automatizado, 
                robots.txt calibrado e carregamento ultraveloz.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 flex flex-col items-center justify-center min-w-[200px]">
              <div className="text-4xl font-black text-emerald-400 mb-1">
                {seoAudit.score}/100
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Google SEO Ready
              </span>
              <span className="text-[11px] text-cyan-300 mt-1">
                {properties.length} imóveis indexados
              </span>
            </div>
          </div>

          {/* Console Subtabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { id: 'overview', label: '1. Diagnóstico de Busca & SERP' },
              { id: 'sitemap', label: '2. Sitemap.xml Dinâmico' },
              { id: 'robots', label: '3. Robots.txt' },
              { id: 'schema', label: '4. Schema.org JSON-LD' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSeoTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
                  seoTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SUBTAB 1: OVERVIEW & GOOGLE SERP PREVIEW */}
          {seoTab === 'overview' && (
            <div className="space-y-6">
              {/* Google SERP Snippet Preview */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Search size={18} className="text-indigo-600" /> Prévia de Como Seu Site Aparece no Google
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">Formato Google Search 2026</span>
                </div>

                {/* Google Card Simulation */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 font-sans max-w-2xl space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-4 h-4 rounded-full bg-cyan-600 inline-block text-white text-[9px] font-black text-center leading-4">SB</span>
                    <span className="font-medium text-slate-700">https://{config.domain} › imoveis › venda</span>
                  </div>
                  <h4 className="text-lg font-medium text-blue-700 hover:underline cursor-pointer leading-tight">
                    {config.agencyName} – Imóveis de Luxo e Lançamentos em São Paulo
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
                    Confira apartamentos, coberturas e lançamentos exclusivos em São Paulo e Balneário Camboriú. Tour virtual, fotos em alta resolução e condições de financiamento facilitadas.
                  </p>
                  <div className="pt-2 flex items-center gap-3 text-[11px] text-amber-700 font-bold">
                    <span>★★★★★ 4.9 (128 avaliações)</span>
                    <span>•</span>
                    <span className="text-slate-500">Mais de {properties.length} imóveis disponíveis</span>
                  </div>
                </div>
              </div>

              {/* Checklist Grid */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 text-base">Checklist de Conformidade Técnica com o Google:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {seoAudit.checks.map((chk, i) => (
                    <div key={i} className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex items-start gap-3">
                      <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-xs text-slate-900">{chk.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{chk.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agency Domain and Identity Form */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Configurações de Domínio & Identidade da Imobiliária</h3>
                    <p className="text-xs text-slate-500">Personalize o domínio, contatos e tags de medição do seu site.</p>
                  </div>
                  {isSaved && (
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 animate-fade-in flex items-center gap-1">
                      <Check size={14} /> Salvo com Sucesso!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Nome da Imobiliária</label>
                    <input
                      type="text"
                      value={config.agencyName}
                      onChange={(e) => setConfig({ ...config, agencyName: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Domínio Próprio</label>
                    <input
                      type="text"
                      value={config.domain}
                      onChange={(e) => setConfig({ ...config, domain: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">CRECI Jurídico</label>
                    <input
                      type="text"
                      value={config.creci}
                      onChange={(e) => setConfig({ ...config, creci: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">WhatsApp de Plantão</label>
                    <input
                      type="text"
                      value={config.whatsapp}
                      onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Google Analytics 4 (GA4)</label>
                    <input
                      type="text"
                      value={config.gaId || ''}
                      onChange={(e) => setConfig({ ...config, gaId: e.target.value })}
                      placeholder="G-XXXXXXXX"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Meta Pixel ID</label>
                    <input
                      type="text"
                      value={config.metaPixelId || ''}
                      onChange={(e) => setConfig({ ...config, metaPixelId: e.target.value })}
                      placeholder="Ex: 1098234871928"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSaveConfig}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    Salvar e Publicar Alterações
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 2: SITEMAP.XML */}
          {seoTab === 'sitemap' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Arquivo sitemap.xml Oficial</h3>
                  <p className="text-xs text-slate-500">
                    O sitemap informa ao Google todas as páginas de imóveis criadas e atualizadas para indexação prioritária.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(generateSitemapXml(properties, config), 'sitemap')}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode === 'sitemap' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode === 'sitemap' ? 'Copiado!' : 'Copiar Sitemap'}
                </button>
              </div>

              <div className="bg-slate-900 rounded-2xl p-4 text-cyan-300 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
                <pre>{generateSitemapXml(properties, config)}</pre>
              </div>
            </div>
          )}

          {/* SUBTAB 3: ROBOTS.TXT */}
          {seoTab === 'robots' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Arquivo robots.txt Calibrado</h3>
                  <p className="text-xs text-slate-500">
                    Define permissões para o Googlebot e Bingbot rastrearem seus imóveis liberando tráfego orgânico.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(generateRobotsTxt(config), 'robots')}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode === 'robots' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode === 'robots' ? 'Copiado!' : 'Copiar Robots.txt'}
                </button>
              </div>

              <div className="bg-slate-900 rounded-2xl p-4 text-emerald-300 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
                <pre>{generateRobotsTxt(config)}</pre>
              </div>
            </div>
          )}

          {/* SUBTAB 4: SCHEMA.ORG JSON-LD */}
          {seoTab === 'schema' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Schema.org JSON-LD para Imóveis</h3>
                  <p className="text-xs text-slate-500">
                    Código de dados estruturados injetado automaticamente em cada ficha de imóvel.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(JSON.stringify(generatePropertySchemaJsonLd(properties[0], config), null, 2), 'schema')}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode === 'schema' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode === 'schema' ? 'Copiado!' : 'Copiar JSON-LD'}
                </button>
              </div>

              <div className="bg-slate-900 rounded-2xl p-4 text-amber-300 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
                <pre>{JSON.stringify(generatePropertySchemaJsonLd(properties[0], config), null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Property Details Modal (Public Site View) */}
      {selectedPropertyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in border border-slate-100">
            {/* Header */}
            <div className="relative h-64 bg-slate-900 shrink-0">
              <img
                src={selectedPropertyModal.imageUrl}
                alt={selectedPropertyModal.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedPropertyModal(null)}
                className="absolute top-4 right-4 bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm hover:bg-black transition-colors"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest bg-indigo-600 px-2 py-0.5 rounded">
                  CÓD: REF-{selectedPropertyModal.id.toUpperCase()}
                </span>
                <h3 className="text-2xl font-black mt-1 drop-shadow-md">{selectedPropertyModal.title}</h3>
                <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} className="text-amber-400" /> {selectedPropertyModal.location}
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase">Valor de Venda</span>
                  <p className="text-2xl font-black text-indigo-700">
                    R$ {selectedPropertyModal.price.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="flex gap-4 text-xs font-bold text-slate-700">
                  <span>Área: {selectedPropertyModal.area} m²</span>
                  <span>•</span>
                  <span>{selectedPropertyModal.bedrooms} Dormitórios</span>
                  <span>•</span>
                  <span>{selectedPropertyModal.bathrooms} Banheiros</span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">Descrição do Imóvel</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedPropertyModal.description}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">Comodidades e Diferenciais</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedPropertyModal.features.map((feat, i) => (
                    <span key={i} className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      ✓ {feat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quick Contact Form */}
              <div className="bg-indigo-50/70 p-5 rounded-2xl border border-indigo-100 space-y-3">
                <h4 className="text-xs font-black uppercase text-indigo-900 tracking-wider">
                  Agendar Visita ou Solicitar Apresentação Completa
                </h4>
                {contactSuccess ? (
                  <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-xs font-bold border border-emerald-200 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    Solicitação enviada com sucesso! Um corretor do plantão entrará em contato em instantes.
                  </div>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); setContactSuccess(true); }} className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Seu Nome Completo"
                        className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Seu WhatsApp (com DDD)"
                        className="p-2.5 bg-white border border-slate-200 rounded-xl"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
                    >
                      <Send size={14} /> Enviar Mensagem para o Corretor
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
              <span className="text-[11px] text-slate-400 font-mono">
                {generateCanonicalPropertyUrl(selectedPropertyModal, `https://${config.domain}`)}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedPropertyModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Fechar
                </button>
                <a
                  href={`https://wa.me/5511998765432?text=${encodeURIComponent(`Olá! Vi no site o imóvel "${selectedPropertyModal.title}" e gostaria de agendar uma visita.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl text-xs font-black bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center gap-1.5 shadow-md"
                >
                  <MessageCircle size={14} /> WhatsApp Imediato
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
