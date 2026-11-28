import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  RefreshCw,
  Share2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { SAFETY_GUIDES, downloadChecklistFile, type SafetyGuide } from '../data/guidesData';
import { SafeImage } from '../components/SafeImage';
import { buildGuideShareUrl, type SharePayload } from '../utils/shareLinks';
import type { OfflineSafetyCacheState } from '../hooks/useOfflineSafetyCache';
import type { GuideSlug, PageRoute } from '../types';

interface SafetyGuidesPageProps {
  activeGuideSlug: GuideSlug | null;
  onSelectGuide: (slug: GuideSlug | null) => void;
  onNavigate: (route: PageRoute) => void;
  onShare: (payload: SharePayload) => void;
  offlineCache: OfflineSafetyCacheState;
}

function GuideDetailView({
  guide,
  onBack,
  onSelectGuide,
  onNavigate,
  onShare,
}: {
  guide: SafetyGuide;
  onBack: () => void;
  onSelectGuide: (slug: GuideSlug) => void;
  onNavigate: (route: PageRoute) => void;
  onShare: (payload: SharePayload) => void;
}) {
  const handleDownload = () => {
    downloadChecklistFile(guide.checklistTitle, guide.checklistItems, guide.helplineReminder);
  };

  const handleShareGuide = () => {
    onShare({
      title: `${guide.title} — SafeSteps Guide`,
      subtitle: guide.subtitle,
      url: buildGuideShareUrl(guide.slug),
    });
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Breadcrumb / Back Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all Safety Guides</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleShareGuide}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0B1B3D] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Share Guide</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B1B3D] hover:bg-[#132A5A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Safety Checklist</span>
          </button>
        </div>
      </div>

      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#1D4ED8]">Guide {guide.letter}</span>
            <span aria-hidden="true">·</span>
            <span>{guide.audience}</span>
            <span aria-hidden="true">·</span>
            <span>{guide.readTime}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1B3D] tracking-tight">
            {guide.title}
          </h1>

          <p className="text-base text-slate-600 leading-relaxed">{guide.overview}</p>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
          <SafeImage
            src={guide.imageUrl}
            alt={guide.imageAlt}
            className="w-full h-full min-h-[220px] object-cover"
            fallbackTitle={guide.title}
          />
        </div>
      </div>

      {/* Detailed Sections */}
      <div className="space-y-6">
        {guide.sections.map((section, idx) => (
          <section
            key={section.heading}
            className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[#0B1B3D]">
                <span className="font-mono text-sm text-[#1D4ED8] mr-2">0{idx + 1}.</span>
                {section.heading}
              </h2>
              <p className="text-sm text-slate-600">{section.summary}</p>
            </div>
            <ul className="space-y-2.5 pt-1">
              {section.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <CheckCircle2
                    className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Practical Do / Avoid Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-emerald-950">Recommended Practices</h2>
          <ul className="space-y-2.5 text-sm text-emerald-950">
            {guide.quickActions.doList.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-rose-950">Common Risks to Avoid</h2>
          <ul className="space-y-2.5 text-sm text-rose-950">
            {guide.quickActions.avoidList.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Downloadable Checklist Box */}
      <div className="bg-[#0B1B3D] text-white rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#DDD6FE]">Printable Reference</p>
            <h2 className="font-display text-xl font-bold mt-1">{guide.checklistTitle}</h2>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-[#F5F3FF] rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <span>Download .TXT Checklist</span>
          </button>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-200">
          {guide.checklistItems.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="font-mono text-[#C4B5FD] shrink-0">[ ]</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-[#DDD6FE] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{guide.helplineReminder}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('emergency')}
            className="text-white font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Emergency Help Center
          </button>
        </div>
      </div>

      {/* Switch to Other Guides */}
      <div className="pt-4 border-t border-slate-200 space-y-4">
        <h3 className="font-display text-base font-bold text-[#0B1B3D]">Explore Other Guides</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SAFETY_GUIDES.filter((g) => g.slug !== guide.slug).map((other) => (
            <button
              key={other.slug}
              type="button"
              onClick={() => onSelectGuide(other.slug)}
              className="text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-[#C4B5FD] transition-colors cursor-pointer"
            >
              <div className="text-xs font-semibold text-[#1D4ED8]">Guide {other.letter}</div>
              <div className="font-display text-sm font-bold text-[#0B1B3D] mt-0.5">
                {other.title}
              </div>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

export function SafetyGuidesPage({
  activeGuideSlug,
  onSelectGuide,
  onNavigate,
  onShare,
  offlineCache,
}: SafetyGuidesPageProps) {
  const activeGuide = activeGuideSlug
    ? SAFETY_GUIDES.find((g) => g.slug === activeGuideSlug) || null
    : null;

  if (activeGuide) {
    return (
      <GuideDetailView
        guide={activeGuide}
        onBack={() => onSelectGuide(null)}
        onSelectGuide={(slug) => onSelectGuide(slug)}
        onNavigate={onNavigate}
        onShare={onShare}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <p className="text-sm font-semibold text-[#1D4ED8]">
            Comprehensive Public Safety Guides · Categories A–F
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1B3D] tracking-tight">
            Practical Safety Knowledge for Every Journey
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Clear, actionable guides built for pedestrians, daily commuters, students, women,
            families, and senior citizens—each cached offline and paired with a downloadable safety
            checklist.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              offlineCache.offlineReady ? 'text-emerald-700' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span className="text-slate-700 font-medium">
            {offlineCache.offlineReady
              ? 'All 6 guides cached for offline reading'
              : 'Caching guides for offline access'}
          </span>
          <button
            type="button"
            disabled={offlineCache.syncing || !offlineCache.isOnline}
            onClick={() => void offlineCache.refreshOfflineCache()}
            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${offlineCache.syncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{offlineCache.syncing ? 'Syncing' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAFETY_GUIDES.map((guide) => (
          <div
            key={guide.slug}
            className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#C4B5FD] overflow-hidden flex flex-col justify-between transition-all duration-150 hover:shadow-md"
          >
            <div>
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <SafeImage
                  src={guide.imageUrl}
                  alt={guide.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={guide.title}
                />
              </div>

              <div className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#1D4ED8]">Guide {guide.letter}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.readTime}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#0B1B3D]">{guide.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{guide.subtitle}</p>
                <div className="pt-1 text-xs text-slate-500">
                  Covers: {guide.sections.map((s) => s.heading).join(' · ')}
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 pt-3 flex items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onSelectGuide(guide.slug)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors cursor-pointer"
              >
                <span>Open Full Guide</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onShare({
                      title: `${guide.title} — SafeSteps Guide`,
                      subtitle: guide.subtitle,
                      url: buildGuideShareUrl(guide.slug),
                    })
                  }
                  aria-label={`Share ${guide.title} guide link`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#1D4ED8] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Share</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadChecklistFile(
                      guide.checklistTitle,
                      guide.checklistItems,
                      guide.helplineReminder,
                    )
                  }
                  aria-label={`Download ${guide.title} checklist`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0B1B3D] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Checklist</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
