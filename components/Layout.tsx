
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
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      <aside className="hidden md:flex flex-col w-64 bg-indigo-950 text-slate-300 h-screen sticky top-0 shadow-xl overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-2 font-bold text-2xl text-white mb-1 cursor-pointer" onClick={() => onTabChange('home')}>
            <Building2 className="text-cyan-400" />
            <span>Super<span className="text-cyan-400">Broker</span></span>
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
                  isActive ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={20} className={`${isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-white'}`} />
                <span className="font-medium">{item.label}</span>
                {item.badge && <span className="absolute right-4 bg-red-500 text-white text-[10px] px-1.5 rounded-full border-2 border-indigo-950">!</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 bg-indigo-900/30 space-y-3">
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
      <div className="md:hidden bg-indigo-950 px-4 py-3 text-white flex justify-between items-center sticky top-0 z-50 border-b border-indigo-900 shadow-md">
        <div className="flex items-center gap-2 font-black text-xl cursor-pointer" onClick={() => { onTabChange('home'); setIsMobileMenuOpen(false); }}>
          <Building2 className="text-cyan-400" size={24} />
          <span>Super<span className="text-cyan-400">Broker</span></span>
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
        <div className="md:hidden fixed inset-x-0 top-14 bottom-0 bg-indigo-950/95 backdrop-blur-md z-40 overflow-y-auto p-4 space-y-2 animate-fade-in">
          <p className="text-[10px] font-black uppercase text-cyan-400 tracking-widest px-3 mb-2">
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
                    ? 'bg-indigo-600 text-white font-bold shadow-lg' 
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={isActive ? 'text-cyan-300' : 'text-slate-400'} />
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

      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8 pb-20 md:pb-8">
        {children}
      </main>

      <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />
    </div>
  );
};
