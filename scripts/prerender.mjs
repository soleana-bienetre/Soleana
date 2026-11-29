// Génère un fichier HTML complet par route, le sitemap et la coquille de repli.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, loadEnv } from 'vite';
import { createClient } from '@supabase/supabase-js';

const root = process.cwd();
const dist = join(root, 'dist');
const ssrDir = join(root, 'node_modules/.ssg');

globalThis.WebSocket ??= class {}; // Node 20 : le client Supabase l'exige au chargement

await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: ssrDir, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } } }, ssr: { noExternal: ['react-helmet-async'] } });
const server = await import(pathToFileURL(join(ssrDir, 'entry-server.mjs')).href);
await server.preloadAll();

const env = loadEnv('production', root, 'VITE_');
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
async function query(promise) {
  const { data, error } = await promise;
  if (error) throw new Error(`Supabase : ${error.message}`);
  return data;
}
const [articles, tarifs, imageRows, giftCards] = await Promise.all([
  query(supabase.from('blog_articles').select('*').eq('published', true).order('published_at', { ascending: false })),
  query(supabase.from('tarifs').select('*').eq('visible', true).order('category_order').order('item_order')),
  query(supabase.from('site_images').select('key, url')),
  query(supabase.from('gift_cards').select('*').eq('visible', true).order('card_order')),
]);
const images = Object.fromEntries(imageRows.map((r) => [r.key, r.url]));
const summaries = articles.map(({ content: _content, ...rest }) => rest);

const withTarifs = new Set(['/tarifs', '/epilation-laser', '/soins-visage', '/kobido', '/massages', '/drainage-lymphatique']);
const dataFor = (path) => ({
  images,
  ...(withTarifs.has(path) && { tarifs }),
  ...(path === '/blog' && { articles: summaries }),
  ...(path === '/carte-cadeau' && { giftCards }),
});

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const json = (value) => JSON.stringify(value).replace(/</g, '\u003c');

function write(path, data) {
  const { html, head } = server.render(path, data);
  const page = template
    .replace('</head>', () => `${head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root" data-ssg-path="${path}">${html}</div>\n<script>window.__SSG__=${json(data)}</script>`);
  const file = join(dist, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, server.normalizeSiteLinks(page));
}

for (const path of server.staticPaths) write(path, dataFor(path));
for (const article of articles) {
  write(`/blog/${article.slug}`, { images, article, articles: summaries.slice(0, 12).concat(summaries.slice(12).filter((a) => a.category === article.category)) });
}

// Coquille vide pour l'admin et les articles publiés depuis le dernier build.
writeFileSync(join(dist, 'app.html'), server.normalizeSiteLinks(template.replace('</head>', '<title>Soléana Bien-Être</title>\n</head>')));
const notFound = server.render('/page-introuvable', { images });
writeFileSync(join(dist, '404.html'), template.replace('</head>', () => `${notFound.head}\n</head>`).replace('<div id="root"></div>', () => `<div id="root">${notFound.html}</div>`));

// Sitemap : exactement les pages pré-rendues.
const sources = { '/': 'Home', '/a-propos': 'About', '/tarifs': 'Tarifs', '/contact': 'Contact', '/faq': 'FAQ', '/epilation-laser': 'EpilationLaser', '/soins-visage': 'SoinsVisage', '/kobido': 'Kobido', '/massages': 'Massages', '/drainage-lymphatique': 'Drainage', '/socio-esthetique': 'SocioEsthetique', '/carte-cadeau': 'BonCadeau', '/blog': 'Blog', '/mentions-legales': 'MentionsLegales', '/politique-de-confidentialite': 'PolitiqueConfidentialite', '/politique-cookies': 'PolitiqueCookies' };
function gitDate(file) {
  try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8' }).trim(); } catch { return ''; }
}
const latestArticle = (articles[0]?.updated_at ?? '').slice(0, 10);
const entries = [
  ...server.staticPaths.map((path) => [path, path === '/blog' ? latestArticle : gitDate(`src/pages/${sources[path]}.tsx`)]),
  ...articles.map((a) => [`/blog/${a.slug}`, (a.updated_at || a.published_at || '').slice(0, 10)]),
];
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(([path, date]) => `  <url><loc>${server.SITE_URL}${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);

rmSync(ssrDir, { recursive: true, force: true });
console.log(`Pré-rendu : ${entries.length} pages (dont ${articles.length} articles).`);
process.exit(0);
