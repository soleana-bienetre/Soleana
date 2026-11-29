import { StrictMode, type ComponentType } from 'react';
import type { LazyPage } from './lib/lazyPage';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { AppShell, publicPages } from './App';
import { setSsgData, type SsgData } from './lib/ssgData';

export { SITE_URL, normalizeSiteLinks } from './lib/site';

export const staticPaths = Object.keys(publicPages);

export async function preloadAll() {
  const { BlogArticlePage } = await import('./App');
  const pages: (ComponentType | LazyPage)[] = [...Object.values(publicPages), BlogArticlePage];
  await Promise.all(pages.map((p) => ('preload' in p ? p.preload() : null)));
}

export function render(path: string, data: SsgData) {
  setSsgData(data);
  const context: { helmet?: HelmetServerState } = {};
  const html = renderToString(
    <StrictMode>
      <HelmetProvider context={context}>
        <StaticRouter location={path}>
          <AppShell />
        </StaticRouter>
      </HelmetProvider>
    </StrictMode>
  );
  const h = context.helmet!;
  return { html, head: [h.title, h.meta, h.link, h.script].map((t) => t.toString()).join('\n') };
}
