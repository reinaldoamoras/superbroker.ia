import React, { useEffect, useState } from 'react';
import {
  listProperties, createProperty, updateProperty, deleteProperty,
  listLeads, createLead, updateLead, deleteLead,
  type PropertyRow, type LeadRow,
} from '../services/backendData';

const inputCls = 'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-300';
const btnCls = 'bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-60';
const ghostCls = 'text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100';

const num = (v: string): number | null => {
  const n = Number(String(v).replace(/\./g, '').replace(',', '.'));
  return v.trim() === '' || Number.isNaN(n) ? null : n;
};
const money = (v: number | null) =>
  v === null || v === undefined ? '—' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const STAGES: Record<LeadRow['stage'], string> = {
  new: 'Novo', contacted: 'Contatado', visit: 'Visita', proposal: 'Proposta',
  sold: 'Vendido', lost: 'Perdido', dormant: 'Dormindo',
};

/** CRUD real de imóveis e leads do usuário logado (Supabase + RLS). */
export const MyData: React.FC<{ onChanged?: () => void }> = ({ onChanged }) => {
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<string | null>(null);
  const [prop, setProp] = useState({ title: '', neighborhood: '', price: '', area: '', bedrooms: '', description: '' });
  const [lead, setLead] = useState({ name: '', phone: '', email: '', origin: 'manual', stage: 'new' as LeadRow['stage'], nextStep: '', nextStepAt: '', propertyId: '' });

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [p, l] = await Promise.all([listProperties(), listLeads()]);
      setProperties(p); setLeads(l);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível carregar seus dados.');
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  const saveProperty = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const payload = {
      title: prop.title.trim(),
      neighborhood: prop.neighborhood.trim() || null,
      price: num(prop.price),
      area_m2: num(prop.area),
      bedrooms: num(prop.bedrooms),
      description: prop.description.trim() || null,
    };
    try {
      if (editingProperty) await updateProperty(editingProperty, payload);
      else await createProperty(payload);
      setProp({ title: '', neighborhood: '', price: '', area: '', bedrooms: '', description: '' });
      setEditingProperty(null);
      await load(); onChanged?.();
    } catch (err: any) { setError(err?.message || 'Não foi possível salvar o imóvel.'); }
  };

  const saveLead = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const payload = {
      name: lead.name.trim(),
      phone: lead.phone.trim() || null,
      email: lead.email.trim() || null,
      origin: lead.origin.trim() || 'manual',
      stage: lead.stage,
      next_step: lead.nextStep.trim() || null,
      next_step_at: lead.nextStepAt ? new Date(lead.nextStepAt).toISOString() : null,
      property_id: lead.propertyId || null,
    };
    try {
      if (editingLead) await updateLead(editingLead, payload);
      else await createLead(payload);
      setLead({ name: '', phone: '', email: '', origin: 'manual', stage: 'new', nextStep: '', nextStepAt: '', propertyId: '' });
      setEditingLead(null);
      await load(); onChanged?.();
    } catch (err: any) { setError(err?.message || 'Não foi possível salvar o lead.'); }
  };

  const remove = async (kind: 'property' | 'lead', id: string, label: string) => {
    if (!window.confirm(`Excluir "${label}"?`)) return;
    try {
      if (kind === 'property') await deleteProperty(id); else await deleteLead(id);
      await load(); onChanged?.();
    } catch (err: any) { setError(err?.message || 'Não foi possível excluir.'); }
  };

  if (loading) return <div className="p-8 text-slate-500">Carregando seus dados…</div>;

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-800">Meus imóveis e leads</h1>
        <p className="text-slate-500 text-sm">Dados reais da sua conta. Só você enxerga esta lista.</p>
      </div>
      {error && <p className="text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 text-sm">{error}</p>}

      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="font-bold text-slate-800">{editingProperty ? 'Editar imóvel' : 'Cadastrar imóvel'} ({properties.length})</h2>
        <form onSubmit={saveProperty} className="grid md:grid-cols-3 gap-3">
          <input className={inputCls} required placeholder="Título (ex.: Studio no Paraíso)" value={prop.title}
            onChange={(e) => setProp({ ...prop, title: e.target.value })} />
          <input className={inputCls} placeholder="Bairro" value={prop.neighborhood}
            onChange={(e) => setProp({ ...prop, neighborhood: e.target.value })} />
          <input className={inputCls} placeholder="Preço (R$)" inputMode="decimal" value={prop.price}
            onChange={(e) => setProp({ ...prop, price: e.target.value })} />
          <input className={inputCls} placeholder="Área (m²)" inputMode="decimal" value={prop.area}
            onChange={(e) => setProp({ ...prop, area: e.target.value })} />
          <input className={inputCls} placeholder="Quartos" inputMode="numeric" value={prop.bedrooms}
            onChange={(e) => setProp({ ...prop, bedrooms: e.target.value })} />
          <input className={inputCls} placeholder="Descrição curta" value={prop.description}
            onChange={(e) => setProp({ ...prop, description: e.target.value })} />
          <div className="flex gap-2">
            <button className={btnCls} type="submit">{editingProperty ? 'Salvar alterações' : 'Cadastrar imóvel'}</button>
            {editingProperty && (
              <button type="button" className={ghostCls} onClick={() => { setEditingProperty(null); setProp({ title: '', neighborhood: '', price: '', area: '', bedrooms: '', description: '' }); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
        {properties.length === 0 ? (
          <p className="text-slate-500 text-sm">Nenhum imóvel cadastrado ainda. Cadastre o primeiro acima.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {properties.map((p) => (
              <li key={p.id} className="py-3 flex flex-wrap items-center gap-3 justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{p.title}</p>
                  <p className="text-xs text-slate-500">
                    {[p.neighborhood, p.city].filter(Boolean).join(', ')} · {money(p.price)}
                    {p.area_m2 ? ` · ${p.area_m2} m²` : ''} · {p.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className={ghostCls} onClick={() => {
                    setEditingProperty(p.id);
                    setProp({
                      title: p.title, neighborhood: p.neighborhood || '',
                      price: p.price ? String(p.price) : '', area: p.area_m2 ? String(p.area_m2) : '',
                      bedrooms: p.bedrooms ? String(p.bedrooms) : '', description: p.description || '',
                    });
                  }}>Editar</button>
                  <button className={ghostCls} onClick={() => void remove('property', p.id, p.title)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="font-bold text-slate-800">{editingLead ? 'Editar lead' : 'Cadastrar lead'} ({leads.length})</h2>
        <form onSubmit={saveLead} className="grid md:grid-cols-3 gap-3">
          <input className={inputCls} required placeholder="Nome do lead" value={lead.name}
            onChange={(e) => setLead({ ...lead, name: e.target.value })} />
          <input className={inputCls} placeholder="WhatsApp/telefone" value={lead.phone}
            onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
          <input className={inputCls} type="email" placeholder="E-mail" value={lead.email}
            onChange={(e) => setLead({ ...lead, email: e.target.value })} />
          <select className={inputCls} value={lead.stage}
            onChange={(e) => setLead({ ...lead, stage: e.target.value as LeadRow['stage'] })}>
            {Object.entries(STAGES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select className={inputCls} value={lead.propertyId}
            onChange={(e) => setLead({ ...lead, propertyId: e.target.value })}>
            <option value="">Imóvel de interesse (opcional)</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <input className={inputCls} placeholder="Origem (Canal Pro, indicação…)" value={lead.origin}
            onChange={(e) => setLead({ ...lead, origin: e.target.value })} />
          <input className={inputCls} placeholder="Próximo passo (ex.: enviar simulação)" value={lead.nextStep}
            onChange={(e) => setLead({ ...lead, nextStep: e.target.value })} />
          <input className={inputCls} type="datetime-local" value={lead.nextStepAt}
            onChange={(e) => setLead({ ...lead, nextStepAt: e.target.value })} />
          <div className="flex gap-2">
            <button className={btnCls} type="submit">{editingLead ? 'Salvar alterações' : 'Cadastrar lead'}</button>
            {editingLead && (
              <button type="button" className={ghostCls} onClick={() => setEditingLead(null)}>Cancelar</button>
            )}
          </div>
        </form>
        {leads.length === 0 ? (
          <p className="text-slate-500 text-sm">Nenhum lead cadastrado ainda.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {leads.map((l) => (
              <li key={l.id} className="py-3 flex flex-wrap items-center gap-3 justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{l.name} <span className="text-xs text-indigo-600">{STAGES[l.stage]}</span></p>
                  <p className="text-xs text-slate-500">
                    {[l.phone, l.email, l.origin].filter(Boolean).join(' · ')}
                    {l.next_step ? ` · Próximo: ${l.next_step}` : ''}
                    {l.next_step_at ? ` (${new Date(l.next_step_at).toLocaleString('pt-BR')})` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className={ghostCls} onClick={() => {
                    setEditingLead(l.id);
                    setLead({
                      name: l.name, phone: l.phone || '', email: l.email || '', origin: l.origin,
                      stage: l.stage, nextStep: l.next_step || '',
                      nextStepAt: l.next_step_at ? l.next_step_at.slice(0, 16) : '',
                      propertyId: l.property_id || '',
                    });
                  }}>Editar</button>
                  <button className={ghostCls} onClick={() => void remove('lead', l.id, l.name)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
