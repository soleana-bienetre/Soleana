import { supabase } from './supabase';
import { adminLogout, getAdminToken } from './adminAuth';

type FilterValue = string | number | boolean | null;

export type AdminFilter = {
  column: string;
  operator?: 'eq';
  value: FilterValue;
};

export type AdminOrder = {
  column: string;
  ascending?: boolean;
};

export type AdminResource =
  | 'contacts' | 'reviews' | 'blog_articles' | 'tarifs' | 'gift_cards' | 'gift_card_requests'
  | 'popups' | 'site_images' | 'cta_clicks';

export type AdminBucket = 'Images du site' | 'blog-images';

type AdminRequestPayload =
  | {
      op: 'select';
      resource: AdminResource;
      columns?: string;
      filters?: AdminFilter[];
      order?: AdminOrder[];
      single?: boolean;
    }
  | {
      op: 'count';
      resource: AdminResource;
      filters?: AdminFilter[];
    }
  | {
      op: 'insert';
      resource: AdminResource;
      data: Record<string, unknown>;
      columns?: string;
      single?: boolean;
    }
  | {
      op: 'update';
      resource: AdminResource;
      data: Record<string, unknown>;
      filters: AdminFilter[];
      columns?: string;
      single?: boolean;
    }
  | {
      op: 'delete';
      resource: AdminResource;
      filters: AdminFilter[];
    }
  | {
      op: 'upsert';
      resource: 'site_images';
      data: Record<string, unknown>;
    }
  | {
      op: 'signUpload';
      bucket: AdminBucket;
      path: string;
    };

/** Toutes les opérations d'administration passent par la fonction serveur : aucune clé secrète dans le navigateur. */
async function callAdmin<T>(payload: AdminRequestPayload): Promise<T> {
  const response = await fetch('/.netlify/functions/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAdminToken() ?? ''}` },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    adminLogout();
    window.location.assign('/admin');
    throw new Error('Session expirée, reconnectez-vous.');
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error ?? `Erreur serveur (${response.status}).`);
  return body as T;
}

export async function adminRequest<T>(payload: Exclude<AdminRequestPayload, { op: 'signUpload' }>): Promise<T> {
  const { data } = await callAdmin<{ data: T }>(payload);
  return data;
}

/** Envoie une image WebP (remplace le fichier de même nom) et renvoie son URL publique. */
export async function adminUpload(
  bucket: AdminBucket,
  path: string,
  file: Blob,
  cacheControl = '3600'
): Promise<string> {
  const { token, publicUrl } = await callAdmin<{ token: string; publicUrl: string }>({ op: 'signUpload', bucket, path });
  const { error } = await supabase.storage
    .from(bucket)
    .uploadToSignedUrl(path, token, file, { contentType: 'image/webp', cacheControl, upsert: true });
  if (error) throw new Error(error.message);
  return publicUrl;
}
