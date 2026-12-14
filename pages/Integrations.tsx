import React, { useState } from 'react';
import { 
  Workflow, CheckCircle2, XCircle, Loader2, Search, AlertCircle, 
  RefreshCw, ExternalLink, FileSignature, MessageSquareCode, Code2, 
  Bot, Building2, Sparkles, Key, Check, ShieldCheck, ArrowRight, Radio
} from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  category: 'b2b' | 'portals' | 'ads' | 'tools' | 'automation';
  description: string;
  status: 'connected' | 'disconnected' | 'error';
  badge?: string;
  iconUrl?: string;
  lastSync?: string;
  apiKey?: string;
  webhookUrl?: string;
}

const MOCK_INTEGRATIONS: Integration[] = [
  // B2B & Construtoras (Órulo, NonStop, DWV)
  { 
    id: 'orulo', 
    name: 'Órulo', 
    category: 'b2b', 
    description: 'Maior plataforma de lançamentos do Brasil. Sincronização direta de tabelas de construtoras e espelhos de venda.', 
    status: 'connected', 
    lastSync: 'Há 5 min',
    badge: 'Varredura IA Ativa'
  },
  { 
    id: 'nonstop', 
    name: 'NonStop', 
    category: 'b2b', 
    description: 'Plataforma de portfólios e parcerias imobiliárias para lançamentos e estoques de incorporadoras.', 
    status: 'connected', 
    lastSync: 'Há 12 min',
    badge: 'Varredura IA Ativa'
  },
  { 
    id: 'dwv', 
    name: 'DWV App', 
    category: 'b2b', 
    description: 'Plataforma líder para corretores e imobiliárias de alto padrão e litoral com espelho de vendas minuto a minuto.', 
    status: 'connected', 
    lastSync: 'Há 2 min',
    badge: 'Varredura IA Ativa'
  },

  // Portais
  { id: 'zap', name: 'Zap Imóveis', category: 'portals', description: 'Sincronização de anúncios de venda e locação.', status: 'connected', lastSync: 'Há 10 min' },
  { id: 'vivareal', name: 'VivaReal', category: 'portals', description: 'Publicação automática e recebimento de leads.', status: 'connected', lastSync: 'Há 10 min' },
  { id: 'quintoandar', name: 'QuintoAndar', category: 'portals', description: 'Integração com maior plataforma de moradia digital.', status: 'disconnected' },
  
  // Automation
  { id: 'botconversa', name: 'BotConversa (Recomendado)', category: 'automation', description: 'O robô oficial do SuperBroker para atendimento 24h e fechamento.', status: 'disconnected' },
  { id: 'typebot', name: 'Typebot', category: 'automation', description: 'Chatbots conversacionais integrados para qualificação.', status: 'disconnected' },
  { id: 'webhook', name: 'Webhook Personalizado', category: 'automation', description: 'Envie dados de leads para qualquer sistema via HTTP POST.', status: 'connected', lastSync: 'Pronto' },

  // Ads
  { id: 'meta', name: 'Meta Ads (Facebook/Instagram)', category: 'ads', description: 'Criação de campanhas e rastreamento de conversão.', status: 'connected', lastSync: 'Há 2 min' },
  { id: 'google', name: 'Google Ads', category: 'ads', description: 'Campanhas de pesquisa e display.', status: 'disconnected' },
  { id: 'arcads', name: 'Arcads AI', category: 'ads', description: 'Vídeos com atores de marketing gerados por IA para anúncios.', status: 'connected', lastSync: 'Pronto' },
  
  // Tools
  { id: 'docusign', name: 'DocuSign', category: 'tools', description: 'Assinatura digital de contratos com validade jurídica.', status: 'connected', lastSync: 'Pronto para envio' },
  { id: 'whatsapp', name: 'WhatsApp Business API', category: 'tools', description: 'Automação de mensagens e chatbot.', status: 'connected', lastSync: 'Ao vivo' },
];

interface IntegrationsProps {
  onNavigateToPriorityProducts?: () => void;
}

