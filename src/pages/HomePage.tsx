import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Bus,
  Compass,
  Eye,
  HeartHandshake,
  MapPin,
  Moon,
  PhoneCall,
  Route,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { GUIDE_IMAGES } from '../data/guidesData';
import { SafeImage } from '../components/SafeImage';
import { SafetyChecklist } from '../components/SafetyChecklist';
import type { GuideSlug, MapPlaceCategory, PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: (slug: GuideSlug) => void;
  onOpenMapWithFilter: (category?: MapPlaceCategory) => void;
}

const OVERVIEW_PILLARS: {
  title: string;
  description: string;
  icon: typeof Building2;
  actionLabel: string;
  targetType: 'guide' | 'emergency' | 'map';
  guideSlug?: GuideSlug;
  mapCategory?: MapPlaceCategory;
  span?: string;
}[] = [
  {
    title: 'Public Space Safety',
    description:
      'Locate real public hospitals, police stations, civic shelters, and open facilities before visiting parks, plazas, or unfamiliar neighbourhoods.',
    icon: Building2,
    actionLabel: 'Explore Safety Map',
    targetType: 'map',
    span: 'lg:col-span-2',
  },
  {
    title: 'Street and Road Safety',
    description:
      'Pedestrian crossing habits, footpath visibility checks, and staying alert in crowded urban markets.',
    icon: Route,
    actionLabel: 'Explore More',
    targetType: 'guide',
    guideSlug: 'street-safety',
  },
  {
    title: 'Public Transport Safety',
    description:
      'Safe boarding practices for buses, metros, and rail platforms, plus verifying official hired transport.',
    icon: Bus,
    actionLabel: 'Explore More',
    targetType: 'guide',
    guideSlug: 'public-transport-safety',
  },
  {
    title: 'Night-time Safety',
    description:
      'Route planning after dusk, waiting in illuminated staffed spaces, and private trip check-ins with trusted contacts.',
    icon: Moon,
    actionLabel: 'Explore More',
    targetType: 'guide',
    guideSlug: 'night-time-safety',
  },
  {
    title: 'Women’s Safety Awareness',
    description:
      'Personal awareness habits, official support desks, harassment reporting pathways, and national helpline access.',
    icon: HeartHandshake,
    actionLabel: 'Explore More',
    targetType: 'guide',
    guideSlug: 'womens-safety',
  },
  {
    title: 'Emergency Preparedness',
    description:
      'Direct dialer links to Indian emergency helplines (112, 100, 108, 1091, 1098), ICE setup, and immediate response guides.',
    icon: PhoneCall,
    actionLabel: 'Open Help Center',
    targetType: 'emergency',
    span: 'lg:col-span-2',
  },
];

