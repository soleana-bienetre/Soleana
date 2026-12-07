/** Offre de Noël : valable pour tout achat jusqu'au 31 décembre 2026 inclus (heure de Paris). */
const OFFER_END = new Date('2027-01-01T00:00:00+01:00').getTime();

export const isChristmasOfferActive = () => Date.now() < OFFER_END;
