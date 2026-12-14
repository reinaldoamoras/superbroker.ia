
import React, { useState } from 'react';
import { Users, UserPlus, Search, MoreVertical, TrendingUp, Mail, Phone, Shield, Trash2, CheckCircle, X } from 'lucide-react';
import { TeamMember, User } from '../types';

interface TeamManagementProps {
  user: User;
}

const MOCK_TEAM: TeamMember[] = [
  {
    id: 'tm1',
    name: 'Carlos Oliveira',
    email: 'carlos.oliveira@imob.com',
    phone: '11999887766',
    role: 'Corretor',
    commissionSplit: 50,
    creci: '12345-F',
    status: 'active',
    joinedAt: '2023-01-10',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80',
    performance: { activeLeads: 45, salesThisMonth: 1, conversionRate: 3.2 }
  },
  {
    id: 'tm2',
    name: 'Fernanda Lima',
    email: 'fernanda.lima@imob.com',
    phone: '11988776655',
    role: 'Captador',
    commissionSplit: 30,
    creci: '67890-F',
    status: 'active',
    joinedAt: '2023-03-15',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80',
    performance: { activeLeads: 12, salesThisMonth: 0, conversionRate: 0 }
  },
  {
    id: 'tm3',
    name: 'Roberto Gerente',
    email: 'roberto@imob.com',
    phone: '11977665544',
    role: 'Gerente',
    commissionSplit: 10, // Override
    creci: '11223-J',
    status: 'active',
    joinedAt: '2022-05-20',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80',
    performance: { activeLeads: 80, salesThisMonth: 5, conversionRate: 6.5 }
  }
];

