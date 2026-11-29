import { supabaseAdmin } from './supabase';

export const POPUP_BUCKET = 'Images du site';

export type PopupImage = { url: string; alt: string };

export type Popup = {
  id: string;
  title: string;
  message: string;
  link_url: string | null;
  link_label: string | null;
  images: PopupImage[];
  active: boolean;
  start_at: string | null;
  end_at: string | null;
  created_at: string;
  updated_at: string;
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
}

/** Redimensionne (1600 px max) et convertit en WebP dans le navigateur. */
async function toWebp(file: File, maxSize = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Conversion impossible sur ce navigateur.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
  // Certains navigateurs renvoient du PNG quand ils ne savent pas encoder le WebP.
  if (!blob || blob.type !== 'image/webp') {
    throw new Error('Ce navigateur ne sait pas créer de WebP. Utilisez Chrome, Edge ou Firefox.');
  }
  return blob;
}

/** Envoie une photo avec un nom lisible pour le référencement. */
export async function uploadPopupImage(file: File, description: string): Promise<string> {
  const webp = await toWebp(file);
  const name = slugify(description) || 'offre';
  const path = `popups/${name}-soleana-venerque-${Date.now().toString(36)}.webp`;
  const { error } = await supabaseAdmin.storage
    .from(POPUP_BUCKET)
    .upload(path, webp, { contentType: 'image/webp', cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return supabaseAdmin.storage.from(POPUP_BUCKET).getPublicUrl(path).data.publicUrl;
}
