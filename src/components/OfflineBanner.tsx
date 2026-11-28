import { BookOpen, PhoneCall, WifiOff } from 'lucide-react';
import type { PageRoute } from '../types';

interface OfflineBannerProps {
  isOnline: boolean;
  onNavigate: (route: PageRoute) => void;
}

export function OfflineBanner({ isOnline, onNavigate }: OfflineBannerProps) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#0B1B3D] text-white border-b border-white/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-[#DDD6FE] shrink-0" aria-hidden="true" />
          <span>
            <strong>Offline Mode Active:</strong> Safety guides, checklists, and Indian emergency
            numbers remain available from your device cache. Live map search requires connectivity.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('emergency')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg whitespace-nowrap cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Emergency 112</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guides')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#0B1B3D] bg-white hover:bg-[#F5F3FF] rounded-lg whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Offline Guides</span>
          </button>
        </div>
      </div>
    </div>
  );
}
