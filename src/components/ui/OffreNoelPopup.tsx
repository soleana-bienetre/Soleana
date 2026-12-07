import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ChevronRight, Gift, X } from 'lucide-react';
import { isChristmasOfferActive } from '../../lib/offreNoel';
import { trackOfferPopup, type OfferPopupButton } from '../../lib/popupStats';

const IMAGE = '/offres/offre-noel-massage-cranien-soleana-venerque.webp';
const SESSION_KEY = 'soleana_offre_noel_2026_seen';
const PLANITY_URL = 'https://www.planity.com/soleana-bien-etre-31810-venerque';

const treatments: { label: OfferPopupButton; to: string }[] = [
  { label: 'Massage Ayurvédique', to: '/massages#abhyanga' },
  { label: 'Massage Balinais', to: '/massages#balinais' },
  { label: 'Kobido', to: '/kobido' },
  { label: 'Madérothérapie', to: '/drainage-lymphatique#maderotherapie' },
];

// Flocons et pétales : positions fixes pour un rendu stable d'une ouverture à l'autre.
const flakes = Array.from({ length: 22 }, (_, i) => ({
  symbol: ['❄', '✿', '✦', '❄'][i % 4],
  left: `${(i * 47) % 100}%`,
  fontSize: `${12 + ((i * 7) % 14)}px`,
  animationDuration: `${6 + ((i * 3) % 6)}s`,
  animationDelay: `-${(i * 1.3) % 9}s`,
  color: i % 4 === 1 ? '#f9a8d4' : '#ffffff',
}));

/** Délai d'apparition en cascade du contenu. */
const stagger = (step: number): CSSProperties => ({ animationDelay: `${0.35 + step * 0.09}s` });
const reveal = 'motion-safe:opacity-0 motion-safe:animate-fade-up';

export default function OffreNoelPopup() {
  const [active, setActive] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Ouverture automatique une fois par session
  useEffect(() => {
    if (!isChristmasOfferActive()) return;
    setActive(true);
    if (sessionStorage.getItem(SESSION_KEY)) return;
    const timer = window.setTimeout(() => {
      setIsOpen(true);
      trackOfferPopup('affichage');
    }, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    sessionStorage.setItem(SESSION_KEY, '1');
  }, []);

  // Fermeture sans clic (croix, Échap ou fond)
  const dismiss = useCallback(() => {
    trackOfferPopup('fermeture');
    close();
  }, [close]);

  const choose = (button: OfferPopupButton) => {
    trackOfferPopup(`clic:${button}`);
    close();
  };

  // Échap pour fermer + blocage du scroll de la page quand le pop-up est ouvert
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, dismiss]);

  if (!active) return null;

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          trackOfferPopup('reouverture');
        }}
        className="fixed left-2 bottom-2 sm:left-5 sm:bottom-5 z-40 inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-white border border-sand-300 shadow-lg shadow-stone-900/15 text-left text-xs sm:text-sm font-medium text-stone-800 hover:shadow-xl hover:-translate-y-0.5 transition-all animate-fade-up"
      >
        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-800 text-white">
          <Gift size={16} className="motion-safe:animate-wiggle" aria-hidden />
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white motion-safe:animate-pulse" />
        </span>
        <span className="leading-tight">
          Offre de Noël
          <span className="block text-[11px] sm:text-xs font-normal text-stone-500">30 min de massage offertes</span>
        </span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center p-2 sm:p-6 bg-stone-950/70 backdrop-blur-sm animate-fade-in"
      onClick={dismiss}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden" aria-hidden>
        {flakes.map(({ symbol, ...style }, i) => (
          <span key={i} className="absolute -top-8 animate-snow" style={style}>{symbol}</span>
        ))}
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="offre-noel-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md md:max-w-4xl max-h-[96vh] max-h-[96dvh] motion-safe:animate-pop-in"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          className="absolute top-3 right-3 z-20 h-10 w-10 rounded-full bg-white/95 border border-stone-200 text-stone-600 hover:text-stone-900 hover:rotate-90 shadow flex items-center justify-center transition-all duration-300"
          aria-label="Fermer"
        >
          <X size={18} />
        </button>

        <div className="max-h-[96vh] max-h-[96dvh] overflow-y-auto overscroll-contain rounded-3xl bg-cream shadow-2xl md:grid md:grid-cols-2">
          <div className="bg-sand-200 overflow-hidden">
            <img
              src={IMAGE}
              alt="Offre de Noël Soléana Bien-Être : pour l'achat d'un soin à 80 €, 30 minutes de massage crânien indien offertes, jusqu'au 31 décembre inclus"
              width={900}
              height={1200}
              className="w-full h-auto md:h-full md:object-cover block"
            />
          </div>

          <div className="p-5 sm:p-7 flex flex-col justify-center">
            <p className={`text-xs font-medium uppercase tracking-widest text-rose-800 md:pr-10 ${reveal}`} style={stagger(0)}>
              🎄 Cadeau de Noël
            </p>
            <h2 id="offre-noel-title" className={`mt-2 text-3xl sm:text-4xl text-stone-900 ${reveal}`} style={stagger(1)}>
              30 minutes de massage crânien <em className="text-nude-700">offertes</em>
            </h2>
            <p className={`mt-3 text-sm ${reveal}`} style={stagger(2)}>
              Pour l'achat d'un soin à <strong className="font-semibold text-stone-800">80 €</strong>, profitez du massage
              crânien indien (Shirotchampi). Choisissez votre soin :
            </p>

            <ul className="mt-3 grid gap-2">
              {treatments.map((t, i) => (
                <li key={t.to} className={reveal} style={stagger(3 + i)}>
                  <Link
                    to={t.to}
                    onClick={() => choose(t.label)}
                    className="group flex items-center justify-between rounded-xl border border-sand-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:border-nude-500 hover:bg-nude-50"
                  >
                    {t.label}
                    <ChevronRight size={16} className="text-nude-700 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>

            <p className={`mt-4 rounded-xl bg-sand-200 px-4 py-3 text-xs sm:text-sm text-stone-700 ${reveal}`} style={stagger(7)}>
              🎁 Achat jusqu'au <strong className="font-semibold">31 décembre 2026</strong> inclus
              <br />
              📅 Soins du <strong className="font-semibold">4 janvier au 27 février 2027</strong>
              <br />
              📍 Carte cadeau à l'institut ou en format dématérialisé
            </p>

            <div className={`mt-4 flex flex-col gap-2 ${reveal}`} style={stagger(8)}>
              <Link
                to="/carte-cadeau"
                onClick={() => choose('Carte cadeau')}
                className="relative overflow-hidden flex items-center justify-center gap-2 rounded-full bg-rose-800 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-rose-900"
              >
                <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent motion-safe:animate-shine" aria-hidden />
                <Gift size={16} aria-hidden />
                Offrir une carte cadeau
              </Link>
              <a
                href={PLANITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => choose('Réserver sur Planity')}
                className="flex items-center justify-center gap-2 rounded-full border border-nude-500 px-6 py-3 text-sm font-medium text-nude-800 hover:bg-nude-50"
              >
                <CalendarCheck size={16} aria-hidden />
                Réserver sur Planity
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
