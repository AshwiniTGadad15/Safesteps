import { ArrowLeft } from 'lucide-react';
import type { PageRoute } from '../types';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (route: PageRoute) => void;
}

export function LegalPage({ mode, onNavigate }: LegalPageProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to SafeSteps Home</span>
      </button>

      {mode === 'privacy' ? (
        <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 space-y-6">
          <div className="space-y-2 pb-4 border-b border-slate-100">
            <p className="text-xs font-semibold text-[#1D4ED8]">Privacy & Data Handling</p>
            <h1 className="font-display text-3xl font-extrabold text-[#0B1B3D]">Privacy Policy</h1>
            <p className="text-xs text-slate-500">Last updated: November 2026</p>
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              1. Privacy-First Principle
            </h2>
            <p>
              SafeSteps is built to provide public space safety information without tracking
              individuals. You can browse the Safety Map, Safety Guides, Checklists, Safety Quiz,
              and Emergency Help Center without creating an account or sharing personal data.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              2. Location Permission Handling
            </h2>
            <p>
              When you explicitly choose “Use Current Location” on the Safety Map, SafeSteps asks
              for your consent before requesting browser geolocation. Your precise coordinates stay
              strictly within your session to center the map and query nearby public facilities and
              are never published publicly.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              3. Community Report Redaction & Area Rounding
            </h2>
            <p>
              Community reports are intended strictly for public-space conditions (such as broken
              streetlights or damaged footpaths). SafeSteps automatically redacts phone numbers and
              email addresses from report descriptions, rounds stored map pins to neighborhood
              precision (~110m), validates uploaded photos strictly by file signature, and allows
              moderators to hide any submission containing personal details or unverified personal
              accusations.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              4. Checklists, Quizzes & Contact Forms
            </h2>
            <p>
              Personal safety checklists and quiz scores run locally in your browser. Contact and
              feedback form submissions store only the fields you voluntarily submit so our team can
              respond or improve the platform.
            </p>
          </section>
        </article>
      ) : (
        <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 space-y-6">
          <div className="space-y-2 pb-4 border-b border-slate-100">
            <p className="text-xs font-semibold text-[#1D4ED8]">Platform Guidelines</p>
            <h1 className="font-display text-3xl font-extrabold text-[#0B1B3D]">
              Terms and Conditions
            </h1>
            <p className="text-xs text-slate-500">Last updated: November 2026</p>
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              1. Informational Purpose Only
            </h2>
            <p>
              SafeSteps provides educational safety guides, public civic mapping from OpenStreetMap,
              and directory links to official Indian emergency numbers. SafeSteps is not an
              emergency dispatch provider and cannot guarantee real-time safety conditions in any
              public area. In any urgent emergency, dial 112 directly from your telephone.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              2. Data Accuracy & Unverified Community Reports
            </h2>
            <p>
              Civic facility details are sourced from OpenStreetMap and clearly display their source
              and last available update date. Community-submitted reports represent individual
              observations and remain labelled “Unverified Community Report” until reviewed by
              moderators. SafeSteps does not publish automated safety ratings for neighbourhoods.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
              3. Acceptable Community Reporting Conduct
            </h2>
            <p>
              Users submitting community reports agree to share objective observations about public
              spaces and must not upload personal identifying data, photographs of unconsenting
              individuals, defamatory statements, or false emergency reports. Moderators may hide or
              remove any submission that violates these rules.
            </p>
          </section>
        </article>
      )}
    </div>
  );
}
