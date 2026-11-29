import type { BlogArticle, GiftCard, Tarif } from './supabase';

/** Données Supabase récupérées au build et intégrées au HTML pré-rendu. */
export type SsgData = {
  images?: Record<string, string>;
  tarifs?: Tarif[];
  articles?: BlogArticle[];
  article?: BlogArticle;
  giftCards?: GiftCard[];
};

declare global {
  interface Window { __SSG__?: SsgData }
}

let data: SsgData = typeof window !== 'undefined' ? window.__SSG__ ?? {} : {};

export const getSsgData = () => data;
export const setSsgData = (next: SsgData) => { data = next; };
