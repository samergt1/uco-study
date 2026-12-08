'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Edit3,
  Flag,
  Info,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  Difficulty,
  QuestionSource,
  StudyRepository,
  TestQuestion,
  TestTrust,
} from '@/types/study';
import {
  mergeQuestionsWithCustom,
  recordQuestionResults,
  resetSeenForIds,
  useStudyUserState,
} from '@/lib/study-storage';
import { RichText } from '@/components/RichText';

type RepeatStrategy = 'smart' | 'unseen' | 'all';
type FeedbackMode = 'instant' | 'exam';
type PenaltyMode = 0 | 0.25 | 0.33;
type StudyMode = 'normal' | 'reinforce';

/** Cómo se muestra cada nivel de fiabilidad del banco de test. */
const TRUST_META: Record<
  TestTrust,
  {
    label: string;
    tag: string;
    icon: typeof ShieldCheck;
    badge: string;
    banner: string;
    iconColor: string;
  }
> = {
  verified: {
    label: 'Verificado por humano · preguntas de este año',
    tag: '✅ verificado',
    icon: ShieldCheck,
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    banner: 'bg-emerald-50/80 border-emerald-200 text-emerald-900',
    iconColor: 'text-emerald-600',
  },
  current: {
    label: 'Temario actual y ejercicios de este año',
    tag: '📘 temario y ejercicios actuales',
    icon: BookOpen,
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    banner: 'bg-sky-50/80 border-sky-200 text-sky-900',
    iconColor: 'text-sky-600',
  },
  partial: {
    label: 'Parcial · sin contrastar con examen oficial',
    tag: '○ parcial',
    icon: Info,
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    banner: 'bg-amber-50/80 border-amber-200 text-amber-900',
    iconColor: 'text-amber-500',
  },
  sparse: {
    label: 'Poca fiabilidad · no te fíes del todo',
    tag: '⚠️ poca fiabilidad',
    icon: AlertTriangle,
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    banner: 'bg-rose-50/80 border-rose-200 text-rose-900',
    iconColor: 'text-rose-500',
  },
};

