'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Difficulty, QuestionSource, StudyRepository, TestQuestion } from '@/types/study';
import {
  mergeQuestionsWithCustom,
  recordQuestionResults,
  resetSeenForIds,
  useStudyUserState,
} from '@/lib/study-storage';
import { RichText } from '@/components/RichText';

type RepeatStrategy = 'smart' | 'unseen' | 'wrong' | 'all';
type FeedbackMode = 'instant' | 'exam';
type PenaltyMode = 0 | 0.25 | 0.33;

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
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>('instant');
  const [penalty, setPenalty] = useState<PenaltyMode>(0.25);

  // Active quiz state
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuestion[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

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
  const wrongInPool = useMemo(
    () => matchingPool.filter((q) => wrongSet.has(q.id)),
    [matchingPool, wrongSet]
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
    } else if (repeatStrategy === 'wrong') {
      selected = shuffleArray(wrongInPool);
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
    setQuizFinished(false);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (quizFinished) return;
    if (feedbackMode === 'instant' && answers[questionId] !== undefined) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: prev[questionId] === optionIdx ? null : optionIdx,
    }));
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

  // Render Quiz Runner View
  if (activeQuiz) {
    const currentQ = activeQuiz[currentIndex];
    const chosenIdx = answers[currentQ.id];
    const hasAnsweredCurrent = chosenIdx !== undefined && chosenIdx !== null;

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

      return (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <Trophy className="w-4 h-4" /> Resultado del Test · {currentSubject.name}
                </span>
                <h1 className="text-3xl font-bold text-slate-900">
                  Nota: {scoreOver10.toFixed(2)} / 10
                </h1>
                <p className="text-sm text-slate-600">
                  {correct} aciertos · {wrong} fallos · {blank} en blanco
                  {penalty > 0 ? ` (penalización -${penalty} por fallo)` : ' (sin penalización)'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleStartQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  Nuevo test (sin repetir)
                </button>
                <button
                  onClick={() => setActiveQuiz(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
                >
                  Cambiar filtros / temas
                </button>
              </div>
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
                  className={`rounded-2xl border bg-white p-5 space-y-3 ${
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
                  <RichText content={q.question} className="font-medium text-slate-900" />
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
                          className={`px-3.5 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-2 ${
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
                    <RichText content={q.explanation} className="text-sm [&>p]:mb-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Progress Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {currentSubject.name} · {currentQ.tema}
            </p>
            <h1 className="text-lg font-bold text-slate-900">
              Pregunta {currentIndex + 1} de {activeQuiz.length}
            </h1>
          </div>
          <button
            onClick={() => setActiveQuiz(null)}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white cursor-pointer"
          >
            Salir del test
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all"
            style={{ width: `${((currentIndex + 1) / activeQuiz.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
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
            <Link
              href={`/editor?tab=test&subject=${currentQ.subjectId}&editQuestion=${encodeURIComponent(currentQ.id)}`}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-700"
            >
              <Edit3 className="w-3.5 h-3.5" /> Editar pregunta
            </Link>
          </div>

          <RichText content={currentQ.question} className="text-base font-medium text-slate-900" />

          {currentQ.code && (
            <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs sm:text-sm overflow-x-auto">
              <code>{currentQ.code}</code>
            </pre>
          )}

          <div className="space-y-2.5">
            {currentQ.shuffledOptions.map((opt, idx) => {
              const isSelected = chosenIdx === idx;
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
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${styleClass}`}
                >
                  <span className="w-6 h-6 rounded-full border border-current/25 flex items-center justify-center text-xs font-bold shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <div className="flex-1 text-sm">
                    <RichText content={opt} className="[&>p]:mb-0" />
                  </div>
                </button>
              );
            })}
          </div>

          {feedbackMode === 'instant' && hasAnsweredCurrent && (
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1">
              <p className="text-xs font-bold uppercase text-emerald-800">
                {chosenIdx === currentQ.shuffledCorrectIndex
                  ? '¡Correcto!'
                  : 'Revisa este detalle:'}
              </p>
              <RichText content={currentQ.explanation} className="text-sm [&>p]:mb-0" />
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>

            {currentIndex < activeQuiz.length - 1 ? (
              <button
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                Siguiente
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinishQuiz}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                Finalizar y corregir
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Configurator View
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Tests Personalizables (Sin Repetición)
          </h1>
          <p className="text-sm text-slate-600">
            Elige exactamente qué temas, dificultad y tipo de preguntas quieres practicar. La web prioriza las que aún no has visto.
          </p>
        </div>
        <Link
          href={`/editor?tab=test&subject=${currentSubject?.id ?? ''}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium self-start"
        >
          <Edit3 className="w-4 h-4" />
          Editar o añadir preguntas
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Subject & Topic Selection */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-xs">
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
                {currentCourse.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleTema(tema)}
                      className="mt-0.5 accent-emerald-600"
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
              Opciones del Test
            </h2>

            {/* Pool coverage */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Preguntas con estos filtros:</span>
                <strong className="text-slate-900">{matchingPool.length}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Aún sin ver (nuevas):</span>
                <strong className="text-emerald-700">{unseenInPool.length}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Falladas para repasar:</span>
                <strong className="text-rose-700">{wrongInPool.length}</strong>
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
                <option value="wrong">Solo preguntas falladas</option>
                <option value="all">Todas mezcladas al azar</option>
              </select>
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
                disabled={
                  (repeatStrategy === 'unseen' && unseenInPool.length === 0) ||
                  (repeatStrategy === 'wrong' && wrongInPool.length === 0)
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm shadow-xs cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4" />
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
