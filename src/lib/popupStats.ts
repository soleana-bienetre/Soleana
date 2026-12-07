import { supabase } from './supabase';

/** Valeur de la colonne `page` de `cta_clicks` réservée aux événements du pop-up. */
export const OFFER_POPUP_PAGE = 'popup-offre-noel';

export const OFFER_POPUP_BUTTONS = [
  'Massage Ayurvédique',
  'Massage Balinais',
  'Kobido',
  'Madérothérapie',
  'Carte cadeau',
  'Réserver sur Planity',
] as const;

export type OfferPopupButton = (typeof OFFER_POPUP_BUTTONS)[number];

/** `affichage` : ouverture automatique ; `reouverture` : via le bouton flottant. */
export type OfferPopupEvent = 'affichage' | 'reouverture' | 'fermeture' | `clic:${OfferPopupButton}`;

/** Comptage anonyme : aucun identifiant de visiteur n'est enregistré. */
export async function trackOfferPopup(event: OfferPopupEvent) {
  // Les essais en local ne doivent pas fausser les statistiques du site.
  if (import.meta.env.DEV) {
    console.info('[pop-up offre]', event);
    return;
  }
  await supabase.from('cta_clicks').insert({ page: OFFER_POPUP_PAGE, button_label: event });
}
