// Real CRUD against Supabase (RLS: only own rows). No mock data.
import { listRows, insertRow, updateRow, deleteRow } from './supabase';
import type { Property } from '../types';

export interface PropertyRow {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  price: number | null;
  neighborhood: string | null;
  city: string;
  property_type: string;
  listing_type: 'sale' | 'rent';
  area_m2: number | null;
  bedrooms: number | null;
  suites: number | null;
  bathrooms: number | null;
  parking_spaces: number | null;
  condo_fee: number | null;
  iptu_monthly: number | null;
  costs_confirmed: boolean;
  image_url: string | null;
  status: 'active' | 'paused' | 'sold' | 'archived';
  source: string;
  canal_pro_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadRow {
  id: string;
  owner_id: string;
  property_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  origin: string;
  stage: 'new' | 'contacted' | 'visit' | 'proposal' | 'sold' | 'lost' | 'dormant';
  temperature: 'cold' | 'warm' | 'hot' | null;
  next_step: string | null;
  next_step_at: string | null;
  last_touch_at: string | null;
  notes: string | null;
  opt_out: boolean;
  created_at: string;
  updated_at: string;
}

export const listProperties = () => listRows<PropertyRow>('properties');
export const createProperty = (row: Partial<PropertyRow>) =>
  insertRow<PropertyRow>('properties', row as Record<string, unknown>);
export const updateProperty = (id: string, fields: Partial<PropertyRow>) =>
  updateRow<PropertyRow>('properties', id, fields as Record<string, unknown>);
export const deleteProperty = (id: string) => deleteRow('properties', id);

export const listLeads = () => listRows<LeadRow>('leads');
export const createLead = (row: Partial<LeadRow>) =>
  insertRow<LeadRow>('leads', row as Record<string, unknown>);
export const updateLead = (id: string, fields: Partial<LeadRow>) =>
  updateRow<LeadRow>('leads', id, fields as Record<string, unknown>);
export const deleteLead = (id: string) => deleteRow('leads', id);

/** Maps a DB row to the Property shape the existing screens already render. */
export function toProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    price: row.price ?? 0,
    location: [row.neighborhood, row.city].filter(Boolean).join(', '),
    type: row.property_type,
    listingType: row.listing_type,
    bedrooms: row.bedrooms ?? 0,
    bathrooms: row.bathrooms ?? 0,
    area: row.area_m2 ?? 0,
    imageUrl: row.image_url || '',
    features: [],
    isPremium: false,
    isDraft: row.status !== 'active',
  };
}