export const Integrations: React.FC<IntegrationsProps> = ({ onNavigateToPriorityProducts }) => {
  const [integrations, setIntegrations] = useState<Integration[]>(MOCK_INTEGRATIONS);
  const [activeCategory, setActiveCategory] = useState<'all' | 'b2b' | 'portals' | 'ads' | 'tools' | 'automation'>('all');
  const [connectingId, setConnectingId] = useState<string | null>(null);
  
  // Modal for configuration
  const [selectedConfig, setSelectedConfig] = useState<Integration | null>(null);
  const [configApiKey, setConfigApiKey] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const handleToggleConnection = (id: string) => {
    const integration = integrations.find(i => i.id === id);
    if (!integration) return;

    if (integration.status === 'connected') {
       if (confirm(`Deseja desconectar ${integration.name}?`)) {
           setIntegrations(prev => prev.map(i => i.id === id ? { ...i, status: 'disconnected', lastSync: undefined } : i));
       }
    } else {
       setConnectingId(id);
       setTimeout(() => {
           setIntegrations(prev => prev.map(i => i.id === id ? { ...i, status: 'connected', lastSync: 'Agora mesmo' } : i));
           setConnectingId(null);
       }, 1800);
    }
  };

  const handleOpenConfig = (integration: Integration) => {
    setSelectedConfig(integration);
    setConfigApiKey(integration.apiKey || 'sk_live_superbroker_b2b_connected_9981');
  };

  const handleSaveConfig = () => {
    setIsSavingConfig(true);
    setTimeout(() => {
      if (selectedConfig) {
        setIntegrations(prev => prev.map(i => i.id === selectedConfig.id ? { ...i, status: 'connected', lastSync: 'Atualizado agora' } : i));
      }
      setIsSavingConfig(false);
      setSelectedConfig(null);
    }, 1000);
  };

  const filteredIntegrations = integrations.filter(i => activeCategory === 'all' || i.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <Workflow className="text-indigo-600" /> Central de Integrações
          </h1>
          <p className="text-slate-500">Conecte o SuperBroker aos sistemas de construtoras, portais e ferramentas de marketing.</p>
        </div>
        
        <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm overflow-x-auto max-w-full">
           {[
             { id: 'all', label: 'Todas' },
             { id: 'b2b', label: 'B2B & Construtoras (Órulo/DWV)' },
             { id: 'portals', label: 'Portais' },
             { id: 'ads', label: 'Marketing' },
             { id: 'automation', label: 'Automação' },
             { id: 'tools', label: 'Ferramentas' }
           ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    activeCategory === cat.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                 {cat.label}
              </button>
           ))}
        </div>
      </div>

      {/* Highlight Banner: Órulo, NonStop, DWV Integration & AI Scanner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 text-white p-6 rounded-3xl border border-indigo-800/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold uppercase tracking-wider border border-cyan-500/30">
            <Sparkles size={12} /> Ecossistema B2B: Órulo • NonStop • DWV
          </div>
          <h3 className="text-xl font-black">
            Varredura Inteligente de Best-Sellers Ativa
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Os portfólios de lançamentos e tabelas de construtoras parceiras vindos de <strong>Órulo</strong>, <strong>NonStop</strong> e <strong>DWV</strong> são varridos continuamente pela IA, que seleciona os empreendimentos mais vendidos para a Lista de Prioridades.
          </p>
        </div>

        {onNavigateToPriorityProducts && (
          <button
            onClick={onNavigateToPriorityProducts}
            className="shrink-0 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
          >
            Ver Produtos Prioritários <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {filteredIntegrations.map(integration => {
           const isB2B = integration.category === 'b2b';

           return (
             <div 
               key={integration.id} 
               className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all flex flex-col h-full group ${
                 isB2B ? 'border-amber-100 hover:border-amber-300' :
                 integration.id === 'botconversa' ? 'border-indigo-100 hover:border-indigo-300' : 
                 'border-slate-100 hover:shadow-md'
               }`}
             >
                <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold shadow-sm ${
                        integration.status === 'connected' ? 'bg-white border border-slate-100' : 'bg-slate-50 grayscale opacity-70'
                    }`}>
                        {integration.id === 'orulo' ? <span className="text-cyan-600 font-black text-sm">ÓRULO</span> :
                         integration.id === 'nonstop' ? <span className="text-purple-600 font-black text-xs">NONSTOP</span> :
                         integration.id === 'dwv' ? <span className="text-amber-500 font-black text-sm">DWV</span> :
                         integration.id === 'botconversa' ? <Bot className="text-indigo-600" /> : 
                         integration.id === 'webhook' ? <Code2 className="text-emerald-500" /> :
                         integration.name.charAt(0)}
                    </div>
                    
                    <div className="flex flex-col items-end gap-1">
                      <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1.5 ${
                          integration.status === 'connected' ? 'bg-green-50 text-green-700 border border-green-100' : 
                          integration.status === 'error' ? 'bg-red-50 text-red-700 border border-red-100' :
                          'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                          {integration.status === 'connected' ? <CheckCircle2 size={12} /> : 
                           integration.status === 'error' ? <AlertCircle size={12} /> :
                           <div className="w-2 h-2 rounded-full bg-slate-400"></div>}
                          {integration.status === 'connected' ? 'Ativo' : integration.status === 'error' ? 'Erro' : 'Inativo'}
                      </div>
                      {integration.lastSync && (
                        <span className="text-[10px] text-slate-400">Sincronizado: {integration.lastSync}</span>
                      )}
                    </div>
                </div>

                <div className="flex-1">
                   <div className="flex items-center gap-2 mb-1">
                     <h3 className="font-black text-slate-800 text-lg">{integration.name}</h3>
                     {integration.badge && (
                       <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                         {integration.badge}
                       </span>
                     )}
                   </div>
                   <p className="text-xs text-slate-500 mb-6 leading-relaxed">{integration.description}</p>
                </div>

                {isB2B && (
                    <div className="mb-4 bg-amber-50/70 p-3 rounded-xl border border-amber-200/60">
                       <p className="text-[10px] font-black text-amber-800 uppercase mb-0.5">Sincronização de Estoque</p>
                       <p className="text-[11px] text-amber-700">Espelho de vendas e lançamentos atualizados minuto a minuto.</p>
                    </div>
                )}

                {integration.id === 'botconversa' && (
                    <div className="mb-4 bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                       <p className="text-[10px] font-black text-indigo-700 uppercase mb-1">Destaque</p>
                       <p className="text-[11px] text-indigo-600">Suporta o fluxo visual do Acelerador Turbo.</p>
                    </div>
                )}

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleToggleConnection(integration.id)}
                    disabled={connectingId === integration.id}
                    className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        connectingId === integration.id ? 'bg-slate-100 text-slate-500 cursor-wait' :
                        integration.status === 'connected' ? 'border-2 border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200' :
                        'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
                    }`}
                  >
                      {connectingId === integration.id ? <Loader2 size={14} className="animate-spin" /> : integration.status === 'connected' ? 'Desconectar' : 'Conectar Agora'}
                  </button>

                  {isB2B && (
                    <button
                      onClick={() => handleOpenConfig(integration)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                      title="Configurar credenciais da API"
                    >
                      Configurar
                    </button>
                  )}
                </div>
             </div>
           );
         })}
      </div>

      {/* Config Modal for B2B APIs */}
      {selectedConfig && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-fade-in border border-slate-100">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                  Integração B2B
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">Configurar {selectedConfig.name}</h3>
                <p className="text-xs text-slate-500">Credenciais para espelho de vendas e varredura de estoques.</p>
              </div>
              <button onClick={() => setSelectedConfig(null)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Chave de API / Token de Parceiro</label>
                <div className="relative">
                  <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={configApiKey}
                    onChange={(e) => setConfigApiKey(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Webhook de Atualização em Tempo Real</label>
                <input
                  type="text"
                  readOnly
                  value={`https://api.superbroker.ia/v1/b2b/${selectedConfig.id}/sync-webhook`}
                  className="w-full p-2 bg-slate-100 border border-slate-200 rounded-xl font-mono text-slate-600 text-[11px]"
                />
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-800 text-[11px] flex items-start gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>Varredura automática com IA de Best-Sellers habilitada para esta plataforma.</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button 
                onClick={() => setSelectedConfig(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveConfig}
                disabled={isSavingConfig}
                className="px-5 py-2 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 shadow-md shadow-indigo-100"
              >
                {isSavingConfig ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                {isSavingConfig ? 'Sincronizando...' : 'Salvar e Sincronizar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
