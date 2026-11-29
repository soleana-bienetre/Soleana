import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, Check, PlusCircle, RefreshCw, Trash2, Upload } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { adminRequest } from '../../lib/adminApi';
import { uploadPopupImage, type Popup, type PopupImage } from '../../lib/popups';

const input = 'w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-nude-300';

/** ISO <-> valeur d'un champ datetime-local (heure de l'ordinateur). */
function toLocal(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
const fromLocal = (value: string) => (value ? new Date(value).toISOString() : null);

function statusOf(p: Popup): { label: string; cls: string } {
  const now = Date.now();
  if (!p.active) return { label: 'Désactivé', cls: 'bg-stone-100 text-stone-500' };
  if (p.start_at && Date.parse(p.start_at) > now) return { label: 'Programmé', cls: 'bg-amber-100 text-amber-700' };
  if (p.end_at && Date.parse(p.end_at) <= now) return { label: 'Terminé', cls: 'bg-stone-100 text-stone-500' };
  return { label: 'En ligne', cls: 'bg-green-100 text-green-700' };
}

function PopupEditor({ popup, onSaved, onDeleted }: {
  popup: Popup;
  onSaved: (p: Popup) => void;
  onDeleted: (id: string) => void;
}) {
  const [draft, setDraft] = useState(popup);
  const [description, setDescription] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = JSON.stringify(draft) !== JSON.stringify(popup);
  const status = statusOf(popup);
  const set = (patch: Partial<Popup>) => { setSaved(false); setDraft((d) => ({ ...d, ...patch })); };

  async function addFiles(list: FileList) {
    const files = Array.from(list).filter((f) => f.type.startsWith('image/'));
    if (!files.length) { setError('Déposez uniquement des images (JPG, PNG ou WebP).'); return; }
    setError('');
    const base = description.trim() || draft.title.trim() || 'offre';
    const added: PopupImage[] = [];
    try {
      for (const [i, file] of files.entries()) {
        setUploading(`Conversion et envoi ${i + 1} / ${files.length}…`);
        const alt = files.length > 1 ? `${base} ${draft.images.length + i + 1}` : base;
        added.push({ url: await uploadPopupImage(file, alt), alt });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Envoi impossible.');
    }
    if (added.length) {
      setSaved(false);
      setDraft((d) => ({ ...d, images: [...d.images, ...added] }));
      setDescription('');
    }
    setUploading('');
  }

  function moveImage(from: number, step: number) {
    const to = from + step;
    if (to < 0 || to >= draft.images.length) return;
    const images = [...draft.images];
    [images[from], images[to]] = [images[to], images[from]];
    set({ images });
  }

  async function save() {
    if (draft.start_at && draft.end_at && draft.start_at >= draft.end_at) {
      setError('La date de fin doit être après la date de début.');
      return;
    }
    if (draft.link_url && !/^(https?:\/\/|\/)/.test(draft.link_url)) {
      setError('Le lien doit commencer par https:// (ou / pour une page du site).');
      return;
    }
    setSaving(true); setError('');
    const saved: Popup = { ...draft, link_url: draft.link_url || null, link_label: draft.link_label || null, updated_at: new Date().toISOString() };
    try {
      await adminRequest({
        op: 'update',
        resource: 'popups',
        data: {
          title: saved.title,
          message: saved.message,
          link_url: saved.link_url,
          link_label: saved.link_label,
          images: saved.images,
          active: saved.active,
          start_at: saved.start_at,
          end_at: saved.end_at,
          updated_at: saved.updated_at,
        },
        filters: [{ column: 'id', value: saved.id }],
      });
    } catch (e) {
      setError(`Enregistrement impossible : ${(e as Error).message}`);
      return;
    } finally {
      setSaving(false);
    }
    setDraft(saved);
    setSaved(true);
    onSaved(saved);
  }

  async function remove() {
    if (!window.confirm('Supprimer définitivement ce pop-up ?')) return;
    try {
      await adminRequest({ op: 'delete', resource: 'popups', filters: [{ column: 'id', value: popup.id }] });
    } catch (e) {
      setError(`Suppression impossible : ${(e as Error).message}`);
      return;
    }
    onDeleted(popup.id);
  }

  return (
    <section className="bg-white rounded-2xl border border-stone-100 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.cls}`}>{status.label}</span>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 cursor-pointer">
          <input type="checkbox" className="h-4 w-4 accent-nude-600" checked={draft.active} onChange={(e) => set({ active: e.target.checked })} />
          Activé
        </label>
      </div>

      <label className="block text-xs font-medium text-stone-500">
        Titre
        <input className={`${input} mt-1`} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
      </label>
      <label className="block text-xs font-medium text-stone-500">
        Texte du pop-up (les retours à la ligne sont conservés)
        <textarea className={`${input} mt-1`} rows={5} value={draft.message} onChange={(e) => set({ message: e.target.value })} />
      </label>

      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block text-xs font-medium text-stone-500">
          Lien du bouton (facultatif)
          <input className={`${input} mt-1`} placeholder="https://…" value={draft.link_url ?? ''} onChange={(e) => set({ link_url: e.target.value })} />
        </label>
        <label className="block text-xs font-medium text-stone-500">
          Texte du bouton
          <input className={`${input} mt-1`} placeholder="En savoir plus" value={draft.link_label ?? ''} onChange={(e) => set({ link_label: e.target.value })} />
        </label>
        <label className="block text-xs font-medium text-stone-500">
          Début (vide = tout de suite)
          <input type="datetime-local" className={`${input} mt-1`} value={toLocal(draft.start_at)} onChange={(e) => set({ start_at: fromLocal(e.target.value) })} />
        </label>
        <label className="block text-xs font-medium text-stone-500">
          Fin (vide = jusqu'à désactivation)
          <input type="datetime-local" className={`${input} mt-1`} value={toLocal(draft.end_at)} onChange={(e) => set({ end_at: fromLocal(e.target.value) })} />
        </label>
      </div>

      <div className="space-y-3">
        <label className="block text-xs font-medium text-stone-500">
          Description des prochaines photos (sert à les nommer pour Google)
          <input className={`${input} mt-1`} placeholder="Ex. : coffret de Noël homme" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <div
          onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => !uploading && fileRef.current?.click()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center text-sm ${dragOver ? 'border-nude-600 bg-nude-50' : 'border-stone-200 text-stone-500 hover:border-nude-400'}`}
        >
          {uploading ? (
            <span className="inline-flex items-center gap-2"><RefreshCw size={16} className="animate-spin" />{uploading}</span>
          ) : (
            <span className="inline-flex items-center gap-2"><Upload size={16} />Glissez vos photos ici ou cliquez (converties en WebP)</span>
          )}
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} />
        </div>

        {draft.images.length > 0 && (
          <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {draft.images.map((img, i) => (
              <li key={img.url} className="rounded-xl border border-stone-100 overflow-hidden">
                <img src={img.url} alt={img.alt} className="w-full aspect-[4/5] object-cover" />
                <input
                  aria-label="Description de la photo"
                  className="w-full border-t border-stone-100 px-2 py-1.5 text-xs text-stone-600"
                  value={img.alt}
                  onChange={(e) => set({ images: draft.images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)) })}
                />
                <div className="flex justify-between border-t border-stone-100 text-stone-500">
                  <button type="button" aria-label="Avancer la photo" className="p-2 disabled:opacity-30" disabled={i === 0} onClick={() => moveImage(i, -1)}><ArrowUp size={14} /></button>
                  <button type="button" aria-label="Reculer la photo" className="p-2 disabled:opacity-30" disabled={i === draft.images.length - 1} onClick={() => moveImage(i, 1)}><ArrowDown size={14} /></button>
                  <button type="button" aria-label="Retirer la photo" className="p-2 hover:text-red-600" onClick={() => set({ images: draft.images.filter((_, j) => j !== i) })}><Trash2 size={14} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="flex items-center gap-2 text-sm text-red-600"><AlertCircle size={15} />{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-red-600">
          <Trash2 size={15} />Supprimer
        </button>
        <div className="flex items-center gap-3">
          {saved && !dirty && <span className="inline-flex items-center gap-1 text-sm text-green-600"><Check size={15} />Enregistré</span>}
          {dirty && <span className="text-xs text-amber-600">Modifications non enregistrées</span>}
          <button type="button" onClick={save} disabled={!dirty || saving || !!uploading} className="rounded-xl bg-nude-600 px-5 py-2 text-sm font-medium text-white hover:bg-nude-700 disabled:opacity-40">
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </section>
  );
}

export default function AdminPopup() {
  const [popups, setPopups] = useState<Popup[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminRequest<Popup[]>({ op: 'select', resource: 'popups', order: [{ column: 'created_at', ascending: false }] })
      .then(setPopups)
      .catch((e: Error) => { setError(e.message); setPopups([]); });
  }, []);

  async function create() {
    try {
      const data = await adminRequest<Popup>({ op: 'insert', resource: 'popups', data: { title: 'Nouveau pop-up' }, single: true });
      setPopups((list) => [data, ...(list ?? [])]);
    } catch (e) {
      setError(`Création impossible : ${(e as Error).message}`);
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-stone-800 font-light">Pop-up du site</h1>
          <p className="text-stone-500 text-sm mt-1 max-w-xl">
            Activez, programmez et rédigez vos annonces. Si plusieurs pop-ups sont en ligne, seul le dernier enregistré s'affiche.
          </p>
        </div>
        <button type="button" onClick={create} className="inline-flex items-center gap-2 rounded-xl bg-nude-600 px-4 py-2 text-sm font-medium text-white hover:bg-nude-700">
          <PlusCircle size={16} />Nouveau pop-up
        </button>
      </div>

      {error && <p className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</p>}
      {popups === null && <p className="text-stone-400 text-sm">Chargement…</p>}
      {popups?.length === 0 && !error && <p className="text-stone-400 text-sm">Aucun pop-up pour le moment.</p>}

      <div className="space-y-6 max-w-3xl">
        {popups?.map((p) => (
          <PopupEditor
            key={p.id}
            popup={p}
            onSaved={(next) => setPopups((list) => (list ?? []).map((x) => (x.id === next.id ? next : x)))}
            onDeleted={(id) => setPopups((list) => (list ?? []).filter((x) => x.id !== id))}
          />
        ))}
      </div>
    </AdminLayout>
  );
}
