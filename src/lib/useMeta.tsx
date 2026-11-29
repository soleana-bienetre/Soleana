import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import type { BlogArticle } from './supabase';
import { BUSINESS_ID, PERSON_ID, SITE_URL, WEBSITE_ID, absoluteUrl } from './site';

const OG_IMAGE = `${SITE_URL}/og-share.jpg`;

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>
    </Helmet>
  );
}

function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.–-]+$/, '')}…`;
}

/** Titre d'article : vise 50 à 60 caractères. */
export function articleTitle(title: string): string {
  const base = title.replace(/\s*[-–|]\s*Soléana.*$/i, '').trim();
  const options = [`${base} | Soléana Bien-Être`, `${base} à Venerque | Soléana`, `${base} | Soléana`, base];
  return options.find((t) => t.length >= 50 && t.length <= 60)
    ?? options.find((t) => t.length <= 60)
    ?? cut(base, 60);
}

/** Description d'article : vise 140 à 160 caractères. */
export function articleDescription(description: string): string {
  const base = description.trim().replace(/\s+/g, ' ');
  if (base.length >= 140) return cut(base, 160);
  const sentence = /[.!?…]$/.test(base) ? base : `${base}.`;
  const additions = [
    'Les conseils de Soléana, institut bien-être à Venerque.',
    'Les conseils de Soléana Bien-Être à Venerque (31).',
    'Les conseils de Soléana à Venerque.',
    'Soléana, Venerque.',
  ];
  const options = additions.map((a) => `${sentence} ${a}`);
  return options.find((d) => d.length >= 140 && d.length <= 160)
    ?? options.find((d) => d.length <= 160)
    ?? sentence;
}

interface PageMetaProps {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

export function PageMeta({ title, description, image, type = 'website', noindex }: PageMetaProps) {
  const { pathname } = useLocation();
  const pageUrl = absoluteUrl(pathname);
  const pageImage = absoluteUrl(image ?? OG_IMAGE);

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        {noindex ? <meta name="robots" content="noindex" /> : <meta name="robots" content="index, follow" />}
        {!noindex && <link rel="canonical" href={pageUrl} />}

        {/* Open Graph — Facebook, WhatsApp, LinkedIn, iMessage… */}
        <meta property="og:type" content={type} />
        <meta property="og:site_name" content="Soléana Bien-Être" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={pageImage} />
        <meta property="og:image:alt" content="Soléana Bien-Être – Institut de beauté à Venerque" />
        <meta property="og:locale" content="fr_FR" />

        {/* Twitter / X */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={pageImage} />
      </Helmet>
      {!noindex && pathname !== '/' && pathname !== '/faq' && type === 'website' && (
        <JsonLd data={{ '@type': pathname === '/blog' ? 'CollectionPage' : 'WebPage', url: pageUrl, name: title, description, about: { '@id': BUSINESS_ID }, isPartOf: { '@id': WEBSITE_ID } }} />
      )}
    </>
  );
}

/** Graphe de l'établissement, réservé à la page d'accueil. */
export function SiteGraphSchema() {
  const hours = [['Monday', '13:30', '18:00'], ['Tuesday', '09:00', '18:00'], ['Thursday', '09:00', '19:00'], ['Friday', '09:00', '18:00'], ['Saturday', '09:00', '13:30']];
  const offers = [['Épilation laser', '/epilation-laser'], ['Soins du visage', '/soins-visage'], ['Kobido', '/kobido'], ['Massages bien-être', '/massages'], ['Drainage lymphatique', '/drainage-lymphatique'], ['Maderothérapie', '/blog/maderotherapie-massage-instruments-en-bois']];
  return (
    <JsonLd
      data={{
        '@graph': [
          {
            '@type': ['BeautySalon', 'HealthAndBeautyBusiness', 'LocalBusiness'],
            '@id': BUSINESS_ID,
            name: 'Soléana Bien-Être',
            description: "Institut de bien-être et d'esthétique à Venerque (31810). Épilation laser, soins du visage, Kobido, massages bien-être, drainage lymphatique et maderothérapie. Praticienne certifiée.",
            url: `${SITE_URL}/`,
            telephone: '+33762169814',
            email: 'soleana.bienetre@gmail.com',
            priceRange: '€€',
            logo: `${SITE_URL}/favicon/web-app-manifest-512x512.png`,
            image: 'https://ssenglsjrkjmambtxckl.supabase.co/storage/v1/object/public/Images%20du%20site/Accueil-soleana-venerque.webp',
            sameAs: [
              'https://www.facebook.com/profile.php?id=61570696485834',
              'https://www.instagram.com/soleana_bien_etre/',
              'https://www.planity.com/soleana-bien-etre-31810-venerque',
              'https://maps.app.goo.gl/RYgHzauJiXPw43ja7',
            ],
            address: { '@type': 'PostalAddress', streetAddress: '1 Rue de la Fraternité', addressLocality: 'Venerque', postalCode: '31810', addressRegion: 'Occitanie', addressCountry: 'FR' },
            geo: { '@type': 'GeoCoordinates', latitude: '43.3539', longitude: '1.4511' },
            openingHoursSpecification: hours.map(([dayOfWeek, opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek, opens, closes })),
            aggregateRating: { '@type': 'AggregateRating', ratingValue: '5', reviewCount: '10', bestRating: '5' },
            hasMap: 'https://maps.app.goo.gl/RYgHzauJiXPw43ja7',
            areaServed: ['Venerque', 'Auterive', 'Labarthe-sur-Lèze', 'Eaunes', 'Pins-Justaret', 'Miremont', 'Noé', 'Cintegabelle', 'Toulouse Sud'],
            founder: { '@id': PERSON_ID },
            makesOffer: offers.map(([name, path]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, url: absoluteUrl(path) } })),
          },
          {
            '@type': 'Person',
            '@id': PERSON_ID,
            name: 'Laetitia Sevrin',
            jobTitle: 'Praticienne bien-être et esthéticienne',
            description: 'Ancienne infirmière et aide-soignante, titulaire du BP et CAP esthétique, certifiée en drainage lymphatique Vodder, massage TEMANA et épilation laser AESTAM Paris.',
            worksFor: { '@id': BUSINESS_ID },
          },
          {
            '@type': 'WebSite',
            '@id': WEBSITE_ID,
            name: 'Soléana Bien-Être',
            url: `${SITE_URL}/`,
            description: "Institut de bien-être et d'esthétique à Venerque – Épilation laser, soins visage, Kobido, massages, drainage lymphatique.",
            publisher: { '@id': BUSINESS_ID },
          },
        ],
      }}
    />
  );
}

export function ArticleSchema({ article }: { article: BlogArticle }) {
  const url = absoluteUrl(`/blog/${article.slug}`);
  return (
    <JsonLd
      data={{
        '@type': 'BlogPosting',
        headline: cut(article.title, 110),
        description: article.excerpt || article.meta_description,
        image: article.og_image_url || OG_IMAGE,
        datePublished: article.published_at || article.created_at,
        dateModified: article.updated_at,
        author: { '@type': 'Person', '@id': PERSON_ID, name: 'Laetitia Sevrin' },
        publisher: { '@id': BUSINESS_ID },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        keywords: article.tags?.join(', '),
        articleSection: article.category,
        inLanguage: 'fr-FR',
      }}
    />
  );
}

export function FAQSchema({ items, pageUrl }: { items: { question: string; answer: string }[]; pageUrl: string }) {
  return (
    <JsonLd
      data={{
        '@type': 'FAQPage',
        url: absoluteUrl(pageUrl),
        mainEntity: items.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
      }}
    />
  );
}

const AREA_SERVED = ['Venerque', 'Auterive', 'Labarthe-sur-Lèze', 'Eaunes', 'Noé', 'Cintegabelle', 'Le Fauga', 'Toulouse Sud'];

export function ServiceSchema({ name, description, url, serviceType }: { name: string; description: string; url: string; serviceType?: string }) {
  return (
    <JsonLd
      data={{
        '@type': 'Service',
        name,
        description,
        url: absoluteUrl(url),
        ...(serviceType ? { serviceType } : {}),
        provider: { '@id': BUSINESS_ID },
        areaServed: AREA_SERVED,
        offers: { '@type': 'Offer', url: absoluteUrl('/tarifs'), priceCurrency: 'EUR' },
      }}
    />
  );
}

export function BreadcrumbSchema({ items }: { items: { name: string; url: string }[] }) {
  return (
    <JsonLd
      data={{
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Accueil', url: '/' }, ...items].map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: absoluteUrl(item.url) })),
      }}
    />
  );
}

/** Compat shim — ne fait rien, le composant PageMeta gère tout */
export function useMeta(_title: string, _description: string) {}
