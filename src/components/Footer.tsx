import { Mail, MapPin, Phone, Share2 } from 'lucide-react';
import { SafeStepsMark } from './Header';
import { PWAInstallButton } from './PWAInstallButton';
import type { GuideSlug, PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onOpenGuide: (slug: GuideSlug) => void;
  onShareCurrentPage: () => void;
}

export function Footer({ onNavigate, onOpenGuide, onShareCurrentPage }: FooterProps) {
  return (
    <footer className="bg-[#0B1B3D] text-slate-200 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 cursor-pointer"
            >
              <SafeStepsMark light />
              <span className="font-display text-xl font-bold text-white tracking-tight">
                SafeSteps
              </span>
            </button>
            <p className="text-sm font-medium text-[#DDD6FE]">
              Every Step Safer. Every Journey Smarter.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              A privacy-first public space safety information platform helping residents, students,
              families, and travellers access civic infrastructure maps, practical guides, and
              verified emergency helplines.
            </p>
            <div className="pt-1">
              <PWAInstallButton variant="dark" />
            </div>
            <div className="pt-2 flex items-center gap-4 text-xs text-slate-400">
              <span>Social channels:</span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                X / Twitter
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                LinkedIn
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Instagram
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Navigation</h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                { label: 'Home', route: 'home' as PageRoute },
                { label: 'Explore Safety', route: 'explore' as PageRoute },
                { label: 'Safety Map', route: 'map' as PageRoute },
                { label: 'Safety Guides', route: 'guides' as PageRoute },
                { label: 'Community Reports', route: 'community' as PageRoute },
                { label: 'About SafeSteps', route: 'about' as PageRoute },
              ].map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Safety Guides */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Safety Resources</h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                { label: 'Street Safety Guide', slug: 'street-safety' as GuideSlug },
                { label: 'Public Transport Safety', slug: 'public-transport-safety' as GuideSlug },
                { label: 'Night-time Safety', slug: 'night-time-safety' as GuideSlug },
                { label: 'Women’s Safety Awareness', slug: 'womens-safety' as GuideSlug },
                { label: 'Child Safety Habits', slug: 'child-safety' as GuideSlug },
                { label: 'Senior Citizen Safety', slug: 'senior-citizen-safety' as GuideSlug },
              ].map((item) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    onClick={() => onOpenGuide(item.slug)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Emergency & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-display text-sm font-semibold text-white">Emergency & Contact</h2>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center justify-between gap-2">
                <span>National Emergency</span>
                <a
                  href="tel:112"
                  className="font-mono font-semibold text-white hover:text-[#DDD6FE] tabular-nums"
                >
                  112
                </a>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Ambulance (varies by state)</span>
                <a
                  href="tel:108"
                  className="font-mono font-semibold text-white hover:text-[#DDD6FE] tabular-nums"
                >
                  108
                </a>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Women Helpline</span>
                <a
                  href="tel:1091"
                  className="font-mono font-semibold text-white hover:text-[#DDD6FE] tabular-nums"
                >
                  1091
                </a>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Child Helpline</span>
                <a
                  href="tel:1098"
                  className="font-mono font-semibold text-white hover:text-[#DDD6FE] tabular-nums"
                >
                  1098
                </a>
              </li>
            </ul>

            <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact & Feedback Desk
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onNavigate('emergency')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Open Emergency Help Center
                </button>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0" aria-hidden="true" />
                <span>Public Safety Awareness Initiative, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} SafeSteps Public Safety Information Platform. Informational
            resource only; always dial 112 in immediate emergencies.
          </p>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={onShareCurrentPage}
              className="inline-flex items-center gap-1.5 text-[#DDD6FE] hover:text-white transition-colors cursor-pointer whitespace-nowrap font-medium"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share this page</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Terms and Conditions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Feedback
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
