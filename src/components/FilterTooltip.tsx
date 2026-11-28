import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';

export interface FilterTooltipContent {
  title: string;
  pinCode: string;
  represents: string;
  whyUseful: string;
  dataNote: string;
}

interface FilterTooltipProps {
  content: FilterTooltipContent;
  isActive: boolean;
  itemCount: number;
  loading: boolean;
  areaName: string;
  children: (props: {
    ariaDescribedBy: string | undefined;
    onFocus: () => void;
    onBlur: () => void;
  }) => ReactNode;
}

export function FilterTooltip({
  content,
  isActive,
  itemCount,
  loading,
  areaName,
  children,
}: FilterTooltipProps) {
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [horizontalAlign, setHorizontalAlign] = useState<'center' | 'left' | 'right'>('center');
  const [verticalPlacement, setVerticalPlacement] = useState<'top' | 'bottom'>('bottom');

  const computePlacement = () => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const tooltipWidth = 288; // w-72
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (rect.left + rect.width / 2 - tooltipWidth / 2 < 12) {
      setHorizontalAlign('left');
    } else if (rect.left + rect.width / 2 + tooltipWidth / 2 > vw - 12) {
      setHorizontalAlign('right');
    } else {
      setHorizontalAlign('center');
    }

    // Prefer opening below so header never clips it, flip above if near bottom
    if (vh - rect.bottom < 220 && rect.top > 220) {
      setVerticalPlacement('top');
    } else {
      setVerticalPlacement('bottom');
    }
  };

  const handleOpen = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    computePlacement();
    setOpen(true);
  };

  const handleScheduleClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      closeTimerRef.current = null;
    }, 110);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const alignClasses =
    horizontalAlign === 'left'
      ? 'left-0'
      : horizontalAlign === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  const placementClasses = verticalPlacement === 'top' ? 'bottom-full mb-2.5' : 'top-full mt-2.5';

  const contextCountLabel = loading
    ? 'Checking mapped records...'
    : itemCount === 0
      ? `0 records mapped near ${areaName}`
      : `${itemCount} ${itemCount === 1 ? 'location' : 'locations'} mapped here`;

  return (
    <div
      ref={wrapperRef}
      className="relative inline-flex"
      onMouseEnter={handleOpen}
      onMouseLeave={handleScheduleClose}
    >
      {children({
        ariaDescribedBy: open ? tooltipId : undefined,
        onFocus: handleOpen,
        onBlur: handleScheduleClose,
      })}

      {open && (
        <div
          id={tooltipId}
          role="tooltip"
          onMouseEnter={handleOpen}
          onMouseLeave={handleScheduleClose}
          className={`absolute z-50 w-72 ${alignClasses} ${placementClasses} rounded-xl bg-[#0B1B3D] text-white border border-white/15 shadow-xl p-4 text-left pointer-events-auto transition-opacity duration-150`}
        >
          {/* Header Row: Pin + Title + Live Visibility State */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-xs font-bold text-[#DDD6FE] shrink-0">
                [{content.pinCode}]
              </span>
              <span className="font-display text-xs font-bold text-white truncate">
                {content.title}
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#DDD6FE] whitespace-nowrap shrink-0">
              {isActive ? 'Shown on map' : 'Hidden'}
            </span>
          </div>

          {/* Body Details */}
          <div className="pt-2.5 space-y-2 text-xs leading-relaxed">
            <div>
              <span className="font-semibold text-[#DDD6FE]">What it shows: </span>
              <span className="text-slate-200">{content.represents}</span>
            </div>
            <div>
              <span className="font-semibold text-[#DDD6FE]">Why it helps: </span>
              <span className="text-slate-200">{content.whyUseful}</span>
            </div>
          </div>

          {/* Context-Aware Footer: Live Count + Data Source Transparency */}
          <div className="mt-3 pt-2.5 border-t border-white/15 space-y-1 text-[11px]">
            <div className="font-mono text-white/95 tabular-nums">{contextCountLabel}</div>
            <div className="flex items-start gap-1.5 text-slate-300 leading-snug">
              <Info className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{content.dataNote}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
