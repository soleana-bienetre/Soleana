import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Gift, X, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Popup } from '../../lib/popups';
import { isChristmasOfferActive } from '../../lib/offreNoel';

/** Pop-up entièrement piloté depuis /admin/popup. */
export default function SitePopup() {
  const [popup, setPopup] = useState<Popup | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);

  // Une nouvelle version du pop-up (modifié dans l'admin) se réaffiche.
  const seenKey = popup ? `soleana_popup_${popup.id}_${popup.updated_at}` : '';

  useEffect(() => {
    let cancelled = false;
    const now = new Date().toISOString();
    supabase
      .from('popups')
      .select('*')
      .eq('active', true)
      .or(`start_at.is.null,start_at.lte.${now}`)
      .or(`end_at.is.null,end_at.gt.${now}`)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled && data) setPopup(data as Popup);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!popup) return;
    // Pendant l'offre de Noël, seul son pop-up s'ouvre ; celui-ci reste en bouton.
    if (isChristmasOfferActive() || sessionStorage.getItem(seenKey)) {
      setShowBadge(true);
      return;
    }
    const timer = window.setTimeout(() => setIsOpen(true), 1800);
    return () => window.clearTimeout(timer);
  }, [popup, seenKey]);

  const close = useCallback(() => {
    setIsOpen(false);
    setShowBadge(true);
    sessionStorage.setItem(seenKey, '1');
  }, [seenKey]);

  const count = popup?.images.length ?? 0;
  const move = useCallback(
    (step: number) => setIndex((i) => (count ? (i + step + count) % count : 0)),
    [count],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, close, move]);

  if (!popup) return null;

  const image = popup.images[index];
  const label = popup.title || 'Voir l\'offre';
  // Seuls les liens web ou internes sont suivis.
  const link = popup.link_url && /^(https?:\/\/|\/)/.test(popup.link_url) ? popup.link_url : null;

  return (
    <>
      {showBadge && !isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`fixed left-2 sm:left-5 ${isChristmasOfferActive() ? 'bottom-16 sm:bottom-20' : 'bottom-2 sm:bottom-5'} z-40 max-w-[calc(100vw-1rem)] inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-white border border-sand-300 shadow-lg shadow-stone-900/15 text-xs sm:text-sm font-medium text-stone-800 hover:shadow-xl hover:-translate-y-0.5 transition-all animate-fade-up`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-nude-600 text-white">
            <Gift size={16} aria-hidden />
          </span>
          <span className="truncate">{label}</span>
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
            aria-label={label}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md max-h-[96vh] max-h-[96dvh] overflow-y-auto overscroll-contain rounded-2xl sm:rounded-3xl bg-white shadow-2xl animate-fade-up"
          >
            <button
              type="button"
              onClick={close}
              className="absolute top-3 right-3 z-20 h-10 w-10 rounded-full bg-white/95 border border-stone-200 text-stone-600 hover:text-stone-900 shadow flex items-center justify-center"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>

            {image && (
              <div
                className="relative bg-sand-100"
                onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; }}
                onTouchEnd={(e) => {
                  if (touchStart.current === null) return;
                  const delta = e.changedTouches[0].clientX - touchStart.current;
                  if (Math.abs(delta) > 40) move(delta < 0 ? 1 : -1);
                  touchStart.current = null;
                }}
              >
                <img src={image.url} alt={image.alt} className="w-full h-[55vh] object-contain" />
                {count > 1 && (
                  <>
                    <button type="button" onClick={() => move(-1)} aria-label="Photo précédente" className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 shadow flex items-center justify-center text-stone-700">
                      <ChevronLeft size={20} />
                    </button>
                    <button type="button" onClick={() => move(1)} aria-label="Photo suivante" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 shadow flex items-center justify-center text-stone-700">
                      <ChevronRight size={20} />
                    </button>
                    <span className="absolute bottom-2 right-2 rounded-full bg-stone-900/70 px-3 py-1 text-xs text-white">
                      {index + 1} / {count}
                    </span>
                  </>
                )}
              </div>
            )}

            {(popup.title || popup.message || link) && (
              <div className="px-5 py-4 sm:px-7 sm:py-5">
                {popup.title && (
                  <h2 className="font-serif text-2xl sm:text-3xl leading-tight text-stone-900 pr-8">{popup.title}</h2>
                )}
                {popup.message && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600">{popup.message}</p>
                )}
                {link && (
                  <a
                    href={link}
                    target={link.startsWith('/') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 rounded-full bg-nude-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-nude-700 transition-colors"
                  >
                    {popup.link_label || 'En savoir plus'}
                    <ExternalLink size={15} aria-hidden />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
