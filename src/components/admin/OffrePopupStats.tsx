import { OFFER_POPUP_BUTTONS } from '../../lib/popupStats';

export type PopupEventRow = { id: string; created_at: string; button_label: string };

const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)} %` : '—');

function describe(event: string) {
  if (event === 'affichage') return 'Pop-up affiché';
  if (event === 'reouverture') return 'Pop-up rouvert';
  if (event === 'fermeture') return 'Fermé sans cliquer';
  return `Clic : ${event.replace(/^clic:/, '')}`;
}

function Tile({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-6">
      <p className="text-xs text-stone-400 font-medium uppercase tracking-wider mb-2">{label}</p>
      <p className="text-3xl font-serif font-light text-stone-800 leading-none">{value}</p>
      <p className="text-xs text-stone-400 mt-2">{sub}</p>
    </div>
  );
}

const heading = 'font-sans text-sm font-semibold text-stone-700 uppercase tracking-wider';

export default function OffrePopupStats({ rows, loading }: { rows: PopupEventRow[]; loading: boolean }) {
  if (loading) return <div className="h-40 bg-stone-50 rounded-2xl animate-pulse" />;

  const count = (event: string) => rows.filter((r) => r.button_label === event).length;
  const shown = count('affichage');
  const reopened = count('reouverture');
  const closed = count('fermeture');
  const openings = shown + reopened;
  const buttons = OFFER_POPUP_BUTTONS.map((label) => ({ label, count: count(`clic:${label}`) }))
    .sort((a, b) => b.count - a.count);
  const clicked = buttons.reduce((sum, b) => sum + b.count, 0);
  const max = Math.max(...buttons.map((b) => b.count), 1);

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Tile label="Affichages" value={shown} sub="ouvertures automatiques" />
        <Tile label="Réouvertures" value={reopened} sub="via le bouton flottant" />
        <Tile label="Fermés sans cliquer" value={closed} sub={`${percent(closed, openings)} des ouvertures`} />
        <Tile label="Clics sur un bouton" value={clicked} sub={`${percent(clicked, openings)} des ouvertures`} />
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 p-6 mb-6">
        <h2 className={`${heading} mb-5`}>Sur quoi les visiteurs cliquent</h2>
        <ul className="space-y-3">
          {buttons.map((b) => (
            <li key={b.label} className="flex items-center gap-3">
              <span className="text-xs text-stone-500 w-32 sm:w-44 shrink-0 text-right">{b.label}</span>
              <div className="flex-1 h-7 bg-stone-50 rounded-lg overflow-hidden">
                <div className="h-full rounded-lg bg-nude-600" style={{ width: `${(b.count / max) * 100}%` }} />
              </div>
              <span className="w-20 shrink-0 text-xs text-stone-600 tabular-nums">
                <strong className="font-semibold">{b.count}</strong> · {percent(b.count, clicked)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
        <h2 className={`${heading} px-6 py-4 border-b border-stone-100`}>Dernières actions</h2>
        {rows.length === 0 ? (
          <p className="text-stone-400 text-sm text-center py-10">Aucune action enregistrée pour l'instant.</p>
        ) : (
          <ul className="divide-y divide-stone-50">
            {rows.slice(0, 20).map((r) => (
              <li key={r.id} className="flex justify-between gap-4 px-6 py-3 text-sm">
                <span className="text-stone-800">{describe(r.button_label)}</span>
                <span className="text-stone-400 whitespace-nowrap">
                  {new Date(r.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
