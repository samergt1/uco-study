'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  FileText,
  GraduationCap,
  MapPin,
  PenTool,
  PlusCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import type { StudyRepository } from '@/types/study';
import {
  mergeExercisesWithCustom,
  mergeQuestionsWithCustom,
  useStudyUserState,
} from '@/lib/study-storage';

interface DashboardClientProps {
  repository: StudyRepository;
}

export function DashboardClient({ repository }: DashboardClientProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('1-primero');
  const userState = useStudyUserState();

  const allQuestions = useMemo(
    () => mergeQuestionsWithCustom(repository.questions, userState),
    [repository.questions, userState]
  );

  const allExercises = useMemo(
    () => mergeExercisesWithCustom(repository.exercises, userState),
    [repository.exercises, userState]
  );

  const selectedCourse =
    repository.curriculum.courses.find((c) => c.id === selectedCourseId) ??
    repository.curriculum.courses[0];

  const totalNotesAndFiles = repository.notes.length + repository.attachments.length;
  const masteredCount = userState?.masteredQuestionIds.length ?? 0;
  const wrongCount = userState?.wrongQuestionIds.length ?? 0;
  const solvedExercisesCount = userState
    ? Object.values(userState.exerciseStatus).filter((s) => s === 'resuelto').length
    : 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-md">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-medium">
              <MapPin className="w-3.5 h-3.5" />
              <span>
                {repository.curriculum.center} · {repository.curriculum.campus} · {repository.curriculum.university}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Tu centro de estudio para {repository.curriculum.degree}
            </h1>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              Apuntes organizados por asignatura y tipo, exámenes de otros años, tests configurables
              sin repetición y ejercicios paso a paso. Todo basado en archivos para desplegar en
              Vercel sin complicaciones.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/tests"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                <CheckSquare className="w-4 h-4" />
                Hacer un Test ahora
              </Link>
              <Link
                href="/ejercicios"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-medium text-sm transition-colors"
              >
                <PenTool className="w-4 h-4" />
                Practicar Ejercicios
              </Link>
              <Link
                href="/apuntes"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-medium text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Ver Apuntes y Exámenes
              </Link>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 p-3.5">
              <div className="text-xs text-emerald-200 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Apuntes y PDFs
              </div>
              <div className="text-2xl font-bold mt-1">{totalNotesAndFiles}</div>
              <div className="text-[11px] text-slate-300">organizados por tipo</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 p-3.5">
              <div className="text-xs text-emerald-200 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" /> Preguntas Test
              </div>
              <div className="text-2xl font-bold mt-1">{allQuestions.length}</div>
              <div className="text-[11px] text-slate-300">{masteredCount} dominadas</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 p-3.5">
              <div className="text-xs text-emerald-200 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" /> Ejercicios
              </div>
              <div className="text-2xl font-bold mt-1">{allExercises.length}</div>
              <div className="text-[11px] text-slate-300">{solvedExercisesCount} resueltos</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 p-3.5">
              <div className="text-xs text-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Para repasar
              </div>
              <div className="text-2xl font-bold mt-1">{wrongCount}</div>
              <div className="text-[11px] text-slate-300">preguntas falladas</div>
            </div>
          </div>
        </div>
      </section>

      {/* Course selector and Subjects */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-600" />
              Asignaturas del Grado (EPSC Rabanales)
            </h2>
            <p className="text-sm text-slate-600">
              Selecciona tu curso para ir directo a sus apuntes, exámenes, tests o ejercicios.
            </p>
          </div>
          <Link
            href="/editor"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-2 rounded-xl transition-colors self-start"
          >
            <PlusCircle className="w-4 h-4" />
            Añadir o editar contenido
          </Link>
        </div>

        {/* Course Tabs */}
        <div className="flex flex-wrap gap-2">
          {repository.curriculum.courses.map((course) => {
            const active = course.id === selectedCourse.id;
            return (
              <button
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {course.name}
                <span
                  className={`ml-2 text-xs font-normal ${
                    active ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  ({course.subjects.length} asig.)
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {selectedCourse.name} · {selectedCourse.subtitle}
        </p>

        {/* Subject Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedCourse.subjects.map((subject) => {
            const notesCount =
              repository.notes.filter((n) => n.subjectId === subject.id).length +
              repository.attachments.filter((a) => a.subjectId === subject.id).length;
            const qCount = allQuestions.filter((q) => q.subjectId === subject.id).length;
            const eCount = allExercises.filter((e) => e.subjectId === subject.id).length;

            return (
              <div
                key={subject.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-base leading-snug">
                      {subject.name}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {subject.semester}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {subject.category} · {subject.credits} ECTS
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{subject.description}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs text-slate-500 border-t border-slate-100 pt-3">
                    <span>
                      <strong className="text-slate-800">{notesCount}</strong> apuntes
                    </span>
                    <span>·</span>
                    <span>
                      <strong className="text-slate-800">{qCount}</strong> test
                    </span>
                    <span>·</span>
                    <span>
                      <strong className="text-slate-800">{eCount}</strong> ejercicios
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      href={`/apuntes?course=${selectedCourse.id}&subject=${subject.id}`}
                      className="text-center text-xs font-medium py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                    >
                      Apuntes
                    </Link>
                    <Link
                      href={`/tests?course=${selectedCourse.id}&subject=${subject.id}`}
                      className="text-center text-xs font-medium py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors"
                    >
                      Test
                    </Link>
                    <Link
                      href={`/ejercicios?course=${selectedCourse.id}&subject=${subject.id}`}
                      className="text-center text-xs font-medium py-2 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition-colors"
                    >
                      Ejercicios
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Test Attempts */}
      {userState && userState.recentAttempts.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Últimos tests realizados en este dispositivo
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {userState.recentAttempts.slice(0, 4).map((attempt) => (
              <div
                key={attempt.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">
                    {attempt.subjectName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {attempt.correct}/{attempt.total} aciertos · {attempt.wrong} fallos
                  </p>
                </div>
                <span
                  className={`text-sm font-bold px-2.5 py-1 rounded-lg ${
                    attempt.scoreOver10 >= 5
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {attempt.scoreOver10.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
