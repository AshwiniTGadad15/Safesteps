import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Download,
  PhoneCall,
  RefreshCw,
  Shield,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import {
  EMERGENCY_PREPAREDNESS_STEPS,
  INDIAN_EMERGENCY_NUMBERS,
  TRUSTED_CONTACT_CHECKLIST,
} from '../data/emergencyData';
import { downloadChecklistFile } from '../data/guidesData';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type { OfflineSafetyCacheState } from '../hooks/useOfflineSafetyCache';
import type { MapPlaceCategory } from '../types';

interface EmergencyHelpPageProps {
  onOpenMapWithFilter: (category?: MapPlaceCategory) => void;
  offlineCache: OfflineSafetyCacheState;
}

export function EmergencyHelpPage({ onOpenMapWithFilter, offlineCache }: EmergencyHelpPageProps) {
  const [checkedTrusted, setCheckedTrusted] = useState<string[]>([]);
  const [expandedScenario, setExpandedScenario] = useState<string>(
    EMERGENCY_PREPAREDNESS_STEPS[0].id,
  );

  const toggleTrusted = (id: string) => {
    setCheckedTrusted((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      {/* Prominent Emergency Banner */}
      <section className="bg-gradient-to-br from-[#0B1B3D] via-[#102552] to-[#1D4ED8] text-white rounded-2xl p-6 sm:p-10 space-y-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#DDD6FE]">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Emergency Help Center · India Official Helplines</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Immediate Emergency Assistance & Preparedness
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              If you or someone nearby is in immediate danger, use the telephone links below to open
              your phone’s dialer and call official emergency services directly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <a
              href="tel:112"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-base font-bold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-xl shadow-lg transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-5 h-5" aria-hidden="true" />
              <span>Call 112 (Emergency)</span>
            </a>
            <p className="text-[11px] text-slate-300 max-w-xs text-center sm:text-left lg:text-center">
              Tapping opens your device’s phone dialer. SafeSteps does not place calls automatically
              or track your call.
            </p>
          </div>
        </div>

        {/* Fast Facility Locators */}
        <div className="pt-5 border-t border-white/15 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenMapWithFilter('police')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-[#F5F3FF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Shield className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <span>Find Nearby Police Station</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenMapWithFilter('hospital')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-[#F5F3FF] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Building2 className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
            <span>Find Nearby Hospital</span>
          </button>
        </div>
      </section>

      {/* Offline Service Worker Cache Status */}
      <section className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 text-sm">
          {offlineCache.offlineReady ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <WifiOff className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-0.5">
            <p className="font-semibold text-[#0B1B3D]">
              {offlineCache.offlineReady
                ? 'Offline Emergency & Safety Cache Active'
                : 'Preparing Offline Safety Cache'}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              All 5 Indian emergency helplines, all 6 safety guides, and downloadable checklists are
              cached via Service Worker so you can open them even without mobile data.
              {offlineCache.lastSyncedAt ? ` Last verified at ${offlineCache.lastSyncedAt}.` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={offlineCache.syncing || !offlineCache.isOnline}
            onClick={() => void offlineCache.refreshOfflineCache()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1B3D] bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${offlineCache.syncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{offlineCache.syncing ? 'Updating Cache...' : 'Refresh Offline Copy'}</span>
          </button>

          <a
            href="/offline-emergency.html"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#F5F3FF] hover:bg-[#EDE9FE] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Open Lite Offline Card</span>
          </a>

          <PWAInstallButton />
        </div>
      </section>

      {/* Emergency Helpline Directory */}
      <section aria-label="Indian Emergency Numbers" className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#0B1B3D]">
            Verified Indian Emergency Numbers
          </h2>
          <p className="text-sm text-slate-600">
            Save these official helplines to your contacts. Regional routing for legacy numbers may
            vary; 112 is India’s unified pan-India emergency response number.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {INDIAN_EMERGENCY_NUMBERS.map((helpline) => (
            <div
              key={helpline.number}
              className={`rounded-2xl p-6 flex flex-col justify-between gap-5 border ${
                helpline.primary
                  ? 'bg-[#F5F3FF] border-[#C4B5FD]'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-3xl font-extrabold text-[#0B1B3D] tabular-nums">
                    {helpline.number}
                  </span>
                  <span className="text-xs font-semibold text-[#1D4ED8]">{helpline.scope}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#0B1B3D]">
                  {helpline.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{helpline.description}</p>
                <p className="text-xs text-slate-500 leading-relaxed pt-1 border-t border-slate-200/70">
                  {helpline.availabilityNote}
                </p>
              </div>

              <a
                href={`tel:${helpline.number}`}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  helpline.primary
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                    : 'bg-[#0B1B3D] hover:bg-[#132A5A] text-white'
                }`}
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                <span>Call {helpline.number} via Dialer</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Preparedness Guide & Trusted Contact Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Emergency Preparedness Guide */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1D4ED8]">Step-by-Step Response</p>
            <h2 className="font-display text-2xl font-bold text-[#0B1B3D]">
              Emergency Preparedness Guide
            </h2>
            <p className="text-sm text-slate-600">
              Select a scenario to review calm, practical immediate actions.
            </p>
          </div>

          <div className="space-y-3">
            {EMERGENCY_PREPAREDNESS_STEPS.map((item) => {
              const open = expandedScenario === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/40"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedScenario(open ? '' : item.id)}
                    aria-expanded={open}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[#0B1B3D]">
                      {item.scenario}
                    </span>
                    <span className="text-xs font-semibold text-[#1D4ED8] shrink-0">
                      {open ? 'Hide' : 'View steps'}
                    </span>
                  </button>

                  {open && (
                    <ol className="px-5 py-4 space-y-2.5 border-t border-slate-100 text-sm text-slate-700 leading-relaxed">
                      {item.steps.map((step, idx) => (
                        <li key={step} className="flex items-start gap-3">
                          <span className="font-mono text-xs font-bold text-[#1D4ED8] mt-1 shrink-0">
                            0{idx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Trusted Contact Safety Checklist */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Local Device Setup</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#0B1B3D]">
                Trusted Contact Safety Checklist
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadChecklistFile(
                  'Trusted Contact Safety Checklist',
                  TRUSTED_CONTACT_CHECKLIST.map((c) => `${c.label} — ${c.detail}`),
                  'Complete these steps on your mobile device so trusted contacts and emergency responders can reach help faster.',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1B3D] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Configure these safeguards directly in your phone settings. SafeSteps never asks for or
            stores your personal family contact numbers.
          </p>

          <div className="space-y-2.5">
            {TRUSTED_CONTACT_CHECKLIST.map((item) => {
              const checked = checkedTrusted.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleTrusted(item.id)}
                  className={`w-full text-left p-4 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#F5F3FF] border-[#C4B5FD]'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#0B1B3D]">{item.label}</div>
                    <div className="text-xs text-slate-600 mt-1 leading-relaxed">{item.detail}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="text-xs font-mono text-slate-600 tabular-nums pt-2 border-t border-slate-100">
            Completed: {checkedTrusted.length} / {TRUSTED_CONTACT_CHECKLIST.length} safeguards
          </div>
        </section>
      </div>
    </div>
  );
}
