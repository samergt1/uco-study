'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Edit3,
  Eye,
  EyeOff,
  Lightbulb,
  PenTool,
  Shuffle,
} from 'lucide-react';
import type { Difficulty, ExerciseItem, ExerciseType, StudyRepository } from '@/types/study';
import {
  mergeExercisesWithCustom,
  setExerciseProgress,
  useStudyUserState,
  type ExerciseProgressStatus,
} from '@/lib/study-storage';
import { RichText } from '@/components/RichText';
import { findCanonicalTopic } from '@/lib/topics';
import { isQuickAnswerCorrect } from '@/lib/answer-check';

const TYPE_LABELS: Record<ExerciseType, string> = {
  examen: 'De Examen',
  boletin: 'Boletín / Relación',
  codigo: 'Código / Traza',
  desarrollo: 'Desarrollo / Cálculo',
};

const STATUS_BADGE: Record<ExerciseProgressStatus, { label: string; cls: string }> = {
  pendiente: { label: 'Pendiente', cls: 'bg-slate-100 text-slate-600' },
  intentado: { label: 'Intentado', cls: 'bg-amber-100 text-amber-800' },
  resuelto: { label: 'Resuelto', cls: 'bg-emerald-100 text-emerald-800' },
};

export function EjerciciosClient({ repository }: { repository: StudyRepository }) {
  const searchParams = useSearchParams();
  const userState = useStudyUserState();

  const initialSubject = searchParams.get('subject') ?? 'all';
  const initialCourse = (() => {
    const qCourse = searchParams.get('course');
    if (qCourse) return qCourse;
    if (initialSubject !== 'all') {
      const owner = repository.curriculum.courses.find((c) =>
        c.subjects.some((s) => s.id === initialSubject)
      );
      if (owner) return owner.id;
    }
    return '1-primero';
  })();

  const [courseId, setCourseId] = useState<string>(initialCourse);
  const [subjectId, setSubjectId] = useState<string>(initialSubject);
  const [temaFilter, setTemaFilter] = useState<string>(() => {
    const requested = searchParams.get('tema');
    if (!requested) return 'all';
    const temas =
      initialSubject === 'all'
        ? repository.curriculum.courses.flatMap((c) => c.subjects).flatMap((s) => s.temas)
        : repository.curriculum.courses
            .flatMap((c) => c.subjects)
            .find((s) => s.id === initialSubject)?.temas ?? [];
    return findCanonicalTopic(temas, requested) ?? 'all';
  });
  const [typeFilter, setTypeFilter] = useState<'all' | ExerciseType>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ExerciseProgressStatus>('all');

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [quickInputs, setQuickInputs] = useState<Record<string, string>>({});
  const [quickFeedback, setQuickFeedback] = useState<Record<string, 'ok' | 'bad' | null>>({});

  const currentCourse =
    repository.curriculum.courses.find((c) => c.id === courseId) ??
    repository.curriculum.courses[0];

  const allExercises = useMemo(
    () => mergeExercisesWithCustom(repository.exercises, userState),
    [repository.exercises, userState]
  );

  const subjectLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of repository.curriculum.courses) {
      for (const s of c.subjects) map.set(s.id, s.name);
    }
    return map;
  }, [repository.curriculum.courses]);

  const availableTemas = useMemo(() => {
    const set = new Set<string>();
    for (const ex of allExercises) {
      if (courseId !== 'all' && ex.courseId !== courseId) continue;
      if (subjectId !== 'all' && ex.subjectId !== subjectId) continue;
      set.add(ex.tema);
    }
    return Array.from(set);
  }, [allExercises, courseId, subjectId]);

  const filteredExercises = useMemo(() => {
    return allExercises.filter((ex) => {
      if (courseId !== 'all' && ex.courseId !== courseId) return false;
      if (subjectId !== 'all' && ex.subjectId !== subjectId) return false;
      if (temaFilter !== 'all' && ex.tema !== temaFilter) return false;
      if (typeFilter !== 'all' && ex.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      const status: ExerciseProgressStatus = userState?.exerciseStatus[ex.id] ?? 'pendiente';
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      return true;
    });
  }, [
    allExercises,
    courseId,
    subjectId,
    temaFilter,
    typeFilter,
    difficultyFilter,
    statusFilter,
    userState?.exerciseStatus,
  ]);

  const handlePickRandomUnseen = () => {
    const candidates = filteredExercises.filter(
      (ex) => (userState?.exerciseStatus[ex.id] ?? 'pendiente') !== 'resuelto'
    );
    const pool = candidates.length > 0 ? candidates : filteredExercises;
    if (pool.length === 0) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setExpandedId(chosen.id);
    const el = document.getElementById(`exercise-${chosen.id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleStatusChange = (id: string, status: ExerciseProgressStatus) => {
    setExerciseProgress(id, status);
  };

  const handleCheckQuickAnswer = (ex: ExerciseItem) => {
    if (!ex.quickAnswer) return;
    const ok = isQuickAnswerCorrect(quickInputs[ex.id] ?? '', ex.quickAnswer);
    setQuickFeedback((prev) => ({ ...prev, [ex.id]: ok ? 'ok' : 'bad' }));
    if (ok) {
      handleStatusChange(ex.id, 'resuelto');
    } else {
      handleStatusChange(ex.id, 'intentado');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Ejercicios Prácticos y de Examen
          </h1>
          <p className="text-sm text-slate-600">
            Problemas basados en boletines de clase, trazas de código y exámenes de años anteriores. Usa pistas antes de mirar la solución.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handlePickRandomUnseen}
            disabled={filteredExercises.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-sm font-medium cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            Dame uno aleatorio sin resolver
          </button>
          <Link
            href={`/editor?tab=ejercicio&subject=${subjectId !== 'all' ? subjectId : ''}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
          >
            <Edit3 className="w-4 h-4" />
            Añadir ejercicio
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-xs">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Curso
          </label>
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value);
              setSubjectId('all');
              setTemaFilter('all');
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="all">Todos</option>
            {repository.curriculum.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Asignatura
          </label>
          <select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setTemaFilter('all');
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="all">Todas</option>
            {(courseId === 'all'
              ? repository.curriculum.courses.flatMap((c) => c.subjects)
              : currentCourse.subjects
            ).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Tema
          </label>
          <select
            value={temaFilter}
            onChange={(e) => setTemaFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="all">Todos los temas</option>
            {availableTemas.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Tipo
          </label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | ExerciseType)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="all">Todos</option>
            <option value="examen">De Examen</option>
            <option value="boletin">Boletín / Relación</option>
            <option value="codigo">Código / Traza</option>
            <option value="desarrollo">Desarrollo / Cálculo</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Dificultad
          </label>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="all">Todas</option>
            <option value="facil">Fácil</option>
            <option value="media">Media</option>
            <option value="dificil">Difícil</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Estado
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ExerciseProgressStatus)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="all">Todos</option>
            <option value="pendiente">Pendientes</option>
            <option value="intentado">Intentados</option>
            <option value="resuelto">Resueltos</option>
          </select>
        </div>
      </div>

      {/* Exercise List */}
      <div className="text-xs text-slate-500 font-medium">
        Mostrando {filteredExercises.length} ejercicio(s)
      </div>

      {filteredExercises.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <PenTool className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-800">No hay ejercicios con estos filtros</p>
          <p className="text-sm text-slate-500">
            Prueba a cambiar los filtros o añade más ejercicios en un nuevo archivo JSON.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredExercises.map((ex) => {
            const isExpanded = expandedId === ex.id || filteredExercises.length <= 3;
            const status: ExerciseProgressStatus = userState?.exerciseStatus[ex.id] ?? 'pendiente';
            const hintsShown = revealedHints[ex.id] ?? 0;
            const solutionShown = Boolean(revealedSolutions[ex.id]);
            const quickResult = quickFeedback[ex.id];

            return (
              <article
                id={`exercise-${ex.id}`}
                key={ex.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs"
              >
                {/* Header */}
                <div
                  onClick={() => setExpandedId(isExpanded && expandedId === ex.id ? null : ex.id)}
                  className="px-5 py-4 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-100/70 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-bold text-emerald-700">
                        {subjectLookup.get(ex.subjectId) ?? ex.subjectId}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600">{ex.tema}</span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700">
                        {TYPE_LABELS[ex.type]}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700 font-semibold">
                        {ex.difficulty}
                      </span>
                      {ex.year && <span className="text-slate-500">{ex.year}</span>}
                    </div>
                    <h2 className="font-bold text-slate-900 text-base">{ex.title}</h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${STATUS_BADGE[status].cls}`}
                    >
                      {STATUS_BADGE[status].label}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-5 sm:p-6 space-y-5">
                    <RichText content={ex.statement} />

                    {ex.code && (
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                          <Code2 className="w-3.5 h-3.5" /> Código de referencia
                        </span>
                        <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs sm:text-sm overflow-x-auto">
                          <code>{ex.code}</code>
                        </pre>
                      </div>
                    )}

                    {/* Quick Answer Check */}
                    {ex.quickAnswer && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                        <label className="block text-xs font-semibold text-slate-600">
                          Escribe tu resultado y compruébalo:
                        </label>
                        <p className="text-[11px] text-slate-500">
                          Acepta números y expresiones simples: <code>^</code>, <code>/</code>,{' '}
                          <code>sqrt()</code>, <code>sen</code>, <code>cos</code>, <code>ln</code>.
                          Para varias respuestas válidas, sepáralas con <code>|</code>.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            value={quickInputs[ex.id] ?? ''}
                            onChange={(e) =>
                              setQuickInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))
                            }
                            placeholder="Escribe tu resultado..."
                            className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <button
                            onClick={() => handleCheckQuickAnswer(ex)}
                            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                          >
                            Comprobar
                          </button>
                        </div>
                        {quickResult === 'ok' && (
                          <p className="text-xs font-semibold text-emerald-700">
                            ¡Exacto! Resultado correcto.
                          </p>
                        )}
                        {quickResult === 'bad' && (
                          <p className="text-xs font-semibold text-rose-700">
                            No coincide exactamente — revisa los pasos o usa una pista.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Progressive Hints */}
                    {ex.hints.length > 0 && (
                      <div className="space-y-2">
                        {ex.hints.slice(0, hintsShown).map((hint, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-950"
                          >
                            <span className="font-bold text-xs uppercase text-amber-800 block mb-0.5">
                              Pista {idx + 1}
                            </span>
                            <RichText content={hint} className="[&>p]:mb-0 text-sm" />
                          </div>
                        ))}

                        {hintsShown < ex.hints.length && (
                          <button
                            onClick={() =>
                              setRevealedHints((prev) => ({ ...prev, [ex.id]: hintsShown + 1 }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            Mostrar pista {hintsShown + 1} de {ex.hints.length}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Solution Toggle & Status Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <button
                        onClick={() =>
                          setRevealedSolutions((prev) => ({
                            ...prev,
                            [ex.id]: !solutionShown,
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        {solutionShown ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Ocultar solución
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Ver solución paso a paso
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStatusChange(ex.id, 'intentado')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            status === 'intentado'
                              ? 'bg-amber-100 border-amber-300 text-amber-900'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" /> Intentado
                        </button>
                        <button
                          onClick={() => handleStatusChange(ex.id, 'resuelto')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            status === 'resuelto'
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Resuelto
                        </button>
                      </div>
                    </div>

                    {solutionShown && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                          Solución paso a paso
                        </p>
                        <RichText content={ex.solution} />
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
