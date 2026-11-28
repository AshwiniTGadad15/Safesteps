/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ShareDialog } from './components/ShareDialog';
import { OfflineBanner } from './components/OfflineBanner';
import { HomePage } from './pages/HomePage';
import { ExploreSafetyPage } from './pages/ExploreSafetyPage';
import { SafetyMapPage } from './pages/SafetyMapPage';
import { SafetyGuidesPage } from './pages/SafetyGuidesPage';
import { EmergencyHelpPage } from './pages/EmergencyHelpPage';
import { CommunityPage } from './pages/CommunityPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { SAFETY_GUIDES } from './data/guidesData';
import { useOfflineSafetyCache } from './hooks/useOfflineSafetyCache';
import { buildCurrentPageShareUrl, type SharePayload } from './utils/shareLinks';
import type { GuideSlug, MapPlaceCategory, PageRoute } from './types';

const ROUTE_META: Record<PageRoute, { title: string; description: string }> = {
  home: {
    title: 'SafeSteps — Every Step Safer. Every Journey Smarter.',
    description:
      'Public space safety information platform featuring an interactive OpenStreetMap safety map, verified Indian emergency helplines, safety guides, checklists, and community reporting.',
  },
  explore: {
    title: 'Explore Safety, Checklist & Quiz — SafeSteps',
    description:
      'Explore six core public safety pillars, complete your interactive pre-journey checklist, and take the 16-question safety awareness quiz.',
  },
  map: {
    title: 'Interactive Safety Map — SafeSteps',
    description:
      'Locate real hospitals, police stations, emergency stations, public transport hubs, street lighting, and moderated community observations on OpenStreetMap.',
  },
  guides: {
    title: 'Safety Guides & Downloadable Checklists — SafeSteps',
    description:
      'Detailed public safety guides for streets, public transport, night-time travel, women’s safety, child safety, and senior citizens.',
  },
  emergency: {
    title: 'Emergency Help Center (India Helplines) — SafeSteps',
    description:
      'Direct dialer links for 112, 100, 108, 1091, and 1098, nearby police and hospital map shortcuts, and calm emergency response guides.',
  },
  community: {
    title: 'Community Safety Reporting — SafeSteps',
    description:
      'Submit and review privacy-safe public space infrastructure reports such as broken streetlights, damaged footpaths, and unsafe crossings.',
  },
  about: {
    title: 'About SafeSteps — Making Public Spaces Safer Through Awareness',
    description:
      'Learn about SafeSteps’ mission, vision, objectives, and commitment to privacy-first, evidence-based civic safety information.',
  },
  contact: {
    title: 'Contact & Platform Feedback — SafeSteps',
    description:
      'Contact the SafeSteps team or submit feedback and suggestions to help improve public safety awareness tools.',
  },
  privacy: {
    title: 'Privacy Policy — SafeSteps',
    description:
      'Understand how SafeSteps protects user privacy, handles optional geolocation, and scrubs personal details from community reports.',
  },
  terms: {
    title: 'Terms and Conditions — SafeSteps',
    description:
      'Read the informational scope, civic data transparency policy, and community reporting standards for SafeSteps.',
  },
};

function parseHashRoute(): { route: PageRoute; guideSlug: GuideSlug | null } {
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  const pathOnly = rawHash.split('?')[0].trim();
  if (!pathOnly) return { route: 'home', guideSlug: null };

  const [segment, sub] = pathOnly.split('/');
  const validRoutes: PageRoute[] = [
    'home',
    'explore',
    'map',
    'guides',
    'emergency',
    'community',
    'about',
    'contact',
    'privacy',
    'terms',
  ];

  if (segment === 'guides' && sub) {
    const matched = SAFETY_GUIDES.find((g) => g.slug === sub);
    if (matched) return { route: 'guides', guideSlug: matched.slug };
  }

  if (validRoutes.includes(segment as PageRoute)) {
    return { route: segment as PageRoute, guideSlug: null };
  }

  return { route: 'home', guideSlug: null };
}

export default function App() {
  const initial = parseHashRoute();
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [activeGuideSlug, setActiveGuideSlug] = useState<GuideSlug | null>(initial.guideSlug);
  const [mapInitialFilter, setMapInitialFilter] = useState<MapPlaceCategory | null>(null);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const offlineCache = useOfflineSafetyCache();

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      setActiveGuideSlug(parsed.guideSlug);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    const activeGuide =
      route === 'guides' && activeGuideSlug
        ? SAFETY_GUIDES.find((g) => g.slug === activeGuideSlug)
        : null;

    document.title = activeGuide ? `${activeGuide.title} Guide — SafeSteps` : meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', activeGuide ? activeGuide.subtitle : meta.description);
    }
  }, [route, activeGuideSlug]);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'guides') {
      setActiveGuideSlug(null);
    }
    if (nextRoute !== 'map') {
      setMapInitialFilter(null);
    }
    const targetHash = nextRoute === 'home' ? '' : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash || '#/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGuide = (slug: GuideSlug | null) => {
    setRoute('guides');
    setActiveGuideSlug(slug);
    const targetHash = slug ? `#/guides/${slug}` : '#/guides';
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMapWithFilter = (category?: MapPlaceCategory) => {
    setMapInitialFilter(category ?? null);
    setRoute('map');
    const targetHash = '#/map';
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShareCurrentPage = () => {
    const meta = ROUTE_META[route];
    const activeGuide =
      route === 'guides' && activeGuideSlug
        ? SAFETY_GUIDES.find((g) => g.slug === activeGuideSlug)
        : null;
    setSharePayload({
      title: activeGuide ? `${activeGuide.title} — SafeSteps Guide` : meta.title,
      subtitle: activeGuide ? activeGuide.subtitle : meta.description,
      url: buildCurrentPageShareUrl(),
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1B3D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0B1B3D] focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>

      <Header currentRoute={route} onNavigate={navigate} />
      <OfflineBanner isOnline={offlineCache.isOnline} onNavigate={navigate} />

      <main id="main-content" className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={navigate}
            onOpenGuide={(slug) => openGuide(slug)}
            onOpenMapWithFilter={openMapWithFilter}
          />
        )}
        {route === 'explore' && (
          <ExploreSafetyPage
            onNavigate={navigate}
            onOpenGuide={(slug) => openGuide(slug)}
            onOpenMapWithFilter={openMapWithFilter}
          />
        )}
        {route === 'map' && (
          <SafetyMapPage
            initialFilter={mapInitialFilter}
            onNavigate={navigate}
            onShare={setSharePayload}
          />
        )}
        {route === 'guides' && (
          <SafetyGuidesPage
            activeGuideSlug={activeGuideSlug}
            onSelectGuide={openGuide}
            onNavigate={navigate}
            onShare={setSharePayload}
            offlineCache={offlineCache}
          />
        )}
        {route === 'emergency' && (
          <EmergencyHelpPage
            onOpenMapWithFilter={openMapWithFilter}
            offlineCache={offlineCache}
          />
        )}
        {route === 'community' && <CommunityPage onShare={setSharePayload} />}
        {route === 'about' && <AboutPage onNavigate={navigate} />}
        {route === 'contact' && <ContactPage />}
        {route === 'privacy' && <LegalPage mode="privacy" onNavigate={navigate} />}
        {route === 'terms' && <LegalPage mode="terms" onNavigate={navigate} />}
      </main>

      <Footer
        onNavigate={navigate}
        onOpenGuide={(slug) => openGuide(slug)}
        onShareCurrentPage={handleShareCurrentPage}
      />

      <ShareDialog payload={sharePayload} onClose={() => setSharePayload(null)} />
    </div>
  );
}
