import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { SAFETY_QUIZ_QUESTIONS, type QuizDifficulty } from '../data/quizData';

type DifficultyFilter = 'All' | QuizDifficulty;

interface AnswerRecord {
  questionId: string;
  category: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
}

export function SafetyQuiz() {
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (difficulty === 'All') return SAFETY_QUIZ_QUESTIONS;
    return SAFETY_QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty);
  }, [difficulty]);

  const currentQuestion = questions[currentIndex];
  const hasAnsweredCurrent = selectedOption !== null;

  const handleSelectDifficulty = (level: DifficultyFilter) => {
    setDifficulty(level);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  const handleChooseOption = (optionIndex: number) => {
    if (hasAnsweredCurrent || !currentQuestion) return;
    setSelectedOption(optionIndex);
    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        selectedIndex: optionIndex,
        correctIndex: currentQuestion.correctIndex,
        isCorrect: optionIndex === currentQuestion.correctIndex,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  const scoreCount = answers.filter((a) => a.isCorrect).length;
  const scorePct = questions.length > 0 ? Math.round((scoreCount / questions.length) * 100) : 0;

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { correct: number; total: number }>();
    for (const ans of answers) {
      const curr = map.get(ans.category) || { correct: 0, total: 0 };
      curr.total += 1;
      if (ans.isCorrect) curr.correct += 1;
      map.set(ans.category, curr);
    }
    return Array.from(map.entries());
  }, [answers]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
      {/* Header + Difficulty Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            Interactive Safety Awareness Quiz · 16 Practical Scenarios
          </p>
          <h3 className="font-display text-2xl font-bold text-[#0B1B3D] tracking-tight">
            Test Your Public Safety Preparedness
          </h3>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
          role="group"
          aria-label="Filter quiz difficulty"
        >
          {(['All', 'Foundational', 'Intermediate', 'Advanced'] as DifficultyFilter[]).map(
            (level) => (
              <button
                key={level}
                type="button"
                onClick={() => handleSelectDifficulty(level)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  difficulty === level
                    ? 'bg-white text-[#0B1B3D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1B3D]'
                }`}
              >
                {level === 'All' ? 'All Levels (16)' : level}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Results Dashboard */}
      {finished ? (
        <div className="pt-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-[#F5F3FF] rounded-xl p-6 border border-[#DDD6FE]">
            <div className="md:col-span-2 space-y-2">
              <p className="text-xs font-medium text-[#1D4ED8]">Quiz Completed</p>
              <h4 className="font-display text-2xl font-bold text-[#0B1B3D]">
                {scorePct >= 80
                  ? 'Strong Public Safety Awareness'
                  : scorePct >= 55
                    ? 'Solid Foundation — Review Key Scenarios'
                    : 'Good Starting Point — Explore the Safety Guides'}
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                You answered{' '}
                <strong className="text-[#0B1B3D] font-mono tabular-nums">
                  {scoreCount} / {questions.length}
                </strong>{' '}
                questions correctly ({scorePct}%). Review any topic below to reinforce practical
                decision-making in public spaces.
              </p>
            </div>
            <div className="flex flex-col items-start md:items-end justify-center gap-3">
              <div className="font-mono text-4xl font-bold text-[#1D4ED8] tabular-nums">
                {scorePct}%
              </div>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1B3D] hover:bg-[#132A5A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Retake Quiz</span>
              </button>
            </div>
          </div>

          <div>
            <h5 className="font-display text-base font-semibold text-[#0B1B3D] mb-4">
              Performance by Safety Topic
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryBreakdown.map(([cat, stat]) => {
                const pct = Math.round((stat.correct / stat.total) * 100);
                return (
                  <div
                    key={cat}
                    className="p-4 rounded-xl border border-slate-200 bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-[#0B1B3D] truncate">{cat}</span>
                      <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums shrink-0">
                        {stat.correct}/{stat.total}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : currentQuestion ? (
        <div className="pt-6 space-y-6">
          {/* Progress Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#0B1B3D] tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.category}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.difficulty}</span>
            </div>
            <div className="font-mono tabular-nums text-slate-600">
              Score so far: <strong className="text-[#0B1B3D]">{scoreCount}</strong> /{' '}
              {answers.length}
            </div>
          </div>

          {/* Question Text */}
          <h4 className="font-display text-lg sm:text-xl font-bold text-[#0B1B3D] leading-snug">
            {currentQuestion.question}
          </h4>

          {/* Choices */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;

              let styleClass =
                'bg-white border-slate-200 hover:border-[#2563EB] hover:bg-[#F8FAFF] text-[#0B1B3D]';
              if (hasAnsweredCurrent) {
                if (isCorrect) {
                  styleClass = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                } else if (isSelected && !isCorrect) {
                  styleClass = 'bg-rose-50 border-rose-400 text-rose-950';
                } else {
                  styleClass = 'bg-slate-50/70 border-slate-200 text-slate-500';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={hasAnsweredCurrent}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-start justify-between gap-4 ${styleClass} ${
                    hasAnsweredCurrent ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold mt-0.5 text-slate-500 shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="text-sm leading-relaxed font-medium">{option}</span>
                  </div>
                  {hasAnsweredCurrent && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Correct</span>
                    </span>
                  )}
                  {hasAnsweredCurrent && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback & Explanation */}
          {hasAnsweredCurrent && (
            <div className="p-5 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] space-y-3">
              <p className="text-xs font-semibold text-[#1D4ED8]">
                {selectedOption === currentQuestion.correctIndex
                  ? 'Correct choice — why this works'
                  : 'Recommended safer approach'}
              </p>
              <p className="text-sm text-[#0B1B3D] leading-relaxed">
                {currentQuestion.explanation}
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 >= questions.length ? 'View Results Dashboard' : 'Next Question'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
