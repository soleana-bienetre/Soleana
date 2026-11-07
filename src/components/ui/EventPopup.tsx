import { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin, Sparkles, X, ExternalLink } from 'lucide-react';

const EVENT_URL = 'https://www.facebook.com/share/191fh2ff4n/?mibextid=wwXIfr';
const EVENT_IMAGE = '/evenements/vente-privee-noel.webp';
const SESSION_KEY = 'soleana_event_vente_privee_noel_2026_seen';

// L'événement se termine le 28 novembre 2026 à 18h (heure de Paris) :
// passé ce moment, le pop-up et le badge disparaissent automatiquement.
const EVENT_END = new Date('2026-11-28T18:00:00+01:00').getTime();

export default function EventPopup() {
  const [expired] = useState(() => Date.now() > EVENT_END);
  const [isOpen, setIsOpen] = useState(false);
  const [showBadge, setShowBadge] = useState(false);

  // Ouverture automatique une fois par session, après la bannière cookies
  useEffect(() => {
    if (expired) return;
    if (sessionStorage.getItem(SESSION_KEY)) {
      setShowBadge(true);
      return;
    }
    const timer = window.setTimeout(() => setIsOpen(true), 1800);
    return () => window.clearTimeout(timer);
  }, [expired]);

  const close = () => {
    setIsOpen(false);
    setShowBadge(true);
    sessionStorage.setItem(SESSION_KEY, '1');
  };

  // Échap pour fermer + blocage du scroll de la page quand le pop-up est ouvert
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (expired) return null;

  return (
    <>
      {showBadge && !isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed left-2 bottom-2 sm:left-5 sm:bottom-5 z-40 max-w-[calc(100vw-1rem)] inline-flex items-center gap-2 pl-2 pr-3 sm:pl-3 sm:pr-4 py-2 sm:py-2.5 rounded-full bg-white border border-sand-300 shadow-lg shadow-stone-900/15 text-xs sm:text-sm font-medium text-stone-800 hover:shadow-xl hover:-translate-y-0.5 transition-all animate-fade-up"
          aria-label="Voir l'invitation à la vente privée de Noël du 28 novembre"
        >
          <span className="relative flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-nude-600 text-white">
            <span className="text-base leading-none" aria-hidden>🎄</span>
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
          </span>
          <span className="text-left leading-tight">
            Vente privée de Noël
            <span className="block text-[11px] sm:text-xs font-normal text-stone-500">Sam. 28 novembre · 14h–18h</span>
          </span>
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center p-2 sm:p-6 bg-stone-950/60 backdrop-blur-sm animate-fade-in"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-popup-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[96vh] max-h-[96dvh] sm:max-h-[92dvh] overflow-y-auto overscroll-contain rounded-2xl sm:rounded-3xl bg-white shadow-2xl animate-fade-up"
          >
            <button
              type="button"
              onClick={close}
              className="absolute top-3 right-3 z-20 h-10 w-10 sm:h-9 sm:w-9 rounded-full bg-white/95 border border-stone-200 text-stone-600 hover:text-stone-900 shadow flex items-center justify-center transition-colors"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>

            <img
              src={EVENT_IMAGE}
              alt="Invitation : Shopping de Noël, vente privée, samedi 28 novembre de 14h à 18h"
              width={1000}
              height={741}
              className="w-full h-auto block rounded-t-2xl sm:rounded-t-3xl"
            />

            <div className="px-4 pt-4 sm:px-7 sm:pt-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-nude-50 border border-nude-200 px-3 py-1 text-xs font-medium uppercase tracking-wider text-nude-800">
                <Sparkles size={13} aria-hidden />
                Invitation · Événement
              </span>

              <h2 id="event-popup-title" className="mt-3 font-serif text-[1.65rem] sm:text-4xl leading-tight text-stone-900">
                Vente privée <span className="italic text-nude-700">shopping de Noël</span>
              </h2>

              <ul className="mt-3 sm:mt-4 flex flex-col gap-1.5 sm:gap-2 text-sm text-stone-700">
                <li className="flex items-center gap-2.5">
                  <CalendarDays size={17} className="text-nude-700 shrink-0" aria-hidden />
                  <span><strong className="font-semibold">Samedi 28 novembre</strong></span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock size={17} className="text-nude-700 shrink-0" aria-hidden />
                  <span><strong className="font-semibold">de 14h à 18h</strong></span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin size={17} className="text-nude-700 shrink-0" aria-hidden />
                  <span>Institut Soléana Bien-Être à Venerque</span>
                </li>
              </ul>

              <div className="mt-3 sm:mt-4 pb-4 sm:pb-5 space-y-3 text-[13px] sm:text-sm leading-relaxed text-stone-600">
                <p>
                  Découvrez la collection de Noël <strong className="font-semibold text-stone-800">Estime&amp;Sens</strong> (cosmétiques
                  et coffrets cadeaux), les parfums et le maquillage <strong className="font-semibold text-stone-800">Chogan</strong> avec
                  Séverine Alba et profitez d'une <strong className="font-semibold text-stone-800">analyse de peau offerte</strong> avec
                  un nouvel outil numérique epiderme-ai de Jordan Chekroun. Vous repartez avec votre routine beauté personnalisée.
                </p>
                <p className="rounded-xl bg-sand-100 px-3 py-2.5 sm:px-4 sm:py-3 text-stone-700">
                  🍪 Douceurs et boissons offertes.<br />
                  👭 Venez accompagnée d'une amie, d'une sœur ou d'une collègue !
                </p>
                <p>
                  Les fêtes approchent : c'est le moment idéal pour commencer son shopping de Noël ou simplement se faire plaisir.
                </p>
              </div>

              <div className="sticky bottom-0 -mx-4 sm:-mx-7 px-4 sm:px-7 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-7 flex gap-2 sm:gap-3 bg-white/95 backdrop-blur border-t border-stone-100 sm:border-t-0">
                <a
                  href={EVENT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full bg-nude-600 px-3 sm:px-6 py-3 text-[13px] sm:text-sm font-semibold text-white shadow-md hover:bg-nude-700 transition-colors"
                >
                  <span className="sm:hidden">Voir sur Facebook</span>
                  <span className="hidden sm:inline">Voir l'événement sur Facebook</span>
                  <ExternalLink size={15} aria-hidden />
                </a>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-stone-200 px-3.5 sm:px-6 py-3 text-[13px] sm:text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                >
                  Plus tard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
