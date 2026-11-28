import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Download, RotateCcw } from 'lucide-react';
import { PERSONAL_SAFETY_CHECKLIST } from '../data/emergencyData';
import { downloadChecklistFile } from '../data/guidesData';

interface SafetyChecklistProps {
  compact?: boolean;
}

export function SafetyChecklist({ compact = false }: SafetyChecklistProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const total = PERSONAL_SAFETY_CHECKLIST.length;
  const completedCount = checkedIds.length;
  const percentage = Math.round((completedCount / total) * 100);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetChecklist = () => {
    setCheckedIds([]);
  };

  const handleDownload = () => {
    downloadChecklistFile(
      'Personal Pre-Journey Safety Checklist',
      PERSONAL_SAFETY_CHECKLIST.map((t) => `${t.label} — ${t.detail}`),
      'Keep this checklist handy before commuting, walking after dusk, or visiting unfamiliar public areas.',
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            Interactive Pre-Journey Readiness
          </p>
          <h3 className="font-display text-2xl font-bold text-[#0B1B3D] tracking-tight">
            Personal Safety Checklist
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-xl">
            Run through these six practical steps before heading out. Your progress stays strictly on
            your device and is never transmitted.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0B1B3D] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={resetChecklist}
            disabled={completedCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-[#0B1B3D] disabled:opacity-40 disabled:cursor-not-allowed border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Animated Progress Bar */}
      <div className="py-5">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-slate-700">
            {percentage === 100
              ? 'All pre-journey safety steps confirmed'
              : `${completedCount} of ${total} steps checked`}
          </span>
          <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
            {percentage}%
          </span>
        </div>
        <div
          className="h-2.5 w-full bg-[#EDE9FE] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Safety checklist completion percentage"
        >
          <motion.div
            className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] rounded-full"
            initial={false}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Tasks List */}
      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'md:grid-cols-2'} gap-3`}>
        {PERSONAL_SAFETY_CHECKLIST.map((task) => {
          const checked = checkedIds.includes(task.id);
          return (
            <button
              key={task.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggleItem(task.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-start gap-3.5 cursor-pointer ${
                checked
                  ? 'bg-[#F5F3FF] border-[#C4B5FD]'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                  checked
                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                    : 'bg-white border-slate-300 text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold transition-colors ${
                    checked ? 'text-[#0B1B3D] line-through decoration-[#1D4ED8]/50' : 'text-[#0B1B3D]'
                  }`}
                >
                  {task.label}
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{task.detail}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
