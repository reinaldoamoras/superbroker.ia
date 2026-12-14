
import React, { useState, useMemo } from 'react';
import { CommissionRule, Transaction, User } from '../types';
import { Calculator, DollarSign, TrendingUp, Briefcase, PieChart, Coins, ArrowRight, Wallet, Plus, CreditCard, QrCode, Copy, CheckCircle, Clock, History, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface FinancialProps {
    user: User;
    onUpdateCredits: (amount: number) => void;
}

export const Financial: React.FC<FinancialProps> = ({ user, onUpdateCredits }) => {
  // Mock Data for "My Wallet" logic (Pending/Projected remains local mock)
  const [walletStats, setWalletStats] = useState({
    pending: 48000.00,
    projected: 85000.00
  });

  // Mock Transactions
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 't1', date: '2023-10-24', description: 'Depósito via Pix', amount: 2000, type: 'credit', method: 'pix', status: 'completed' },
    { id: 't2', date: '2023-10-25', description: 'Campanha: Apto Jardins (Meta)', amount: 500, type: 'debit', method: 'campaign_spend', status: 'completed' },
    { id: 't3', date: '2023-10-26', description: 'Campanha: Casa Ilhabela (Google)', amount: 350, type: 'debit', method: 'campaign_spend', status: 'completed' },
    { id: 't4', date: '2023-10-27', description: 'Comissão: Venda Studio Centro', amount: 11350, type: 'credit', method: 'pix', status: 'completed' },
    { id: 't5', date: '2023-10-27', description: 'Taxa Sucesso SuperBroker (5%)', amount: 567.50, type: 'debit', method: 'platform_fee', status: 'completed' },
  ]);

  // Payment Modal State
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [depositAmount, setDepositAmount] = useState<number>(100);
  const [showPixCode, setShowPixCode] = useState(false);
  const [notifyMsg, setNotifyMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const triggerNotify = (text: string, type: 'success' | 'error' = 'success') => {
    setNotifyMsg({ text, type });
    setTimeout(() => setNotifyMsg(null), 4000);
  };

  // Commission Rules presets
  const commissionRules: CommissionRule[] = [
    { id: 'std', name: 'Padrão de Mercado (Autônomo)', brokerSplit: 100, agencyFee: 0, taxRate: 6 },
    { id: 'imob50', name: 'Imobiliária Tradicional (50/50)', brokerSplit: 50, agencyFee: 0, taxRate: 0 },
    { id: 'franchise', name: 'Franquia Premium (70/30)', brokerSplit: 70, agencyFee: 1500, taxRate: 6 },
    { id: 'custom', name: 'Personalizado', brokerSplit: 0, agencyFee: 0, taxRate: 0 },
  ];

  // Calculator State
  const [selectedRuleId, setSelectedRuleId] = useState('imob50');
  const [customSplit, setCustomSplit] = useState(50);
  const [propertyValue, setPropertyValue] = useState(500000);
  const [marketCommission, setMarketCommission] = useState(6); // 6% Standard in Brazil
  const [marketingCost, setMarketingCost] = useState(500); // SuperAds cost

  // Derived calculations
  const currentRule = commissionRules.find(r => r.id === selectedRuleId) || commissionRules[0];
  const activeSplit = selectedRuleId === 'custom' ? customSplit : currentRule.brokerSplit;
  
  const totalCommission = propertyValue * (marketCommission / 100);
  // Platform fee is 5% of the TOTAL commission generated
  const platformFee = totalCommission * 0.05;

  const brokerGross = totalCommission * (activeSplit / 100);
  const commissionAfterPlatformFee = totalCommission - platformFee;
  const brokerShareAfterFee = commissionAfterPlatformFee * (activeSplit / 100);

  const taxes = brokerShareAfterFee * (currentRule.taxRate / 100);
  const netIncome = brokerShareAfterFee - taxes - currentRule.agencyFee - marketingCost;
  const roi = marketingCost > 0 ? ((netIncome - marketingCost) / marketingCost) * 100 : 0;

  // Projection Data (Mocked based on pipeline)
  const projectionData = [
    { month: 'Atual', value: user.credits, type: 'realized' },
    { month: '+30d', value: walletStats.pending * 0.4, type: 'pending' }, // 40% probability
    { month: '+60d', value: walletStats.pending * 0.8, type: 'pending' }, // cumulative
    { month: '+90d', value: walletStats.projected, type: 'projected' },
  ];

  const handleDeposit = () => {
    if (paymentMethod === 'pix') {
      setShowPixCode(true);
      // Simulate Pix payment after 3 seconds
      setTimeout(() => {
        onUpdateCredits(depositAmount);
        setTransactions(prev => [{
            id: `t${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            description: 'Depósito via Pix',
            amount: depositAmount,
            type: 'credit',
            method: 'pix',
            status: 'completed'
        }, ...prev]);
        setShowPixCode(false);
        setIsDepositModalOpen(false);
        triggerNotify("Pagamento Pix confirmado! R$ " + depositAmount.toLocaleString('pt-BR') + " adicionados com sucesso.", "success");
      }, 4000);
    } else {
        // Card Simulation
        onUpdateCredits(depositAmount);
        setTransactions(prev => [{
            id: `t${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            description: 'Recarga Cartão Crédito',
            amount: depositAmount,
            type: 'credit',
            method: 'card',
            status: 'completed'
        }, ...prev]);
        setIsDepositModalOpen(false);
        triggerNotify("Cobrança no cartão realizada com sucesso! R$ " + depositAmount.toLocaleString('pt-BR') + " creditados.", "success");
    }
  };

  return (
    <div className="space-y-8 pb-12 relative">
      {notifyMsg && (
        <div className={`p-4 rounded-xl border flex items-center justify-between shadow-lg animate-fade-in ${notifyMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold text-sm">{notifyMsg.text}</span>
          </div>
          <button onClick={() => setNotifyMsg(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1">✕</button>
        </div>
      )}
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <Wallet className="text-emerald-600" /> Gestão Financeira
          </h1>
          <p className="text-slate-500">Calculadora de lucros, projeções e controle de comissões.</p>
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setIsDepositModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-200 flex items-center gap-2"
            >
                <Plus size={18} /> Adicionar Fundos
            </button>
            <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold border border-slate-800">
                <Coins size={18} className="text-amber-400" />
                R$ {user.credits.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: CALCULATOR & HISTORY */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Calculator Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
               <h2 className="text-xl font-bold flex items-center gap-2">
                 <Calculator className="text-cyan-400" /> Simulador de Lucro Real
               </h2>
               <div className="text-xs font-medium bg-white/10 px-3 py-1 rounded-full">
                 Powered by SuperBroker
               </div>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
               {/* Inputs */}
               <div className="space-y-5">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Regra da Imobiliária</label>
                    <select 
                      value={selectedRuleId}
                      onChange={(e) => setSelectedRuleId(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {commissionRules.map(rule => (
                        <option key={rule.id} value={rule.id}>{rule.name}</option>
                      ))}
                    </select>
                  </div>

                  {selectedRuleId === 'custom' && (
                    <div className="animate-fade-in">
                       <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Seu Split (%)</label>
                       <div className="flex items-center gap-2">
                          <input 
                            type="range" 
                            min="10" 
                            max="100" 
                            value={customSplit} 
                            onChange={(e) => setCustomSplit(Number(e.target.value))}
                            className="flex-1 accent-indigo-600"
                          />
                          <span className="font-bold text-slate-800 w-12 text-right">{customSplit}%</span>
                       </div>
                    </div>
                  )}

                  <div>
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Valor do Imóvel</label>
                     <div className="relative">
                       <span className="absolute left-4 top-3.5 text-slate-400 font-bold">R$</span>
                       <input 
                         type="number" 
                         value={propertyValue}
                         onChange={(e) => setPropertyValue(Number(e.target.value))}
                         className="w-full pl-10 p-3 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-indigo-500"
                       />
                     </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Comissão (%)</label>
                      <input 
                         type="number" 
                         value={marketCommission}
                         onChange={(e) => setMarketCommission(Number(e.target.value))}
                         className="w-full p-3 border border-slate-200 rounded-xl text-slate-700 outline-none"
                       />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Investimento (Ads)</label>
                      <input 
                         type="number" 
                         value={marketingCost}
                         onChange={(e) => setMarketingCost(Number(e.target.value))}
                         className="w-full p-3 border border-slate-200 rounded-xl text-slate-700 outline-none"
                       />
                    </div>
                  </div>
               </div>

               {/* Results */}
               <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between">
                  <div className="space-y-3">
                     <div className="flex justify-between text-sm text-slate-500">
                        <span>Comissão Total (Bruta)</span>
                        <span className="font-medium">R$ {totalCommission.toLocaleString('pt-BR')}</span>
                     </div>
                     <div className="flex justify-between text-sm text-indigo-600 bg-indigo-50 p-1.5 rounded">
                        <span className="flex items-center gap-1"><Info size={12}/> Taxa SuperBroker (5%)</span>
                        <span className="font-medium">- R$ {platformFee.toLocaleString('pt-BR')}</span>
                     </div>
                     <div className="flex justify-between text-sm text-slate-500">
                        <span>Imobiliária / Taxas</span>
                        <span className="font-medium text-red-400">- R$ {(taxes + currentRule.agencyFee + (totalCommission - platformFee - brokerShareAfterFee)).toLocaleString('pt-BR')}</span>
                     </div>
                     <div className="flex justify-between text-sm text-slate-500">
                        <span>Custo Marketing</span>
                        <span className="font-medium text-red-400">- R$ {marketingCost.toLocaleString('pt-BR')}</span>
                     </div>
                     <div className="border-t border-slate-200 my-2"></div>
                  </div>

                  <div>
                     <p className="text-center text-slate-400 text-xs font-bold uppercase mb-1">Seu Lucro Líquido</p>
                     <div className="text-center text-4xl font-black text-emerald-600 tracking-tight">
                        R$ {netIncome.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                     </div>
                     {roi > 0 && (
                       <div className="text-center mt-2">
                          <span className="inline-block bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded-lg">
                             ROI: {roi.toFixed(0)}%
                          </span>
                       </div>
                     )}
                  </div>
               </div>
            </div>
          </div>

          {/* Transaction History (NEW) */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                   <History className="text-indigo-600" /> Histórico de Movimentações
                </h3>
             </div>
             <div className="overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-4 py-3">Data</th>
                            <th className="px-4 py-3">Descrição</th>
                            <th className="px-4 py-3">Método</th>
                            <th className="px-4 py-3 text-right">Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map(t => (
                            <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-3 text-slate-500">{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                                <td className="px-4 py-3 font-medium text-slate-700">{t.description}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                        t.method === 'pix' ? 'bg-emerald-100 text-emerald-700' :
                                        t.method === 'card' ? 'bg-indigo-100 text-indigo-700' :
                                        t.method === 'platform_fee' ? 'bg-amber-100 text-amber-700' :
                                        'bg-slate-100 text-slate-600'
                                    }`}>
                                        {t.method === 'campaign_spend' ? 'Anúncio' : t.method === 'platform_fee' ? 'Taxa 5%' : t.method}
                                    </span>
                                </td>
                                <td className={`px-4 py-3 text-right font-bold ${t.type === 'credit' ? 'text-emerald-600' : 'text-red-500'}`}>
                                    {t.type === 'credit' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SUMMARY & CHARTS */}
        <div className="space-y-6">
           
           {/* Total Summary Card */}
           <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
              
              <h3 className="text-indigo-200 font-medium mb-4 flex items-center gap-2"><Briefcase size={18}/> Carteira Total</h3>
              
              <div className="mb-6">
                 <span className="text-4xl font-bold block">R$ {(user.credits + walletStats.pending).toLocaleString('pt-BR')}</span>
                 <span className="text-sm text-indigo-300">Potencial acumulado (Saldo + A Receber)</span>
              </div>

              <div className="space-y-3">
                 <div className="bg-white/10 rounded-xl p-3 flex justify-between items-center">
                    <span className="text-sm">Saldo Disponível (Ads)</span>
                    <span className="font-bold text-emerald-300">R$ {user.credits.toLocaleString('pt-BR')}</span>
                 </div>
                 <div className="bg-white/10 rounded-xl p-3 flex justify-between items-center">
                    <span className="text-sm">A Receber (Contratos)</span>
                    <span className="font-bold text-cyan-300">R$ {walletStats.pending.toLocaleString('pt-BR')}</span>
                 </div>
              </div>
           </div>

           {/* Projections Chart */}
           <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                   <TrendingUp className="text-indigo-600" /> Fluxo de Caixa Futuro
                </h3>
             </div>
             <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={projectionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        cursor={{fill: '#f1f5f9'}}
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                        formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Valor']}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                        {projectionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.type === 'realized' ? '#10b981' : entry.type === 'pending' ? '#6366f1' : '#cbd5e1'} />
                        ))}
                      </Bar>
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </div>

           {/* Efficiency Metrics */}
           <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <PieChart className="text-amber-500" /> Distribuição Média
              </h3>
              <div className="space-y-4">
                 <div>
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                       <span>Corretor (Você)</span>
                       <span>{activeSplit}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                       <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${activeSplit}%` }}></div>
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                       <span>Imobiliária/Parceiros</span>
                       <span>{100 - activeSplit}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${100 - activeSplit}%` }}></div>
                    </div>
                 </div>
              </div>
           </div>

        </div>
      </div>

      {/* DEPOSIT MODAL */}
      {isDepositModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in">
                  <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                      <h3 className="font-bold text-lg flex items-center gap-2"><Plus size={20} className="text-emerald-400" /> Adicionar Fundos</h3>
                      <button onClick={() => setIsDepositModalOpen(false)} className="hover:bg-white/10 p-2 rounded-full transition-colors">✕</button>
                  </div>
                  
                  <div className="p-6">
                      {/* Tabs */}
                      <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                          <button 
                            onClick={() => { setPaymentMethod('pix'); setShowPixCode(false); }}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${paymentMethod === 'pix' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}
                          >
                            <QrCode size={16} /> Pix
                          </button>
                          <button 
                            onClick={() => setPaymentMethod('card')}
                            className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${paymentMethod === 'card' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                          >
                            <CreditCard size={16} /> Cartão
                          </button>
                      </div>

                      {/* Amount Selection */}
                      <div className="mb-6">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 block">Valor da Recarga</label>
                          <div className="grid grid-cols-3 gap-3 mb-3">
                              {[100, 300, 500].map(val => (
                                  <button 
                                    key={val} 
                                    onClick={() => setDepositAmount(val)}
                                    className={`py-2 rounded-lg border text-sm font-bold transition-all ${depositAmount === val ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-emerald-200'}`}
                                  >
                                      R$ {val}
                                  </button>
                              ))}
                          </div>
                          <div className="relative">
                            <span className="absolute left-4 top-3.5 text-slate-400 font-bold">R$</span>
                            <input 
                                type="number" 
                                value={depositAmount}
                                onChange={(e) => setDepositAmount(Number(e.target.value))}
                                className="w-full pl-10 p-3 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-indigo-500"
                            />
                         </div>
                      </div>

                      {paymentMethod === 'pix' ? (
                          <div className="text-center">
                              {!showPixCode ? (
                                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-4">
                                      <p className="text-sm text-emerald-800 mb-2">O pagamento via Pix é instantâneo e libera seu saldo na hora.</p>
                                      <button onClick={handleDeposit} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                                          <QrCode size={18} /> Gerar QR Code Pix
                                      </button>
                                  </div>
                              ) : (
                                  <div className="animate-fade-in">
                                      <div className="w-48 h-48 bg-slate-100 mx-auto rounded-xl flex items-center justify-center mb-4 border-2 border-dashed border-slate-300">
                                          <QrCode size={100} className="text-slate-800" />
                                          {/* Mock QR Code Image would go here */}
                                      </div>
                                      <p className="text-xs text-slate-500 mb-4">Escaneie o QR Code acima ou copie o código abaixo:</p>
                                      <div className="flex gap-2 mb-4">
                                          <input type="text" readOnly value="00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-426614174000520400005303986540510.005802BR5913SuperBroker6008Sao Paulo62070503***63041A2B" className="flex-1 bg-slate-100 text-slate-500 text-xs p-2 rounded border border-slate-200 truncate" />
                                          <button className="bg-slate-200 hover:bg-slate-300 text-slate-700 p-2 rounded transition-colors" title="Copiar"><Copy size={16} /></button>
                                      </div>
                                      <div className="flex items-center justify-center gap-2 text-sm text-emerald-600 font-bold animate-pulse">
                                          <Clock size={16} /> Aguardando pagamento...
                                      </div>
                                  </div>
                              )}
                          </div>
                      ) : (
                          <div className="space-y-4">
                              <div>
                                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 block">Número do Cartão</label>
                                  <input type="text" placeholder="0000 0000 0000 0000" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500" />
                              </div>
                              <div className="flex gap-4">
                                  <div className="flex-1">
                                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 block">Validade</label>
                                      <input type="text" placeholder="MM/AA" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500" />
                                  </div>
                                  <div className="w-1/3">
                                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 block">CVV</label>
                                      <input type="text" placeholder="123" className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-indigo-500" />
                                  </div>
                              </div>
                              <div className="pt-2">
                                  <button onClick={handleDeposit} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                                      <CheckCircle size={18} /> Confirmar Pagamento
                                  </button>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