interface ActiveQuestion extends TestQuestion {
  shuffledOptions: string[];
  shuffledCorrectIndex: number;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestion(q: TestQuestion, shouldShuffleOptions: boolean): ActiveQuestion {
  if (!shouldShuffleOptions) {
    return {
      ...q,
      shuffledOptions: q.options,
      shuffledCorrectIndex: q.correctIndex,
    };
  }
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
  const mixed = shuffleArray(indexed);
  return {
    ...q,
    shuffledOptions: mixed.map((m) => m.text),
    shuffledCorrectIndex: mixed.findIndex((m) => m.isCorrect),
  };
}

export function TestsClient({ repository }: { repository: StudyRepository }) {
  const searchParams = useSearchParams();
  const userState = useStudyUserState();

  const initialSubject = searchParams.get('subject') ?? 'calculo';
  const initialCourse = (() => {
    const qCourse = searchParams.get('course');
    if (qCourse) return qCourse;
    const owner = repository.curriculum.courses.find((c) =>
      c.subjects.some((s) => s.id === initialSubject)
    );
    return owner ? owner.id : '1-primero';
  })();

  const [courseId, setCourseId] = useState<string>(initialCourse);
  const [subjectId, setSubjectId] = useState<string>(initialSubject);
  const [temasBySubject, setTemasBySubject] = useState<Record<string, string[]>>({});
  const [sourceFilter, setSourceFilter] = useState<'all' | QuestionSource>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [repeatStrategy, setRepeatStrategy] = useState<RepeatStrategy>('smart');
  const [questionCount, setQuestionCount] = useState<number>(0);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>('instant');
  const [penalty, setPenalty] = useState<PenaltyMode>(0.25);
  const [studyMode, setStudyMode] = useState<StudyMode>('normal');

  // Active quiz state
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuestion[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [pendingAnswers, setPendingAnswers] = useState<Record<string, number | null>>({});
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [reinforced, setReinforced] = useState<Record<string, boolean>>({});
  const [quizStartedAt, setQuizStartedAt] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const currentCourse =
    repository.curriculum.courses.find((c) => c.id === courseId) ??
    repository.curriculum.courses[0];

  const currentSubject =
    currentCourse.subjects.find((s) => s.id === subjectId) ?? currentCourse.subjects[0];

  const allMergedQuestions = useMemo(
    () => mergeQuestionsWithCustom(repository.questions, userState),
    [repository.questions, userState]
  );

  // Available temas dynamically combining curriculum + any custom tema strings in files
  const subjectTemas = useMemo(() => {
    const set = new Set<string>(currentSubject?.temas ?? []);
    for (const q of allMergedQuestions) {
      if (q.subjectId === currentSubject?.id && q.tema) set.add(q.tema);
    }
    return Array.from(set);
  }, [allMergedQuestions, currentSubject]);

  const selectedTemas = useMemo(
    () => temasBySubject[currentSubject?.id ?? ''] ?? subjectTemas,
    [temasBySubject, currentSubject?.id, subjectTemas]
  );

  const setSelectedTemas = (updater: string[] | ((prev: string[]) => string[])) => {
    if (!currentSubject) return;
    setTemasBySubject((prev) => {
      const current = prev[currentSubject.id] ?? subjectTemas;
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [currentSubject.id]: next };
    });
  };

  const matchingPool = useMemo(() => {
    if (!currentSubject) return [];
    return allMergedQuestions.filter((q) => {
      if (q.subjectId !== currentSubject.id) return false;
      if (!selectedTemas.includes(q.tema)) return false;
      if (sourceFilter !== 'all' && q.source !== sourceFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [allMergedQuestions, currentSubject, selectedTemas, sourceFilter, difficultyFilter]);

  const seenSet = useMemo(
    () => new Set(userState?.seenQuestionIds ?? []),
    [userState?.seenQuestionIds]
  );
  const wrongSet = useMemo(
    () => new Set(userState?.wrongQuestionIds ?? []),
    [userState?.wrongQuestionIds]
  );

  const unseenInPool = useMemo(
    () => matchingPool.filter((q) => !seenSet.has(q.id)),
    [matchingPool, seenSet]
  );

  const handleToggleTema = (tema: string) => {
    setSelectedTemas((prev) =>
      prev.includes(tema) ? prev.filter((t) => t !== tema) : [...prev, tema]
    );
  };

  const handleStartQuiz = () => {
    let selected: TestQuestion[] = [];
    if (repeatStrategy === 'unseen') {
      selected = shuffleArray(unseenInPool);
    } else if (repeatStrategy === 'smart') {
      // Unseen first, then failed, then previously seen
      const unseen = shuffleArray(matchingPool.filter((q) => !seenSet.has(q.id)));
      const wrongSeen = shuffleArray(
        matchingPool.filter((q) => seenSet.has(q.id) && wrongSet.has(q.id))
      );
      const restSeen = shuffleArray(
        matchingPool.filter((q) => seenSet.has(q.id) && !wrongSet.has(q.id))
      );
      selected = [...unseen, ...wrongSeen, ...restSeen];
    } else {
      selected = shuffleArray(matchingPool);
    }

    const limit = questionCount === 0 ? selected.length : Math.min(questionCount, selected.length);
    const prepared = selected.slice(0, limit).map((q) => prepareQuestion(q, shuffleOptions));
    setActiveQuiz(prepared);
    setCurrentIndex(0);
    setAnswers({});
    setPendingAnswers({});
    setQuizFinished(false);
    setFlagged({});
    setReinforced({});
    setQuizStartedAt(Date.now());
    setElapsedSec(0);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (quizFinished) return;
    if (feedbackMode === 'instant' && answers[questionId] !== undefined) return;

    setPendingAnswers((prev) => ({
      ...prev,
      [questionId]: prev[questionId] === optionIdx ? null : optionIdx,
    }));
  };

  const handleConfirmAnswer = (questionId: string, optionIdx: number) => {
    if (quizFinished) return;
    if (feedbackMode === 'instant' && answers[questionId] !== undefined) return;

    const question = activeQuiz?.find((q) => q.id === questionId);
    if (!question) return;

    const isWrong = optionIdx !== question.shuffledCorrectIndex;

    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));

    // Modo refuerzo: cada fallo añade 2 preguntas nuevas al test en curso.
    if (studyMode === 'reinforce' && isWrong && !reinforced[questionId]) {
      setReinforced((prev) => ({ ...prev, [questionId]: true }));
      setActiveQuiz((prev) => {
        if (!prev) return prev;
        const existing = new Set(prev.map((q) => q.id));
        const candidates = shuffleArray(matchingPool.filter((q) => !existing.has(q.id)));
        if (!candidates.length) return prev;
        const extra = candidates.slice(0, 2).map((q) => prepareQuestion(q, shuffleOptions));
        return [...prev, ...extra];
      });
    }
  };

  const handleFinishQuiz = () => {
    if (!activeQuiz || !currentSubject) return;
    let correct = 0;
    let wrong = 0;
    let blank = 0;

    const results = activeQuiz.map((q) => {
      const chosen = answers[q.id];
      if (chosen === undefined || chosen === null) {
        blank++;
        return { questionId: q.id, isCorrect: false, isBlank: true };
      }
      if (chosen === q.shuffledCorrectIndex) {
        correct++;
        return { questionId: q.id, isCorrect: true, isBlank: false };
      }
      wrong++;
      return { questionId: q.id, isCorrect: false, isBlank: false };
    });

    const rawScore = Math.max(0, correct - wrong * penalty);
    const scoreOver10 = activeQuiz.length > 0 ? (rawScore / activeQuiz.length) * 10 : 0;

    recordQuestionResults(results, {
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      subjectId: currentSubject.id,
      subjectName: currentSubject.shortName,
      total: activeQuiz.length,
      correct,
      wrong,
      blank,
      scoreOver10,
    });
    setQuizFinished(true);
  };

  const handleResetPoolHistory = () => {
    resetSeenForIds(matchingPool.map((q) => q.id));
  };

  // Cronómetro del test en curso
  useEffect(() => {
    if (!activeQuiz || quizFinished) return;
    const id = setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - quizStartedAt) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [activeQuiz, quizFinished, quizStartedAt]);

  // Atajos de teclado: 1-4/A-D responder, flechas navegar, Enter siguiente/finalizar
  useEffect(() => {
    if (!activeQuiz || quizFinished) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const question = activeQuiz[currentIndex];
      if (!question) return;

      const key = event.key.toLowerCase();
      if (/^[1-9]$/.test(key) || /^[a-d]$/.test(key)) {
        const optionIndex = /^[1-9]$/.test(key)
          ? Number(key) - 1
          : key.charCodeAt(0) - 'a'.charCodeAt(0);
        if (optionIndex < question.shuffledOptions.length) {
          event.preventDefault();
          handleSelectOption(question.id, optionIndex);
        }
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setCurrentIndex((i) => Math.min(activeQuiz.length - 1, i + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const pending = pendingAnswers[question.id];
        const committed = answers[question.id];
        if (pending !== undefined && pending !== null && pending !== committed) {
          handleConfirmAnswer(question.id, pending);
          return;
        }
        if (currentIndex < activeQuiz.length - 1) setCurrentIndex((i) => i + 1);
        else handleFinishQuiz();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuiz, quizFinished, currentIndex, answers, pendingAnswers, feedbackMode]);

  // Render Quiz Runner View
  if (activeQuiz) {
    const currentQ = activeQuiz[currentIndex];
    const chosenIdx = answers[currentQ.id];
    const pendingIdx = pendingAnswers[currentQ.id];
    const hasAnsweredCurrent = chosenIdx !== undefined && chosenIdx !== null;
    const hasPendingCurrent = pendingIdx !== undefined && pendingIdx !== null;
    const canConfirmCurrent =
      hasPendingCurrent &&
      pendingIdx !== chosenIdx &&
      !(feedbackMode === 'instant' && hasAnsweredCurrent);
    const selectedIdx = hasPendingCurrent ? pendingIdx : chosenIdx;
    const elapsedMinutes = Math.floor(elapsedSec / 60);
    const elapsedSeconds = elapsedSec % 60;
    const isFlagged = Boolean(flagged[currentQ.id]);

    if (quizFinished) {
      let correct = 0;
      let wrong = 0;
      let blank = 0;
      for (const q of activeQuiz) {
        const c = answers[q.id];
        if (c === undefined || c === null) blank++;
        else if (c === q.shuffledCorrectIndex) correct++;
        else wrong++;
      }
      const rawScore = Math.max(0, correct - wrong * penalty);
      const scoreOver10 = activeQuiz.length > 0 ? (rawScore / activeQuiz.length) * 10 : 0;

      const byTema = new Map<string, { correct: number; total: number }>();
      for (const q of activeQuiz) {
        const entry = byTema.get(q.tema) ?? { correct: 0, total: 0 };
        entry.total += 1;
        if (answers[q.id] === q.shuffledCorrectIndex) entry.correct += 1;
        byTema.set(q.tema, entry);
      }

      const minutes = Math.floor(elapsedSec / 60);
      const seconds = elapsedSec % 60;

      return (
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/50">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-100/60 blur-2xl" />
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <Trophy className="w-4 h-4" /> Resultado del Test · {currentSubject.name}
                </span>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                  {scoreOver10.toFixed(2)}
                  <span className="text-lg font-semibold text-slate-400"> / 10</span>
                </h1>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {correct} aciertos
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-100">
                    <XCircle className="w-3.5 h-3.5" /> {wrong} fallos
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {blank} en blanco
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 font-mono">
                    {minutes}m {String(seconds).padStart(2, '0')}s
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {penalty > 0 ? `Penalización aplicada: −${penalty} por fallo` : 'Sin penalización por fallo'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
                <button
                  onClick={handleStartQuiz}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-semibold cursor-pointer transition-colors shadow-sm"
                >
                  <Shuffle className="w-4 h-4" />
                  Nuevo test
                </button>
                <button
                  onClick={() => setActiveQuiz(null)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer transition-colors"
                >
                  Cambiar filtros / temas
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Resultado por tema
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Array.from(byTema.entries()).map(([tema, data]) => {
                const pct = data.total ? Math.round((data.correct / data.total) * 100) : 0;
                return (
                  <div
                    key={tema}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-800 line-clamp-2">{tema}</span>
                      <span
                        className={`font-bold shrink-0 ${
                          pct >= 70 ? 'text-emerald-700' : pct >= 40 ? 'text-amber-600' : 'text-rose-600'
                        }`}
                      >
                        {data.correct}/{data.total}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${
                          pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Revisión detallada</h2>
            {activeQuiz.map((q, idx) => {
              const chosen = answers[q.id];
              const isCorrect = chosen === q.shuffledCorrectIndex;
              const isBlank = chosen === undefined || chosen === null;
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border bg-white p-4 sm:p-5 space-y-3 ${
                    isBlank
                      ? 'border-slate-200'
                      : isCorrect
                        ? 'border-emerald-300'
                        : 'border-rose-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-500">
                      Pregunta {idx + 1} · {q.tema}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        isBlank
                          ? 'bg-slate-100 text-slate-600'
                          : isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isBlank ? 'En blanco' : isCorrect ? 'Correcta' : 'Incorrecta'}
                    </span>
                  </div>
                  <RichText content={q.question} className="text-[16px] sm:text-[17px] font-medium text-slate-900" />
                  {q.code && (
                    <pre className="rounded-xl bg-slate-900 text-slate-100 p-3.5 text-xs overflow-x-auto">
                      <code>{q.code}</code>
                    </pre>
                  )}
                  <div className="space-y-1.5">
                    {q.shuffledOptions.map((opt, oIdx) => {
                      const isRightOpt = oIdx === q.shuffledCorrectIndex;
                      const isChosenOpt = oIdx === chosen;
                      return (
                        <div
                          key={oIdx}
                          className={`px-3.5 py-2.5 rounded-xl border text-[15px] sm:text-base flex items-center justify-between gap-2 ${
                            isRightOpt
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium'
                              : isChosenOpt
                                ? 'bg-rose-50 border-rose-300 text-rose-900'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <RichText content={opt} className="[&>p]:mb-0" />
                          {isRightOpt && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {!isRightOpt && isChosenOpt && (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm">
                    <p className="text-xs font-bold uppercase text-slate-500 mb-1">Explicación</p>
                    <RichText content={q.explanation} className="text-[15px] [&>p]:mb-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
        {/* Progress Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-700 truncate">
              {currentSubject.name} · {currentQ.tema}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Pregunta {currentIndex + 1} de {activeQuiz.length}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {studyMode === 'reinforce' && (
              <span className="px-2.5 py-1.5 rounded-lg bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold">
                Refuerzo +2
              </span>
            )}
            <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
              {elapsedMinutes}m {String(elapsedSeconds).padStart(2, '0')}s
            </span>
            <button
              onClick={() => setActiveQuiz(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 px-3 py-2 rounded-lg border border-slate-200 bg-white cursor-pointer"
            >
              <span className="sm:hidden">Salir</span>
              <span className="hidden sm:inline">Salir del test</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all"
            style={{ width: `${((currentIndex + 1) / activeQuiz.length) * 100}%` }}
          />
        </div>

        {/* Question navigator */}
        <div className="flex flex-wrap gap-1.5">
          {activeQuiz.map((q, i) => {
            const answered = answers[q.id] !== undefined && answers[q.id] !== null;
            const pending =
              pendingAnswers[q.id] !== undefined && pendingAnswers[q.id] !== null && !answered;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                title={q.tema}
                className={`w-9 h-9 sm:w-8 sm:h-8 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  i === currentIndex
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : flagged[q.id]
                      ? 'bg-amber-100 border-amber-300 text-amber-800'
                      : answered
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : pending
                          ? 'bg-sky-50 border-sky-200 text-sky-700'
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        {/* Question Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold uppercase">
                {currentQ.source}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold">
                {currentQ.difficulty}
              </span>
              {currentQ.year && (
                <span className="text-slate-500">{currentQ.year}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                }
                className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                  isFlagged ? 'text-amber-600' : 'text-slate-500 hover:text-amber-600'
                }`}
              >
                <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500' : ''}`} />
                {isFlagged ? 'Marcada' : 'Marcar para revisar'}
              </button>
              <Link
                href={`/editor?tab=test&subject=${currentQ.subjectId}&editQuestion=${encodeURIComponent(currentQ.id)}`}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-700"
              >
                <Edit3 className="w-3.5 h-3.5" /> Editar pregunta
              </Link>
            </div>
          </div>

          <RichText
            content={currentQ.question}
            className="text-[17px] sm:text-lg leading-relaxed font-medium text-slate-900"
          />

          {currentQ.code && (
            <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs sm:text-sm overflow-x-auto">
              <code>{currentQ.code}</code>
            </pre>
          )}

          <div className="space-y-2.5">
            {currentQ.shuffledOptions.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const showInstant = feedbackMode === 'instant' && hasAnsweredCurrent;
              const isRight = idx === currentQ.shuffledCorrectIndex;

              let styleClass =
                'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800';
              if (showInstant) {
                if (isRight) {
                  styleClass = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium';
                } else if (isSelected) {
                  styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                } else {
                  styleClass = 'border-slate-200 bg-slate-50 text-slate-500';
                }
              } else if (isSelected) {
                styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(currentQ.id, idx)}
                  aria-pressed={isSelected}
                  className={`w-full text-left px-4 py-3.5 sm:py-4 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${styleClass}`}
                >
                  <span className="w-7 h-7 rounded-full border border-current/25 flex items-center justify-center text-xs font-bold shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <div className="flex-1 text-[15px] sm:text-base">
                    <RichText content={opt} className="[&>p]:mb-0" />
                  </div>
                </button>
              );
            })}
          </div>

          {canConfirmCurrent && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  if (pendingIdx !== null && pendingIdx !== undefined) {
                    handleConfirmAnswer(currentQ.id, pendingIdx);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-[15px] font-bold text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {hasAnsweredCurrent ? 'Actualizar respuesta' : 'Confirmar respuesta'}
              </button>
              <p className="text-center text-[11px] text-slate-400">
                Elige una opción y confirma para guardar tu respuesta.
              </p>
            </div>
          )}

          {feedbackMode === 'instant' && hasAnsweredCurrent && (
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1">
              <p className="text-xs font-bold uppercase text-emerald-800">
                {chosenIdx === currentQ.shuffledCorrectIndex
                  ? '¡Correcto!'
                  : 'Revisa este detalle:'}
              </p>
              <RichText content={currentQ.explanation} className="text-sm sm:text-[15px] [&>p]:mb-0" />
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="flex-1 sm:flex-none inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Anterior
            </button>

            {currentIndex < activeQuiz.length - 1 ? (
              <button
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                Siguiente
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinishQuiz}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                Finalizar<span className="hidden sm:inline"> y corregir</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-400 text-center">
            Atajos: <kbd className="font-mono">1-4</kbd> o <kbd className="font-mono">A-D</kbd>{' '}
            seleccionar · <kbd className="font-mono">Enter</kbd> confirmar / siguiente ·{' '}
            <kbd className="font-mono">← →</kbd> navegar
          </p>
        </div>
      </div>
    );
  }

  // Configurator View
  return (
    <div className="space-y-6 animate-rise">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl shadow-emerald-900/10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-50 ring-1 ring-white/20">
              <Sparkles className="w-3.5 h-3.5" /> Modo estudio inteligente
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Tests Personalizables · Sin repetición
            </h1>
            <p className="text-sm sm:text-[15px] leading-relaxed text-emerald-50/90">
              Elige asignatura, temas, dificultad y tipo de preguntas. La web prioriza automáticamente
              las que todavía no has visto para que aproveches cada minuto.
            </p>
          </div>
          <Link
            href="/apuntes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 text-emerald-800 text-sm font-bold shadow-sm hover:bg-white self-start transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Ver apuntes
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Subject & Topic Selection */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 space-y-6 shadow-sm shadow-slate-200/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Curso
              </label>
              <select
                value={courseId}
                onChange={(e) => {
                  const nextCourseId = e.target.value;
                  setCourseId(nextCourseId);
                  const first = repository.curriculum.courses.find((c) => c.id === nextCourseId)
                    ?.subjects[0];
                  if (first) setSubjectId(first.id);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
              >
                {repository.curriculum.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Asignatura
              </label>
              <select
                value={currentSubject?.id ?? ''}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
              >
                {(['1C', '2C', 'Anual', 'Optativa'] as const).map((semester) => {
                  const subjects = currentCourse.subjects.filter(
                    (s) => s.semester === semester
                  );
                  if (subjects.length === 0) return null;
                  const groupLabel =
                    semester === '1C'
                      ? '1º Cuatrimestre'
                      : semester === '2C'
                        ? '2º Cuatrimestre'
                        : semester === 'Anual'
                          ? 'Anual'
                          : 'Optativas';
                  return (
                    <optgroup key={semester} label={groupLabel}>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                          {s.testTrust ? ` · ${TRUST_META[s.testTrust].tag}` : ''}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Fiabilidad del banco de test de la asignatura */}
          {currentSubject?.testTrust && (
            <div
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${TRUST_META[currentSubject.testTrust].banner}`}
            >
              {(() => {
                const meta = TRUST_META[currentSubject.testTrust];
                const Icon = meta.icon;
                return <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${meta.iconColor}`} />;
              })()}
              <div className="space-y-0.5">
                <p className="font-semibold leading-tight">
                  {TRUST_META[currentSubject.testTrust].label}
                </p>
                {currentSubject.testNote && (
                  <p className="text-xs leading-snug opacity-90">{currentSubject.testNote}</p>
                )}
                {currentSubject.id === 'calculo' && (
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs font-semibold">
                    <Link href="/apuntes?subject=calculo&type=temario" className="underline underline-offset-2">
                      Ver apuntes en PDF
                    </Link>
                    <Link href="/ejercicios?subject=calculo" className="underline underline-offset-2">
                      Ejercicios resueltos
                    </Link>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Topic checkboxes */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-500 uppercase">
                ¿Sobre qué temas quieres que te pregunte?
              </label>
              <div className="flex gap-2 text-xs">
                <button
                  onClick={() => setSelectedTemas(subjectTemas)}
                  className="text-emerald-700 hover:underline font-medium cursor-pointer"
                >
                  Marcar todos
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={() => setSelectedTemas([])}
                  className="text-slate-500 hover:underline cursor-pointer"
                >
                  Limpiar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {subjectTemas.map((tema) => {
                const checked = selectedTemas.includes(tema);
                const countForTema = allMergedQuestions.filter(
                  (q) => q.subjectId === currentSubject?.id && q.tema === tema
                ).length;

                return (
                  <label
                    key={tema}
                    className={`group flex items-start gap-3 p-3.5 rounded-xl border text-sm cursor-pointer transition-all ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/70 text-slate-900 shadow-sm shadow-emerald-100'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-transparent group-hover:border-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleTema(tema)}
                      className="sr-only"
                    />
                    <div className="flex-1 leading-snug">
                      <span className="font-medium block">{tema}</span>
                      <span className="text-[11px] text-slate-500">
                        {countForTema} preguntas disponibles
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Source and Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Origen de las preguntas
              </label>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as 'all' | QuestionSource)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              >
                <option value="all">Mezclar todo (Exámenes + Teoría + Boletines)</option>
                <option value="examen">Solo preguntas de Examen</option>
                <option value="teoria">Solo Teoría</option>
                <option value="boletin">Boletines / Ejercicios</option>
                <option value="practica">Prácticas / Código</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
                Dificultad
              </label>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              >
                <option value="all">Todas las dificultades</option>
                <option value="facil">Fácil (repaso rápido)</option>
                <option value="media">Media</option>
                <option value="dificil">Difícil (nivel examen final)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right: Anti-Repeat & Launch */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 space-y-5 shadow-sm shadow-slate-200/50 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <SlidersHorizontal className="w-4 h-4" />
              </span>
              Opciones del Test
            </h2>

            {/* Pool coverage */}
            <div className="rounded-xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Preguntas con estos filtros:</span>
                <strong className="text-slate-900">{matchingPool.length}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Aún sin ver (nuevas):</span>
                <strong className="text-emerald-700">{unseenInPool.length}</strong>
              </div>
              {matchingPool.length > 0 && unseenInPool.length === 0 && (
                <button
                  onClick={handleResetPoolHistory}
                  className="mt-1 inline-flex items-center gap-1 text-emerald-700 hover:underline font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reiniciar historial de vistas
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Modo anti-repetición
              </label>
              <select
                value={repeatStrategy}
                onChange={(e) => setRepeatStrategy(e.target.value as RepeatStrategy)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              >
                <option value="smart">Inteligente (no vistas primero)</option>
                <option value="unseen">Solo preguntas nuevas sin ver</option>
                <option value="all">Todas mezcladas al azar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Modo de estudio
              </label>
              <select
                value={studyMode}
                onChange={(e) => setStudyMode(e.target.value as StudyMode)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              >
                <option value="normal">Normal</option>
                <option value="reinforce">Refuerzo (+2 preguntas por fallo)</option>
              </select>
              {studyMode === 'reinforce' && (
                <p className="mt-1.5 text-[11px] leading-snug text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  Cada pregunta que falles añade 2 preguntas nuevas al test en ese momento.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                  Nº Preguntas
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                  <option value={0}>Todas ({matchingPool.length})</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                  Penalización
                </label>
                <select
                  value={penalty}
                  onChange={(e) => setPenalty(Number(e.target.value) as PenaltyMode)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
                >
                  <option value={0}>0 (sin resta)</option>
                  <option value={0.25}>-0.25 (tipo test)</option>
                  <option value={0.33}>-0.33 (3 opciones)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Corrección
              </label>
              <select
                value={feedbackMode}
                onChange={(e) => setFeedbackMode(e.target.value as FeedbackMode)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
              >
                <option value="instant">Al instante (modo estudio)</option>
                <option value="exam">Al final (simulacro de examen)</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={shuffleOptions}
                onChange={(e) => setShuffleOptions(e.target.checked)}
                className="accent-emerald-600"
              />
              Mezclar orden de respuestas (A/B/C/D)
            </label>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-100">
            {matchingPool.length === 0 ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  No hay preguntas con esta combinación de filtros todavía. Prueba otro tema o añade preguntas en el editor.
                </span>
              </div>
            ) : (
              <button
                onClick={handleStartQuiz}
                disabled={repeatStrategy === 'unseen' && unseenInPool.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-emerald-600/25 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <Play className="w-4 h-4 fill-white" />
                Empezar Test
              </button>
            )}
            <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              ¿Faltan preguntas? Puedes añadir más packs JSON sin tocar el código.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
