import React, { useEffect, useState } from 'react';
import { listProperties, listLeads, type LeadRow } from '../services/backendData';
import { listGenerations, type Profile } from '../services/supabase';
import { CanalProListings } from '../components/CanalProListings';

interface DashboardProps {
  profile: Profile | null;
  onNavigate: (tab: string) => void;
}

/** Painel com contagens reais da conta logada — sem métricas fictícias. */
export const Dashboard: React.FC<DashboardProps> = ({ profile, onNavigate }) => {
  const [counts, setCounts] = useState({ properties: 0, active: 0, leads: 0, generations: 0 });
  const [followUps, setFollowUps] = useState<LeadRow[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [properties, leads, generations] = await Promise.all([
          listProperties(), listLeads(), listGenerations(100),
        ]);
        setCounts({
          properties: properties.length,
          active: properties.filter((p) => p.status === 'active').length,
          leads: leads.length,
          generations: generations.length,
        });
        setFollowUps(
          leads
            .filter((l) => l.next_step_at && !l.opt_out && !['sold', 'lost'].includes(l.stage))
            .sort((a, b) => String(a.next_step_at).localeCompare(String(b.next_step_at)))
            .slice(0, 10),
        );
      } catch (err: any) {
        setError(err?.message || 'Não foi possível carregar o painel.');
      }
    })();
  }, []);

  const cards = [
    { label: 'Imóveis cadastrados', value: counts.properties },
    { label: 'Imóveis ativos', value: counts.active },
    { label: 'Leads', value: counts.leads },
    { label: 'Gerações de IA (últimas 100)', value: counts.generations },
    { label: 'Créditos de IA', value: profile?.credits ?? '—' },
    { label: 'Plano', value: profile?.plan ?? '—' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-800">
          Painel{profile?.display_name ? ` de ${profile.display_name}` : ''}
        </h1>
        <p className="text-slate-500 text-sm">Números reais da sua conta.</p>
      </div>
      <CanalProListings />
      {error && <p className="text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 text-sm">{error}</p>}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{card.label}</p>
            <p className="text-3xl font-black text-slate-800 mt-1">{card.value}</p>
          </div>
        ))}
      </div>
      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Próximos follow-ups</h2>
          <button onClick={() => onNavigate('my-data')}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
            Gerenciar imóveis e leads
          </button>
        </div>
        {followUps.length === 0 ? (
          <p className="text-slate-500 text-sm">Nenhum follow-up agendado. Cadastre um lead com próximo passo e data.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {followUps.map((lead) => (
              <li key={lead.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                <span className="font-semibold text-slate-800">{lead.name}</span>
                <span className="text-sm text-slate-500">
                  {lead.next_step || 'Follow-up'} · {new Date(lead.next_step_at as string).toLocaleString('pt-BR')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
