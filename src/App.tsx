import { Suspense, useEffect, type ComponentType } from 'react';
import { lazyPage, type LazyPage } from './lib/lazyPage';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/Home'; // eager — page LCP critique, toujours la première chargée
import CookieBanner from './components/ui/CookieBanner';
import SitePopup from './components/ui/SitePopup';
import OffreNoelPopup from './components/ui/OffreNoelPopup';
import ProtectedRoute from './components/admin/ProtectedRoute';
import { SiteImagesProvider } from './contexts/SiteImagesContext';
import { usePlanityTracker } from './hooks/usePlanityTracker';

// Pages publiques — lazy chargées à la demande
const About = lazyPage(() => import('./pages/About'));
const EpilationLaser = lazyPage(() => import('./pages/EpilationLaser'));
const SoinsVisage = lazyPage(() => import('./pages/SoinsVisage'));
const Kobido = lazyPage(() => import('./pages/Kobido'));
const Massages = lazyPage(() => import('./pages/Massages'));
const Drainage = lazyPage(() => import('./pages/Drainage'));
const SocioEsthetique = lazyPage(() => import('./pages/SocioEsthetique'));
const Tarifs = lazyPage(() => import('./pages/Tarifs'));
const FAQ = lazyPage(() => import('./pages/FAQ'));
const Contact = lazyPage(() => import('./pages/Contact'));
const BonCadeau = lazyPage(() => import('./pages/BonCadeau'));
const Blog = lazyPage(() => import('./pages/Blog'));
const BlogArticle = lazyPage(() => import('./pages/BlogArticle'));
const MentionsLegales = lazyPage(() => import('./pages/MentionsLegales'));
const PolitiqueConfidentialite = lazyPage(() => import('./pages/PolitiqueConfidentialite'));
const PolitiqueCookies = lazyPage(() => import('./pages/PolitiqueCookies'));
const NotFound = lazyPage(() => import('./pages/NotFound'));

// Pages admin — chunk complètement séparé du bundle public
const AdminLogin = lazyPage(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazyPage(() => import('./pages/admin/AdminDashboard'));
const AdminContacts = lazyPage(() => import('./pages/admin/AdminContacts'));
const AdminBlog = lazyPage(() => import('./pages/admin/AdminBlog'));
const AdminBlogForm = lazyPage(() => import('./pages/admin/AdminBlogForm'));
const AdminReviews = lazyPage(() => import('./pages/admin/AdminReviews'));
const AdminReviewForm = lazyPage(() => import('./pages/admin/AdminReviewForm'));
const AdminTarifs = lazyPage(() => import('./pages/admin/AdminTarifs'));
const AdminPhotos = lazyPage(() => import('./pages/admin/AdminPhotos'));
const AdminCadeau = lazyPage(() => import('./pages/admin/AdminCadeau'));
const AdminStats = lazyPage(() => import('./pages/admin/AdminStats'));
const AdminPopup = lazyPage(() => import('./pages/admin/AdminPopup'));

/** Pages publiques, toutes pré-rendues au build (+ les articles du blog). */
export const publicPages = {
  '/': Home,
  '/a-propos': About,
  '/epilation-laser': EpilationLaser,
  '/soins-visage': SoinsVisage,
  '/kobido': Kobido,
  '/massages': Massages,
  '/drainage-lymphatique': Drainage,
  '/socio-esthetique': SocioEsthetique,
  '/tarifs': Tarifs,
  '/faq': FAQ,
  '/contact': Contact,
  '/carte-cadeau': BonCadeau,
  '/blog': Blog,
  '/mentions-legales': MentionsLegales,
  '/politique-de-confidentialite': PolitiqueConfidentialite,
  '/politique-cookies': PolitiqueCookies,
};
export { BlogArticle as BlogArticlePage };

export function preloadPath(path: string): Promise<unknown> {
  const page = (path.startsWith('/blog/') ? BlogArticle : publicPages[path as keyof typeof publicPages]) as ComponentType | LazyPage | undefined;
  return page && 'preload' in page ? page.preload() : Promise.resolve();
}

// Fallback minimaliste : réserve la hauteur écran pour éviter tout CLS
const PageFallback = () => <div style={{ minHeight: '100vh' }} aria-hidden />;

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // La page visée est chargée à la demande : on attend que la section existe.
    let tries = 0;
    const timer = window.setInterval(() => {
      const section = document.getElementById(hash.slice(1));
      if (!section && ++tries < 40) return;
      window.clearInterval(timer);
      section?.scrollIntoView();
    }, 50);
    return () => window.clearInterval(timer);
  }, [pathname, hash, key]);
  return null;
}

function AdminRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/contacts" element={<ProtectedRoute><AdminContacts /></ProtectedRoute>} />
        <Route path="/admin/blog" element={<ProtectedRoute><AdminBlog /></ProtectedRoute>} />
        <Route path="/admin/blog/:id" element={<ProtectedRoute><AdminBlogForm /></ProtectedRoute>} />
        <Route path="/admin/avis" element={<ProtectedRoute><AdminReviews /></ProtectedRoute>} />
        <Route path="/admin/avis/:id" element={<ProtectedRoute><AdminReviewForm /></ProtectedRoute>} />
        <Route path="/admin/tarifs" element={<ProtectedRoute><AdminTarifs /></ProtectedRoute>} />
        <Route path="/admin/photos" element={<ProtectedRoute><AdminPhotos /></ProtectedRoute>} />
        <Route path="/admin/cadeau" element={<ProtectedRoute><AdminCadeau /></ProtectedRoute>} />
        <Route path="/admin/popup" element={<ProtectedRoute><AdminPopup /></ProtectedRoute>} />
        <Route path="/admin/statistiques" element={<ProtectedRoute><AdminStats /></ProtectedRoute>} />
      </Routes>
    </Suspense>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  usePlanityTracker();

  if (isAdmin) return <AdminRoutes />;

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Header />
      <CookieBanner />
      <SitePopup />
      <OffreNoelPopup />
      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {Object.entries(publicPages).map(([path, Page]) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
            <Route path="/blog/:slug" element={<BlogArticle />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export function AppShell() {
  return (
    <SiteImagesProvider>
      <AppLayout />
    </SiteImagesProvider>
  );
}
