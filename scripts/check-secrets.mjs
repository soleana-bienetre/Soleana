// Bloque le build si une clé secrète Supabase se retrouve dans les fichiers publiés.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const isSecret = (token) => {
  if (token.startsWith('sb_secret_')) return true;
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).role === 'service_role';
  } catch {
    return false;
  }
};

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(js|html|json|txt|map)$/.test(name) ? [path] : [];
  });

const leaks = files('dist').filter((file) =>
  (readFileSync(file, 'utf8').match(/sb_secret_[\w-]{10,}|eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/g) ?? []).some(isSecret)
);

if (leaks.length) {
  console.error(`ERREUR : clé secrète présente dans les fichiers publics :\n${leaks.join('\n')}`);
  process.exit(1);
}
console.log('Contrôle des secrets : aucune clé secrète dans dist.');
