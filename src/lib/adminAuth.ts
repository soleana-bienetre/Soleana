// Le mot de passe est vérifié côté serveur (variable ADMIN_PASSWORD) ; le navigateur
// ne garde qu'un jeton de session signé, valable 12 h.
const AUTH_KEY = 'soleana_admin_token';

/** Renvoie null si la connexion réussit, sinon le message à afficher. */
export async function adminLogin(password: string): Promise<string | null> {
  try {
    const response = await fetch('/.netlify/functions/admin-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const body = await response.json();
    if (!response.ok || !body.token) return body.error ?? 'Connexion impossible.';
    sessionStorage.setItem(AUTH_KEY, body.token);
    return null;
  } catch {
    return 'Connexion impossible : serveur injoignable.';
  }
}

export function adminLogout() {
  sessionStorage.removeItem(AUTH_KEY);
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(AUTH_KEY);
}

/** Confort d'affichage seulement : la vraie vérification est faite par le serveur. */
export function isAdminAuthenticated(): boolean {
  try {
    const payload = getAdminToken()?.split('.')[0];
    if (!payload) return false;
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}
