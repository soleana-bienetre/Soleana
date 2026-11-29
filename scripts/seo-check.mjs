// Contrôle SEO des pages générées dans dist/ (à lancer après `npm run build`).
import { readFileSync } from 'node:fs';

const xml = readFileSync('dist/sitemap.xml', 'utf8');
const paths = [...xml.matchAll(/<loc>https:\/\/soleana-bienetre\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const rows = [];
const problems = [];
for (const path of paths) {
  const html = readFileSync(`dist${path === '/' ? '/index' : path}.html`, 'utf8');
  const all = (re) => [...html.matchAll(re)].map((m) => decode(m[1]));
  const body = html.slice(html.indexOf('<div id="root"'), html.indexOf('<script>window.__SSG__'));
  const title = all(/<title[^>]*>([^<]*)<\/title>/g);
  const description = all(/<meta[^>]*name="description" content="([^"]*)"/g);
  const canonical = all(/<link[^>]*rel="canonical" href="([^"]*)"/g);
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  const links = (body.match(/<a [^>]*href="\//g) ?? []).length;
  const words = body.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const types = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      for (const node of data['@graph'] ?? [data]) types.push([node['@type']].flat()[0]);
    } catch { problems.push(`${path} : JSON-LD invalide`); }
  }
  for (const tag of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
    const n = (html.match(new RegExp(`<meta[^>]*(property|name)="${tag}"`, 'g')) ?? []).length;
    if (n !== 1) problems.push(`${path} : ${tag} présent ${n} fois`);
  }
  if (title.length !== 1 || description.length !== 1 || canonical.length !== 1) problems.push(`${path} : title/description/canonical = ${title.length}/${description.length}/${canonical.length}`);
  if (h1 !== 1) problems.push(`${path} : ${h1} h1`);
  if (/www\.soleana/i.test(html)) problems.push(`${path} : lien en www`);
  rows.push({ route: path, title: title[0] ?? '', t: (title[0] ?? '').length, description: description[0] ?? '', d: (description[0] ?? '').length, h1, canonical: canonical[0] ?? '', liens: links, mots: words, jsonld: [...new Set(types)].join(',') });
}
console.table(rows.map((r) => ({ route: r.route.slice(0, 40), title: r.title.slice(0, 32), t: r.t, description: r.description.slice(0, 24), d: r.d, h1: r.h1, canonical: r.canonical === `https://soleana-bienetre.com${r.route}` ? 'ok' : r.canonical, liens: r.liens, mots: r.mots, jsonld: r.jsonld })).slice(0, Number(process.argv[2] ?? 24)));
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const r of rows) seen.set(r[key], [...(seen.get(r[key]) ?? []), r.route]);
  for (const [value, routes] of seen) if (routes.length > 1) problems.push(`${key} en double (${routes.join(', ')}) : ${value}`);
}
const count = (f) => rows.filter(f).length;
console.log(`${rows.length} pages | titles hors 50-60 : ${count((r) => r.t < 50 || r.t > 60)} | descriptions hors 140-160 : ${count((r) => r.d < 140 || r.d > 160)}`);
console.log(problems.length ? problems.join('\n') : 'Aucun problème bloquant.');
