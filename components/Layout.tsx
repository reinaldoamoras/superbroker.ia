
import React, { useState } from 'react';
import { Home, LayoutDashboard, Zap, MessageSquare, LogOut, Building2, Binoculars, Wallet, Users, FileText, GraduationCap, Workflow, Shield, Newspaper, Gift, Rocket, Info, Sparkles, Globe, Menu, X } from 'lucide-react';
import { User, UserRole } from '../types';
import { TermsModal } from './TermsModal';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  user: User;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, onLogout, user }) => {
  const [showTerms, setShowTerms] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  let navItems = [
    { id: 'home', label: 'Explorar', icon: Home },
    { id: 'site-generator', label: 'Site Imobiliária & SEO', icon: Globe, badge: 'Google Top' },
    { id: 'priority-products', label: 'Prioridades (Órulo/DWV)', icon: Sparkles, badge: 'IA' },
    { id: 'accelerator', label: 'Acelerador Turbo', icon: Rocket, badge: 1 },
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'sales-machine', label: 'Máquina de Vendas', icon: Zap },
    { id: 'broker-suite', label: 'Central do Corretor', icon: Users },
    { id: 'my-data', label: 'Meus Imóveis e Leads', icon: Building2 },
    { id: 'financial', label: 'Financeiro', icon: Wallet },
    { id: 'integrations', label: 'Integrações', icon: Workflow },
    { id: 'contracts', label: 'Contratos', icon: FileText },
    { id: 'superads', label: 'SuperAds IA', icon: Zap },
    { id: 'spy', label: 'Espião IA', icon: Binoculars },
    { id: 'referral', label: 'Programa Parceiros', icon: Gift },
    { id: 'training', label: 'Treinamento & Docs', icon: GraduationCap },
    { id: 'chat', label: 'Assistente', icon: MessageSquare },
    { id: 'plans', label: 'Planos', icon: Wallet },
    { id: 'proof', label: 'Prova de Resultado', icon: Rocket },
    { id: 'onboarding', label: 'Onboarding', icon: Users },
    { id: 'admin-saas', label: 'Admin SaaS', icon: Shield },
    { id: 'legal', label: 'Termos e Privacidade', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#050816] flex flex-col md:flex-row font-sans">
      <aside className="hidden md:flex flex-col w-72 sb-sidebar text-slate-300 h-screen sticky top-0 shadow-xl overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-2xl text-white mb-1 cursor-pointer" onClick={() => onTabChange('home')}>
            <span className="sb-logo-mark w-10 h-10 rounded-xl flex items-center justify-center"><Building2 size={20}/></span>
            <span>Super<span className="sb-gold">Broker</span></span>
          </div>
          <div className="mt-2 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">IA Conectada</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                  isActive ? 'sb-nav-active' : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={20} className={`${isActive ? 'text-[#e8c766]' : 'text-slate-400 group-hover:text-white'}`} />
                <span className="font-medium">{item.label}</span>
                {item.badge && <span className="absolute right-4 bg-red-500 text-white text-[10px] px-1.5 rounded-full border-2 border-indigo-950">!</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="sb-glass rounded-2xl p-3 flex items-center gap-3">
            <div className="sb-logo-mark w-10 h-10 rounded-full flex items-center justify-center font-black">{(user?.name||'R').slice(0,1).toUpperCase()}</div>
            <div className="min-w-0"><p className="text-white font-bold text-sm truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email} · {user?.credits ?? 0} créditos IA</p></div>
          </div>
          <button 
            onClick={() => setShowTerms(true)}
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors w-full px-2"
          >
            <Shield size={14}/> Termos & Privacidade
          </button>
          <button 
            onClick={onLogout} 
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors w-full px-2 py-2 rounded-lg hover:bg-red-500/10"
          >
            <LogOut size={16}/> Sair do App
          </button>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <div className="md:hidden sb-sidebar px-4 py-3 text-white flex justify-between items-center sticky top-0 z-50 border-b border-indigo-900 shadow-md">
        <div className="flex items-center gap-2 font-black text-xl cursor-pointer" onClick={() => { onTabChange('home'); setIsMobileMenuOpen(false); }}>
          <span className="sb-logo-mark w-9 h-9 rounded-xl flex items-center justify-center"><Building2 size={18}/></span>
          <span>Super<span className="sb-gold">Broker</span></span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
            title="Abrir Menu de Navegação"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <button onClick={onLogout} className="p-2 text-slate-400 hover:text-white" title="Sair do App">
            <LogOut size={18}/>
          </button>
        </div>
      </div>

      {/* Mobile Sliding Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-14 bottom-0 bg-[#070b1f]/97 backdrop-blur-md z-40 overflow-y-auto p-4 space-y-2 animate-fade-in">
          <p className="text-[10px] font-black uppercase text-[#e8c766] tracking-widest px-3 mb-2">
            Navegação Principal ({navItems.length} Módulos)
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'sb-nav-active font-bold' 
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? 'text-[#e8c766]' : 'text-slate-400'} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 border-t border-white/10 space-y-2 mt-4">
            <button 
              onClick={() => { setShowTerms(true); setIsMobileMenuOpen(false); }}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors w-full px-3 py-2"
            >
              <Shield size={14}/> Termos & Privacidade
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8 pb-20 md:pb-8 bg-[radial-gradient(900px_420px_at_80%_-10%,rgba(201,162,39,.10),transparent_60%),#070b1f] text-slate-100">
        <div className="hidden md:flex items-center justify-between mb-6">
          <p className="text-[11px] font-black uppercase tracking-[0.28em] text-slate-400">Operação · <span className="text-[#e8c766]">{navItems.find(i=>i.id===activeTab)?.label || 'SuperBroker'}</span></p>
          <button onClick={()=>onTabChange('plans')} className="sb-cta font-extrabold text-sm px-4 py-2 rounded-xl">Ver planos</button>
        </div>
        {children}
      </main>

      <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />
    </div>
  );
};
