import {
  badRequest,
  createSupabaseAdminClient,
  getBearerToken,
  json,
  methodNotAllowed,
  ok,
  parseBody,
  unauthorized,
  verifyAdminToken,
} from './_admin.js';

// Ce que l'admin a le droit de faire, table par table. Tout le reste est refusé.
const CRUD = ['select', 'count', 'insert', 'update', 'delete'];
const PERMISSIONS = {
  blog_articles: CRUD,
  gift_cards: CRUD,
  popups: CRUD,
  reviews: CRUD,
  tarifs: CRUD,
  contacts: ['select', 'count', 'update', 'delete'],
  gift_card_requests: ['select', 'count', 'update', 'delete'],
  site_images: ['select', 'upsert'],
  cta_clicks: ['select', 'count'],
};
const PAGE_SIZE = 1000;
const UPLOAD_BUCKETS = new Set(['Images du site', 'blog-images']);
const UPLOAD_PATH = /^(popups\/)?[\w-][\w.-]*\.webp$/;

function applyFilters(query, filters = []) {
  return filters.reduce((current, filter) => current.eq(filter.column, filter.value), query);
}

async function run(query) {
  const result = await query;
  if (result.error) throw result.error;
  return result;
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') return ok({});
  if (event.httpMethod !== 'POST') return methodNotAllowed();

  try {
    const token = getBearerToken(event.headers);
    if (!token || !verifyAdminToken(token)) return unauthorized();

    const body = parseBody(event.body);
    const supabase = createSupabaseAdminClient();

    // Le navigateur envoie la photo directement au stockage avec ce jeton à usage unique.
    if (body.op === 'signUpload') {
      if (!UPLOAD_BUCKETS.has(body.bucket) || !UPLOAD_PATH.test(body.path ?? '')) {
        return badRequest('Image invalide.');
      }
      const storage = supabase.storage.from(body.bucket);
      const { data } = await run(storage.createSignedUploadUrl(body.path, { upsert: true }));
      return ok({ token: data.token, publicUrl: storage.getPublicUrl(body.path).data.publicUrl });
    }

    if (!PERMISSIONS[body.resource]?.includes(body.op)) return badRequest('Opération invalide.');

    // Jamais de modification ou suppression sur toute une table.
    const filters = (body.filters ?? []).filter((f) => f?.column);
    if ((body.op === 'update' || body.op === 'delete') && filters.length === 0) {
      return badRequest('Filtre obligatoire.');
    }

    const table = supabase.from(body.resource);
    const columns = body.columns || '*';

    switch (body.op) {
      case 'select': {
        const build = () => (body.order ?? []).reduce(
          (query, item) => query.order(item.column, { ascending: item.ascending ?? true }),
          applyFilters(supabase.from(body.resource).select(columns), filters),
        );
        if (body.single) {
          const { data } = await run(build().single());
          return ok({ data });
        }
        // Supabase renvoie 1000 lignes au maximum par requête : on lit par tranches.
        const rows = [];
        for (let from = 0; ; from += PAGE_SIZE) {
          const { data } = await run(build().range(from, from + PAGE_SIZE - 1));
          rows.push(...data);
          if (data.length < PAGE_SIZE) return ok({ data: rows });
        }
      }
      case 'count': {
        const query = applyFilters(table.select('*', { count: 'exact', head: true }), filters);
        const { count } = await run(query);
        return ok({ data: count ?? 0 });
      }
      case 'insert': {
        const query = table.insert(body.data).select(columns);
        const { data } = await run(body.single ? query.single() : query);
        return ok({ data });
      }
      case 'upsert':
        await run(table.upsert(body.data, { onConflict: 'key' }));
        return ok({});
      case 'update':
        await run(applyFilters(table.update(body.data), filters));
        return ok({});
      default:
        await run(applyFilters(table.delete(), filters));
        return ok({});
    }
  } catch (error) {
    console.error(error);
    // L'appelant est authentifié : le message réel aide à comprendre l'échec.
    return json(500, { error: error?.message || 'Erreur serveur.' });
  }
}
