import { lazy, useState, type ComponentType } from 'react';

/**
 * Comme React.lazy, mais préchargeable : la page affichée est chargée avant
 * l'hydratation (et avant le pré-rendu), pour obtenir exactement le même HTML.
 */
export function lazyPage(factory: () => Promise<{ default: ComponentType }>) {
  let Loaded: ComponentType | null = null;
  const preload = () => factory().then((m) => { Loaded = m.default; return m; });
  const Lazy = lazy(preload);
  function Page() {
    const [Component] = useState<ComponentType>(() => Loaded ?? Lazy);
    return <Component />;
  }
  return Object.assign(Page, { preload });
}
