import { createClient } from '@supabase/supabase-js';

function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Variable d'environnement manquante: ${name}`);
  }

  return value;
}

// Accès écrits un par un : un accès dynamique à import.meta.env ferait embarquer
// toutes les variables VITE_ dans le JavaScript public.
const supabaseUrl = required(import.meta.env.VITE_SUPABASE_URL, 'VITE_SUPABASE_URL');
const supabaseAnonKey = required(import.meta.env.VITE_SUPABASE_ANON_KEY, 'VITE_SUPABASE_ANON_KEY');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Contact = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  created_at: string;
  is_read: boolean;
};

export type Review = {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  service?: string;
  date?: string;
  initials: string;
  published: boolean;
  created_at: string;
};

export type Tarif = {
  id: string;
  category_id: string;
  category_label: string;
  category_order: number;
  name: string;
  price: string;
  note?: string;
  item_order: number;
  visible: boolean;
  created_at: string;
  updated_at: string;
};

export type GiftCard = {
  id: string;
  title: string;
  description?: string;
  price?: string;
  image_url?: string;
  card_order: number;
  visible: boolean;
  created_at: string;
  updated_at: string;
};

export type GiftCardRequest = {
  id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone?: string;
  recipient?: string;
  gift_choice?: string;
  amount?: string;
  message?: string;
  delivery_method?: string;
  postal_address?: string;
  status: string;
  is_read: boolean;
  created_at: string;
};

export type BlogArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  meta_title?: string;
  meta_description?: string;
  og_image_url?: string;
  og_image_alt?: string;
  category?: string;
  tags?: string[];
  read_time: number;
  published: boolean;
  featured?: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
};
