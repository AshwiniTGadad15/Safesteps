import { ArrowRight, Building2, Bus, HeartHandshake, Moon, PhoneCall, Route } from 'lucide-react';
import { SafetyChecklist } from '../components/SafetyChecklist';
import { SafetyQuiz } from '../components/SafetyQuiz';
import type { GuideSlug, MapPlaceCategory, PageRoute } from '../types';

interface ExploreSafetyPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: (slug: GuideSlug) => void;
  onOpenMapWithFilter: (category?: MapPlaceCategory) => void;
}

const EXPLORE_CARDS: {
  title: string;
  summary: string;
  keyPoints: string[];
  icon: typeof Route;
  actionLabel: string;
  onAction: (props: ExploreSafetyPageProps) => void;
}[] = [
  {
    title: 'Public Space Safety',
    summary: 'Know where civic support facilities sit before visiting parks, markets, or unfamiliar districts.',
    keyPoints: ['OpenStreetMap civic facilities', 'Clear sightlines & exit paths', 'Transparent source dates'],
    icon: Building2,
    actionLabel: 'Open Safety Map',
    onAction: (p) => p.onOpenMapWithFilter(),
  },
  {
    title: 'Street and Road Safety',
    summary: 'Practical habits for footpaths, pedestrian crossings, and crowded commercial corridors.',
    keyPoints: ['Facing oncoming traffic', 'Zebra crossing discipline', 'Reporting broken footpaths'],
    icon: Route,
    actionLabel: 'Read Street Guide',
    onAction: (p) => p.onOpenGuide('street-safety'),
  },
  {
    title: 'Public Transport Safety',
    summary: 'Confident bus, metro, suburban rail, and registered cab commuting practices.',
    keyPoints: ['Station waiting zones', 'Verifying vehicle plates', 'Using transit help desks'],
    icon: Bus,
    actionLabel: 'Read Transport Guide',
    onAction: (p) => p.onOpenGuide('public-transport-safety'),
  },
  {
    title: 'Night-time Safety',
    summary: 'Advance journey planning, illuminated routes, and trusted-contact arrival check-ins.',
    keyPoints: ['Staffed pickup points', 'Battery & SOS readiness', 'Last-mile return planning'],
    icon: Moon,
    actionLabel: 'Read Night Guide',
    onAction: (p) => p.onOpenGuide('night-time-safety'),
  },
  {
    title: 'Women’s Safety Awareness',
    summary: 'Everyday situational awareness, support channels, and formal harassment reporting.',
    keyPoints: ['Trusting early instincts', '112 & 1091 helpline access', 'Campus & transit help desks'],
    icon: HeartHandshake,
    actionLabel: 'Read Women’s Guide',
    onAction: (p) => p.onOpenGuide('womens-safety'),
  },
  {
    title: 'Emergency Preparedness',
    summary: 'Verified Indian emergency helplines, ICE setup, and calm first-response steps.',
    keyPoints: ['112 unified response', '108 medical & 1098 child help', 'Trusted contact checklist'],
    icon: PhoneCall,
    actionLabel: 'Go to Emergency Help',
    onAction: (p) => p.onNavigate('emergency'),
  },
];

export function ExploreSafetyPage(props: ExploreSafetyPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Page Header */}
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold text-[#1D4ED8]">Explore Safety Hub</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1B3D] tracking-tight">
          Awareness, Readiness Checklists & Practical Scenarios
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Review the six core public safety domains, complete your interactive pre-journey
          checklist, and test your decision-making with our 16-question Safety Awareness Quiz.
        </p>
      </div>

      {/* 6 Safety Overview Cards */}
      <section aria-label="Safety Overview Categories" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {EXPLORE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#C4B5FD] p-6 flex flex-col justify-between transition-all duration-150 hover:shadow-md"
            >
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-[#F5F3FF] text-[#1D4ED8] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-[#0B1B3D]">{card.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.summary}</p>
                </div>
                <ul className="space-y-1.5 pt-1 text-xs text-slate-600">
                  {card.keyPoints.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => card.onAction(props)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors cursor-pointer"
                >
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Interactive Personal Safety Checklist */}
      <section aria-label="Personal Safety Checklist">
        <SafetyChecklist />
      </section>

      {/* Interactive Safety Awareness Quiz */}
      <section aria-label="Safety Awareness Quiz">
        <SafetyQuiz />
      </section>
    </div>
  );
}
