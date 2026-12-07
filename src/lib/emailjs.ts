function required(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Variable d'environnement manquante: ${name}`);
  }

  return value;
}

// Accès écrits un par un : un accès dynamique à import.meta.env ferait embarquer
// toutes les variables VITE_ dans le JavaScript public.
export const EMAILJS_CONFIG = {
  publicKey: required(import.meta.env.VITE_EMAILJS_PUBLIC_KEY, 'VITE_EMAILJS_PUBLIC_KEY'),
  serviceId: required(import.meta.env.VITE_EMAILJS_SERVICE_ID, 'VITE_EMAILJS_SERVICE_ID'),
  templateClientId: required(import.meta.env.VITE_EMAILJS_TEMPLATE_CLIENT_ID, 'VITE_EMAILJS_TEMPLATE_CLIENT_ID'),
  templateAdminId: required(import.meta.env.VITE_EMAILJS_TEMPLATE_ADMIN_ID, 'VITE_EMAILJS_TEMPLATE_ADMIN_ID'),
};

export const ADMIN_EMAIL = required(import.meta.env.VITE_ADMIN_EMAIL, 'VITE_ADMIN_EMAIL');
