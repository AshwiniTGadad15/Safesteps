import { ArrowRight, Compass, Eye, HeartHandshake, Lock, ShieldCheck, Users } from 'lucide-react';
import { GUIDE_IMAGES } from '../data/guidesData';
import { SafeImage } from '../components/SafeImage';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-sm font-semibold text-[#1D4ED8]">About SafeSteps</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0B1B3D] tracking-tight leading-[1.1]">
            Making Public Spaces Safer Through Awareness.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            SafeSteps is designed to improve public safety awareness by making important safety
            information, emergency resources, and community insights accessible to everyone—whether
            you are a student commuting to campus, a working professional travelling after dusk, a
            parent visiting a park, a senior citizen running errands, or a traveller exploring a new
            city.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer"
            >
              <span>Explore Safety Map</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1B3D] bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
            >
              <span>Contact & Feedback</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-[#0B1B3D]">
          <SafeImage
            src={GUIDE_IMAGES.mission}
            alt="Panoramic twilight view of connected civic parks, hospitals, transit stations, and illuminated boulevards"
            className="w-full h-full min-h-[280px] object-cover"
            fallbackTitle="SafeSteps Civic Awareness Vision"
          />
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0B1B3D] text-white rounded-2xl p-8 space-y-3">
          <p className="text-xs font-semibold text-[#DDD6FE]">Our Mission</p>
          <h2 className="font-display text-2xl font-bold leading-snug">
            “To empower individuals with accessible safety information and practical resources that
            help them navigate public spaces with greater awareness and confidence.”
          </h2>
        </div>

        <div className="bg-[#F5F3FF] text-[#0B1B3D] border border-[#DDD6FE] rounded-2xl p-8 space-y-3">
          <p className="text-xs font-semibold text-[#1D4ED8]">Our Vision</p>
          <h2 className="font-display text-2xl font-bold leading-snug">
            “A world where everyone can access the information and resources needed to feel more
            confident in public spaces.”
          </h2>
        </div>
      </section>

      {/* Objectives */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-semibold text-[#1D4ED8]">Our Objectives</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1B3D]">
            How SafeSteps Turns Information Into Everyday Confidence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Compass,
              title: '01. Transparent Civic Mapping',
              text: 'Surface real hospitals, police stations, transit hubs, and mapped public facilities using open geographic data—never fabricated neighbourhood scores.',
            },
            {
              icon: Eye,
              title: '02. Practical Preventive Education',
              text: 'Provide clear, jargon-free safety guides, checklists, and interactive scenario quizzes tailored to diverse age groups and commuting realities.',
            },
            {
              icon: Users,
              title: '03. Responsible Community Participation',
              text: 'Enable citizens to log broken streetlights, damaged footpaths, and missing facilities while strictly protecting privacy and moderation integrity.',
            },
            {
              icon: ShieldCheck,
              title: '04. Fast Emergency Accessibility',
              text: 'Keep official Indian emergency helplines (112, 100, 108, 1091, 1098) and calm response guides immediately reachable on mobile and desktop.',
            },
            {
              icon: Lock,
              title: '05. Privacy-First Architecture',
              text: 'Never broadcast a user’s live location, never require unnecessary personal profiles, and automatically scrub phone numbers and emails from public reports.',
            },
            {
              icon: HeartHandshake,
              title: '06. Inclusive Public Design',
              text: 'Support students, women, children, senior citizens, tourists, and daily workers with legible, accessible, high-contrast interfaces.',
            },
          ].map((obj) => {
            const Icon = obj.icon;
            return (
              <div
                key={obj.title}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#1D4ED8] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B1B3D]">{obj.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{obj.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why SafeSteps Matters & Our Impact */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-slate-200">
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#0B1B3D]">Why SafeSteps Matters</h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Public safety information is often fragmented across municipal notices, unverified
            social posts, and hard-to-find helpline directories. When people travel through an
            unfamiliar neighbourhood or commute after dark, clear facts—where the nearest hospital,
            police station, or staffed metro hub sits—matter far more than rumours or alarmist
            labels.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            By pairing open civic infrastructure maps with preventive education and privacy-safe
            community observations, SafeSteps helps individuals make informed everyday choices while
            highlighting physical gaps like broken lighting and damaged footpaths.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-7 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#0B1B3D]">Our Impact & Commitments</h2>
          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <div className="pb-3 border-b border-slate-100">
              <strong className="text-[#0B1B3D] block">Zero Fabricated Safety Ratings</strong>
              We refuse to label any neighbourhood “safe” or “dangerous” using opaque or unverified
              scores. Users always see the original data source and verification state.
            </div>
            <div className="pb-3 border-b border-slate-100">
              <strong className="text-[#0B1B3D] block">Six Dedicated Audience Guides</strong>
              Actionable guidance and downloadable checklists designed specifically for pedestrians,
              commuters, night travellers, women, children, and senior citizens.
            </div>
            <div>
              <strong className="text-[#0B1B3D] block">Transparent Civic Collaboration</strong>
              Structured community reporting separates verified infrastructure issues from pending
              observations so civic awareness stays trustworthy and constructive.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
