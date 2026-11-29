import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AppShell, preloadPath } from './App';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);

// On n'hydrate que le HTML pré-rendu pour CETTE adresse ; sinon rendu classique.
const path = window.location.pathname.replace(/\/+$/, '') || '/';
if (root.dataset.ssgPath === path) {
  preloadPath(path).finally(() => hydrateRoot(root, app));
} else {
  root.innerHTML = '';
  createRoot(root).render(app);
}