export const TeamManagement: React.FC<TeamManagementProps> = ({ user }) => {
  const [team, setTeam] = useState<TeamMember[]>(MOCK_TEAM);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<'Corretor' | 'Gerente' | 'Captador'>('Corretor');
  const [newSplit, setNewSplit] = useState(50);
  const [newCreci, setNewCreci] = useState('');
  const [notify, setNotify] = useState<string | null>(null);

  const triggerNotify = (msg: string) => {
    setNotify(msg);
    setTimeout(() => setNotify(null), 3500);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    const newMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: newName,
      email: newEmail,
      phone: newPhone,
      role: newRole,
      commissionSplit: newSplit,
      creci: newCreci,
      status: 'active',
      joinedAt: new Date().toISOString().split('T')[0],
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(newName)}&background=random`,
      performance: { activeLeads: 0, salesThisMonth: 0, conversionRate: 0 }
    };

    setTeam([...team, newMember]);
    setIsModalOpen(false);
    resetForm();
    triggerNotify(`Membro ${newName} adicionado com sucesso à equipe!`);
  };

  const resetForm = () => {
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewRole('Corretor');
    setNewSplit(50);
    setNewCreci('');
  };

  const handleDelete = (id: string) => {
    const member = team.find(t => t.id === id);
    setTeam(team.filter(t => t.id !== id));
    triggerNotify(member ? `${member.name} removido da equipe.` : 'Membro removido da equipe.');
  };

  const filteredTeam = team.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-fade-in relative">
      {notify && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold text-sm">{notify}</span>
          </div>
          <button onClick={() => setNotify(null)} className="text-slate-400 hover:text-slate-600 text-xs font-bold px-2 py-1">✕</button>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="text-indigo-600" /> Gestão de Equipe
          </h1>
          <p className="text-slate-500">Gerencie corretores, defina comissões e acompanhe a performance do time.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all"
        >
          <UserPlus size={20} /> Adicionar Membro
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                  <Users size={24} />
              </div>
              <div>
                  <p className="text-slate-500 text-sm font-medium">Total de Membros</p>
                  <h3 className="text-2xl font-bold text-slate-800">{team.length}</h3>
              </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                  <TrendingUp size={24} />
              </div>
              <div>
                  <p className="text-slate-500 text-sm font-medium">Vendas no Mês</p>
                  <h3 className="text-2xl font-bold text-slate-800">
                      {team.reduce((acc, curr) => acc + curr.performance.salesThisMonth, 0)}
                  </h3>
              </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
                  <Shield size={24} />
              </div>
              <div>
                  <p className="text-slate-500 text-sm font-medium">Leads Ativos</p>
                  <h3 className="text-2xl font-bold text-slate-800">
                      {team.reduce((acc, curr) => acc + curr.performance.activeLeads, 0)}
                  </h3>
              </div>
          </div>
      </div>

      {/* Team List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
         <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
             <h3 className="font-bold text-lg text-slate-800">Membros da Equipe</h3>
             <div className="relative w-full md:w-64">
                 <Search className="absolute left-3 top-3 text-slate-400" size={16} />
                 <input 
                    type="text" 
                    placeholder="Buscar corretor..." 
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                 />
             </div>
         </div>
         
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                    <tr>
                        <th className="px-6 py-4">Nome / Cargo</th>
                        <th className="px-6 py-4">Contato</th>
                        <th className="px-6 py-4">Split (%)</th>
                        <th className="px-6 py-4">Performance</th>
                        <th className="px-6 py-4 text-center">Status</th>
                        <th className="px-6 py-4 text-right">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredTeam.map(member => (
                        <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                                        <img src={member.avatarUrl} alt={member.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800">{member.name}</p>
                                        <p className="text-xs text-indigo-600 font-medium bg-indigo-50 px-1.5 py-0.5 rounded inline-block mt-0.5">{member.role}</p>
                                        {member.creci && <p className="text-[10px] text-slate-400 mt-0.5">CRECI: {member.creci}</p>}
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-1.5 text-slate-600">
                                        <Mail size={12} className="text-slate-400" /> {member.email}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-600">
                                        <Phone size={12} className="text-slate-400" /> {member.phone}
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">
                                    {member.commissionSplit}%
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-4 text-xs">
                                    <div>
                                        <span className="block font-bold text-slate-800">{member.performance.activeLeads}</span>
                                        <span className="text-slate-400">Leads</span>
                                    </div>
                                    <div className="h-6 w-px bg-slate-200"></div>
                                    <div>
                                        <span className="block font-bold text-green-600">{member.performance.salesThisMonth}</span>
                                        <span className="text-slate-400">Vendas</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                    member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                }`}>
                                    {member.status === 'active' ? <CheckCircle size={10} /> : <X size={10} />}
                                    {member.status === 'active' ? 'Ativo' : 'Inativo'}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => handleDelete(member.id)}
                                  className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                                  title="Remover membro"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {filteredTeam.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                    Nenhum membro encontrado.
                </div>
            )}
         </div>
      </div>

      {/* ADD MEMBER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-fade-in overflow-hidden">
                <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <UserPlus size={20} className="text-cyan-400" /> Novo Membro
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/10 p-1 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleAddMember} className="p-6 space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Nome Completo</label>
                        <input 
                            type="text" 
                            required
                            className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                            value={newName}
                            onChange={e => setNewName(e.target.value)}
                            placeholder="Ex: João da Silva"
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">E-mail Corporativo</label>
                            <input 
                                type="email" 
                                required
                                className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                                value={newEmail}
                                onChange={e => setNewEmail(e.target.value)}
                                placeholder="joao@imob.com"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Telefone/Zap</label>
                            <input 
                                type="text" 
                                className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                                value={newPhone}
                                onChange={e => setNewPhone(e.target.value)}
                                placeholder="(11) 99999-9999"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Cargo</label>
                            <select 
                                className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm bg-white"
                                value={newRole}
                                onChange={e => setNewRole(e.target.value as any)}
                            >
                                <option value="Corretor">Corretor</option>
                                <option value="Captador">Captador</option>
                                <option value="Gerente">Gerente</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Split Comissão (%)</label>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    min="0" max="100"
                                    className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                                    value={newSplit}
                                    onChange={e => setNewSplit(Number(e.target.value))}
                                />
                                <span className="absolute right-3 top-3 text-slate-400 text-sm">%</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase block mb-1">CRECI (Opcional)</label>
                        <input 
                            type="text" 
                            className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm"
                            value={newCreci}
                            onChange={e => setNewCreci(e.target.value)}
                            placeholder="Ex: 12345-F"
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-200 transition-colors"
                        >
                            Salvar Membro
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};