export function HomePage({ onNavigate, onOpenGuide, onOpenMapWithFilter }: HomePageProps) {
  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#07122B] via-[#0B1B3D] to-[#163372] text-white">
        {/* Subtle lavender & royal blue atmospheric glow */}
        <div
          className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full bg-[#7C3AED]/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/4 w-[420px] h-[420px] rounded-full bg-[#2563EB]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Content Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-[#DDD6FE] tracking-wide">
                Every Step Safer. Every Journey Smarter.
              </p>

              <h1
                className="font-display font-extrabold tracking-tight text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.35rem, 4.1vw, 3.65rem)' }}
              >
                Your Safety Starts With Every Step.
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                Explore public spaces with confidence. Discover safety information, understand your
                surroundings, and access resources that help you make smarter and safer decisions.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-[#F5F3FF] rounded-xl shadow-md transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>Explore Safety</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenMapWithFilter()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/25 backdrop-blur-sm rounded-xl transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#DDD6FE]" aria-hidden="true" />
                  <span>Discover Safety Map</span>
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
                <span>OpenStreetMap Civic Data</span>
                <span aria-hidden="true">·</span>
                <span>Privacy-First Community Reports</span>
                <span aria-hidden="true">·</span>
                <span>Verified Indian Helplines</span>
              </div>
            </div>

            {/* Right Illustration Column */}
            <div className="lg:col-span-6 relative flex items-stretch">
              <div className="relative w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#0F2452]">
                <SafeImage
                  src={GUIDE_IMAGES.hero}
                  alt="Modern illuminated city boulevard with pedestrians, streetlights, and public transit shelter"
                  className="w-full h-full min-h-[300px] lg:min-h-[420px] object-cover"
                  fallbackTitle="SafeSteps Urban Public Space Awareness"
                />

                {/* Subtle glassmorphic floating safety indicators (subtle motion, functional links) */}
                <motion.button
                  type="button"
                  onClick={() => onOpenMapWithFilter('hospital')}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden sm:flex items-center gap-2.5 absolute top-4 left-4 px-3.5 py-2 rounded-xl bg-[#0B1B3D]/80 hover:bg-[#0B1B3D]/95 backdrop-blur-md border border-white/20 text-left transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-[#C4B5FD] shrink-0" aria-hidden="true" />
                  <div className="leading-tight">
                    <span className="block text-xs font-semibold text-white whitespace-nowrap">
                      Civic Safety Map
                    </span>
                    <span className="block text-[11px] text-slate-300 whitespace-nowrap">
                      Hospitals, Police & Transit
                    </span>
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => onNavigate('emergency')}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden sm:flex items-center gap-2.5 absolute bottom-4 right-4 px-3.5 py-2 rounded-xl bg-white/92 hover:bg-white backdrop-blur-md border border-white/60 text-left shadow-lg transition-colors cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  <div className="leading-tight">
                    <span className="block text-xs font-bold text-[#0B1B3D] whitespace-nowrap">
                      Emergency Help · 112
                    </span>
                    <span className="block text-[11px] text-slate-600 whitespace-nowrap">
                      Direct Indian Helpline Access
                    </span>
                  </div>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE HIGHLIGHTS STRIP */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {[
              {
                index: '01.',
                title: 'Stay Aware',
                text: 'Understand public infrastructure around you—hospitals, police stations, transit hubs, and community-flagged lighting or walkway issues.',
                icon: Eye,
              },
              {
                index: '02.',
                title: 'Stay Prepared',
                text: 'Use practical pre-journey checklists, scenario quizzes, and downloadable guides tailored for students, women, families, and seniors.',
                icon: ShieldCheck,
              },
              {
                index: '03.',
                title: 'Stay Safe',
                text: 'Keep verified emergency numbers and calm step-by-step response resources one tap away without compromising your personal privacy.',
                icon: HeartHandshake,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="py-5 md:py-2 md:px-8 first:md:pl-0 last:md:pr-0 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                      <span className="font-mono text-sm font-semibold text-[#1D4ED8] mr-1.5">
                        {item.index}
                      </span>
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SAFETY OVERVIEW DASHBOARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-semibold text-[#1D4ED8]">Safety Overview Dashboard</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1B3D] tracking-tight">
              Six Pillars of Everyday Public Space Safety
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Practical, verified civic resources organized around real journeys—from daily
              commuting and evening walks to emergency preparedness.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('guides')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            <span>Browse all 6 safety guides</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {OVERVIEW_PILLARS.map((card) => {
            const Icon = card.icon;
            const handleClick = () => {
              if (card.targetType === 'guide' && card.guideSlug) {
                onOpenGuide(card.guideSlug);
              } else if (card.targetType === 'emergency') {
                onNavigate('emergency');
              } else {
                onOpenMapWithFilter(card.mapCategory);
              }
            };

            return (
              <motion.div
                key={card.title}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className={`group bg-white rounded-2xl border border-slate-200/90 hover:border-[#C4B5FD] p-6 flex flex-col justify-between transition-colors shadow-xs hover:shadow-md ${
                  card.span || ''
                }`}
              >
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F5F3FF] group-hover:bg-[#1D4ED8] text-[#1D4ED8] group-hover:text-white flex items-center justify-center transition-colors duration-150">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-bold text-[#0B1B3D]">{card.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{card.description}</p>
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    type="button"
                    onClick={handleClick}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] group-hover:text-[#0B1B3D] transition-colors cursor-pointer"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE MAP & COMMUNITY FEATURE BAND */}
      <section className="bg-[#F1F5F9]/80 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Map Spotlight */}
            <div className="lg:col-span-7 bg-[#0B1B3D] text-white rounded-2xl p-8 sm:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
              <div className="space-y-4 relative z-10">
                <p className="text-xs font-semibold text-[#DDD6FE]">
                  Powered by OpenStreetMap Civic Records
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Explore Public Safety Infrastructure Before You Travel
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  Search any Indian city or neighbourhood to locate real hospitals, police stations,
                  public transport hubs, mapped street lighting, and moderated community reports—with
                  transparent data sources and zero fabricated safety scores.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-200">
                  <div>Public Hospitals</div>
                  <div>Police Stations</div>
                  <div>Emergency Services</div>
                  <div>Transit Stations</div>
                  <div>Mapped Lighting</div>
                  <div>Community Reports</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 relative z-10">
                <button
                  type="button"
                  onClick={() => onOpenMapWithFilter()}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-[#F5F3FF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Open Interactive Safety Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMapWithFilter('police')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Find Nearby Police</span>
                </button>
              </div>
            </div>

            {/* Community Participation & Quiz Card */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-7 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>Community Safety Reporting</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B1B3D]">
                    Report Infrastructure Gaps Responsibly
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Flag broken streetlights, damaged footpaths, or unsafe crossings. Personal
                    details are automatically scrubbed, and every entry is clearly labelled
                    unverified until reviewed.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate('community')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors cursor-pointer"
                  >
                    <span>Submit or view community reports</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="bg-[#F5F3FF] rounded-2xl border border-[#DDD6FE] p-7 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                    <AlertCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Interactive Readiness</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B1B3D]">
                    Take the 16-Question Safety Awareness Quiz
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Practise real-world urban scenarios across Foundational, Intermediate, and
                    Advanced levels with immediate practical explanations.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors cursor-pointer"
                  >
                    <span>Launch Safety Quiz & Checklist</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PERSONAL SAFETY CHECKLIST PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SafetyChecklist compact />
      </section>
    </div>
  );
}
