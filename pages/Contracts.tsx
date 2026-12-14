
import React, { useState } from 'react';
import { FileText, Plus, Scale, PenTool, Download, UserCheck, Building2, ChevronRight, Loader2, AlertTriangle, CheckCircle, Printer, Send, FileSignature, Mail, ShieldCheck, Lock, Edit3, Sparkles } from 'lucide-react';
import { Property, User, Contract, ContractType } from '../types';
import { generateLegalContract } from '../services/geminiService';
import { createEnvelope, Signer } from '../services/docusignService';

interface ContractsProps {
  properties: Property[];
  user: User;
}

export const Contracts: React.FC<ContractsProps> = ({ properties, user }) => {
  const [view, setView] = useState<'list' | 'create'>('list');
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form State
  const [contractType, setContractType] = useState<ContractType>('purchase_sale');
  const [partyA, setPartyA] = useState(''); 
  const [partyAEmail, setPartyAEmail] = useState(''); 
  const [partyB, setPartyB] = useState(''); 
  const [partyBEmail, setPartyBEmail] = useState(''); 
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [conditions, setConditions] = useState('');
  
  // Result
  const [generatedContract, setGeneratedContract] = useState<string>('');
  const [isDigitalStampActive, setIsDigitalStampActive] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  const showNotify = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const resetForm = () => {
    setPartyA(''); setPartyB(''); setPartyAEmail(''); setPartyBEmail(''); setSelectedPropertyId(''); setConditions(''); setGeneratedContract('');
    setIsDigitalStampActive(false); setStep(1);
  };

  const handleGenerate = async () => {
    if (!partyA || !partyB || !selectedPropertyId) return;
    setIsLoading(true);
    const property = properties.find(p => p.id === selectedPropertyId);
    const propDetails = property ? `${property.type} em ${property.location}. R$ ${property.price.toLocaleString('pt-BR')}` : '';

    try {
      const result = await generateLegalContract(contractType, partyA, partyB, propDetails, conditions);
      setGeneratedContract(result);
      setIsDigitalStampActive(true);
      setStep(3);
    } catch (e) {
      showNotify("Erro ao gerar contrato jurídico.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (sendToDocuSign: boolean = false) => {
    let envelopeId = undefined;
    let status: Contract['status'] = 'draft';

    if (sendToDocuSign) {
       if (!partyAEmail || !partyBEmail) return showNotify("E-mails das partes são obrigatórios para DocuSign.", "error");
       setIsLoading(true);
       try {
           const docusignResult = await createEnvelope(`Contrato - ${new Date().toLocaleDateString()}`, generatedContract, [
               { name: partyA, email: partyAEmail, recipientId: '1', roleName: 'Contratante' },
               { name: partyB, email: partyBEmail, recipientId: '2', roleName: 'Contratado' }
           ]);
           envelopeId = docusignResult.envelopeId;
           status = 'awaiting_signature';
           showNotify("Documento enviado para DocuSign com sucesso!", "success");
       } catch (error) {
           showNotify("Erro ao conectar com DocuSign.", "error");
           return;
       } finally {
           setIsLoading(false);
       }
    }

    setView('list');
    resetForm();
  };

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-fade-in relative">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[100] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-fade-in text-white ${
          notification.type === 'error' ? 'bg-rose-600 border border-rose-400' : 'bg-emerald-600 border border-emerald-400'
        }`}>
          {notification.type === 'error' ? <AlertTriangle size={16} /> : <CheckCircle size={16} />}
          {notification.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
            <Scale className="text-indigo-600" /> SuperContracts <span className="text-[10px] bg-indigo-600 text-white px-3 py-1 rounded-full uppercase tracking-[0.2em] font-black">Legal IA</span>
          </h1>
          <p className="text-slate-500 font-bold text-sm">Gerador Jurídico Profissional com Base no Código Civil Brasileiro.</p>
        </div>
        {view === 'list' && (
          <button onClick={() => { resetForm(); setView('create'); }} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-indigo-100 transition-all hover:-translate-y-1">
            <Plus size={20} /> Novo Contrato
          </button>
        )}
      </div>

      {view === 'create' && (
        <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col md:flex-row min-h-[700px] animate-scale-in">
          {/* Sidebar de Progresso */}
          <div className="w-full md:w-80 bg-slate-50 p-10 border-r border-slate-100 space-y-10">
             {[
               { n: 1, label: 'Signatários', icon: UserCheck },
               { n: 2, label: 'Objeto & IA', icon: PenTool },
               { n: 3, label: 'Revisão Jurídica', icon: Edit3 }
             ].map((s) => (
               <div key={s.n} className={`flex items-center gap-4 transition-all ${step === s.n ? 'opacity-100' : 'opacity-30'}`}>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm border-2 ${step === s.n ? 'border-indigo-600 bg-white text-indigo-600 shadow-lg' : 'border-slate-300 text-slate-400'}`}>
                     {step > s.n ? <CheckCircle size={20} className="text-emerald-500" /> : s.n}
                  </div>
                  <span className="font-black text-xs uppercase tracking-widest">{s.label}</span>
               </div>
             ))}
             <div className="pt-10 space-y-4">
                <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 shadow-sm">
                    <p className="text-[10px] text-amber-900 font-black uppercase flex items-center gap-2 mb-2"><AlertTriangle size={14}/> Atenção Jurídica</p>
                    <p className="text-[11px] text-amber-800 leading-relaxed font-bold opacity-80">A IA gera sugestões. Recomendamos revisão de um advogado para cláusulas de alta complexidade.</p>
                </div>
             </div>
          </div>

          <div className="flex-1 p-12 overflow-y-auto">
             {step === 1 && (
                <div className="space-y-8 animate-fade-in max-w-2xl">
                   <h3 className="text-2xl font-black text-slate-800 tracking-tight">Identifique as Partes</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Parte A (Vendedor/Imob)</label>
                         <input type="text" value={partyA} onChange={e => setPartyA(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 font-bold" placeholder="Nome Completo" />
                         <input type="email" value={partyAEmail} onChange={e => setPartyAEmail(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 text-sm" placeholder="email@vendedor.com" />
                      </div>
                      <div className="space-y-4">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Parte B (Comprador/Locatário)</label>
                         <input type="text" value={partyB} onChange={e => setPartyB(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 font-bold" placeholder="Nome Completo" />
                         <input type="email" value={partyBEmail} onChange={e => setPartyBEmail(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 text-sm" placeholder="email@comprador.com" />
                      </div>
                   </div>
                   <button onClick={() => setStep(2)} disabled={!partyA || !partyB} className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black flex items-center gap-2 uppercase tracking-widest text-xs shadow-2xl disabled:opacity-30 transition-all hover:scale-[1.02]">Continuar <ChevronRight size={18}/></button>
                </div>
             )}

             {step === 2 && (
                <div className="space-y-8 animate-fade-in max-w-2xl">
                   <h3 className="text-2xl font-black text-slate-800 tracking-tight">Objeto & Condições</h3>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vincular Imóvel</label>
                      {properties.map(p => (
                         <button key={p.id} onClick={() => setSelectedPropertyId(p.id)} className={`w-full flex items-center gap-5 p-5 rounded-[2rem] border-2 transition-all ${selectedPropertyId === p.id ? 'border-indigo-600 bg-indigo-50 shadow-xl' : 'border-slate-100 hover:bg-slate-50'}`}>
                            <img src={p.imageUrl} className="w-20 h-20 rounded-2xl object-cover shadow-md" alt="" />
                            <div className="text-left flex-1">
                               <p className="font-black text-slate-800 text-base">{p.title}</p>
                               <p className="text-xs text-slate-400 font-bold">{p.location}</p>
                            </div>
                            {selectedPropertyId === p.id && <CheckCircle className="text-indigo-600" size={24} />}
                         </button>
                      ))}
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Condições Particulares</label>
                      <textarea value={conditions} onChange={e => setConditions(e.target.value)} className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[2rem] h-40 font-bold text-sm outline-none focus:border-indigo-500 shadow-inner" placeholder="Ex: Pagamento 50% ato + 50% na escritura. Comissão de 6%..." />
                   </div>
                   <div className="flex gap-4">
                      <button onClick={() => setStep(1)} className="px-8 py-5 text-slate-400 font-black uppercase text-[10px] tracking-widest">Voltar</button>
                      <button onClick={handleGenerate} disabled={isLoading || !selectedPropertyId} className="flex-1 bg-indigo-600 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700">
                         {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles className="text-amber-400" />}
                         {isLoading ? 'Redigindo Minuta Jurídica...' : 'Gerar Contrato Profissional'}
                      </button>
                   </div>
                </div>
             )}

             {step === 3 && (
                <div className="h-full flex flex-col animate-fade-in space-y-6">
                   <div className="flex justify-between items-center bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <h3 className="font-black text-slate-800 text-xl flex items-center gap-3"><ShieldCheck className="text-emerald-500" /> Revisão Final</h3>
                      <div className="flex gap-3">
                         <button onClick={() => window.print()} className="p-4 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-sm"><Printer size={20}/></button>
                         <button onClick={() => handleSave(true)} className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl"><FileSignature size={20} className="text-cyan-400"/> DocuSign</button>
                      </div>
                   </div>
                   
                   <div className="relative flex-1 group bg-white shadow-2xl rounded-[2.5rem] border border-slate-100">
                      <textarea value={generatedContract} onChange={e => setGeneratedContract(e.target.value)} className="w-full h-full p-12 font-serif text-sm leading-relaxed text-slate-700 resize-none outline-none rounded-[2.5rem] focus:ring-4 focus:ring-indigo-100 transition-all" />
                      
                      {isDigitalStampActive && (
                        <div className="absolute top-12 right-12 opacity-20 pointer-events-none rotate-12 transition-opacity group-hover:opacity-10">
                           <div className="w-40 h-40 border-8 border-indigo-600 rounded-full flex flex-col items-center justify-center p-4 text-indigo-600 font-black text-center text-[10px] uppercase tracking-tighter shadow-xl">
                              <ShieldCheck size={50} className="mb-2" />
                              SuperBroker IA<br/>Verified Contract
                           </div>
                        </div>
                      )}
                   </div>
                </div>
             )}
          </div>
        </div>
      )}

      {view === 'list' && (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-10 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-4 hover:border-indigo-300 transition-all cursor-pointer group" onClick={() => setView('create')}>
               <div className="p-4 bg-slate-50 rounded-full text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all"><Plus size={32}/></div>
               <p className="font-black text-slate-500 uppercase text-xs tracking-widest">Nova Minuta</p>
            </div>
            {/* Lista Mockada de Contratos */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col justify-between">
               <div className="flex justify-between items-start mb-6">
                   <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600"><FileText size={24} /></div>
                   <span className="text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest bg-emerald-50 text-emerald-700 border border-emerald-100">Assinado</span>
               </div>
               <h3 className="font-black text-slate-800 text-lg mb-1">Venda - Apto Jardins</h3>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-6">Compra e Venda</p>
               <button className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">Ver Minuta</button>
            </div>
         </div>
      )}
    </div>
  );
};
