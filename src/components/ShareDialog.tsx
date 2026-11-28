import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Share2, ShieldCheck, X } from 'lucide-react';
import { copyTextToClipboard, type SharePayload } from '../utils/shareLinks';

interface ShareDialogProps {
  payload: SharePayload | null;
  onClose: () => void;
}

export function ShareDialog({ payload, onClose }: ShareDialogProps) {
  const [copiedMode, setCopiedMode] = useState<'none' | 'url' | 'summary'>('none');
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    setCopiedMode('none');
    setCopyError(null);
  }, [payload?.url]);

  useEffect(() => {
    if (!payload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payload, onClose]);

  if (!payload) return null;

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopyUrl = async () => {
    setCopyError(null);
    const ok = await copyTextToClipboard(payload.url);
    if (ok) {
      setCopiedMode('url');
      window.setTimeout(() => setCopiedMode('none'), 2400);
    } else {
      setCopyError('Could not access clipboard automatically. Select and copy the link above.');
    }
  };

  const handleCopyWithTitle = async () => {
    setCopyError(null);
    const formatted = `${payload.title} — ${payload.subtitle}\n${payload.url}`;
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedMode('summary');
      window.setTimeout(() => setCopiedMode('none'), 2400);
    } else {
      setCopyError('Could not access clipboard automatically. Select and copy the link above.');
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: payload.title,
        text: payload.subtitle,
        url: payload.url,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07122B]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
              <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Share SafeSteps Link</span>
            </div>
            <h2
              id="share-dialog-title"
              className="font-display text-lg font-bold text-[#0B1B3D] leading-snug"
            >
              {payload.title}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">{payload.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0B1B3D] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shareable Link Input + Primary Copy Button */}
        <div className="space-y-2">
          <label htmlFor="share-link-input" className="block text-xs font-semibold text-[#0B1B3D]">
            Direct Sharing Link
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="share-link-input"
              type="text"
              readOnly
              value={payload.url}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-[#0B1B3D] select-all outline-none focus:border-[#2563EB]"
            />
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedMode === 'url' ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Copied Link</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
          {copyError && <p className="text-xs text-rose-700">{copyError}</p>}
        </div>

        {/* Secondary Share Options */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopyWithTitle}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0B1B3D] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {copiedMode === 'summary' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Copied Title & Link</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                <span>Copy With Summary</span>
              </>
            )}
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#F5F3FF] hover:bg-[#EDE9FE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Share via Device</span>
            </button>
          )}
        </div>

        {/* Privacy Assurance */}
        <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {payload.privacyNote ||
              'Shared links point only to public SafeSteps resources and never include personal details or precise private location coordinates.'}
          </span>
        </div>
      </div>
    </div>
  );
}
