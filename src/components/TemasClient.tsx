'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  AttachmentFile,
  ExerciseItem,
  StudyRepository,
  TestQuestion,
} from '@/types/study';
import { RichText } from '@/components/RichText';
import { isQuickAnswerCorrect } from '@/lib/answer-check';
import { getTopicName, getTopicShortLabel } from '@/lib/topics';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function subjectHref(subjectId?: string, tema?: string): string {
  const params = new URLSearchParams();
  if (subjectId) params.set('subject', subjectId);
  if (tema) params.set('tema', tema);
  const query = params.toString();
  return query ? `/temas?${query}` : '/temas';
}

function splitSummary(content: string): { practical: string; big: string } {
  const marker = /^##\s+Gran resumen del tema\s*$/im;
  const match = content.match(marker);
  if (!match || match.index === undefined) return { practical: content.trim(), big: '' };
  return {
    practical: content.slice(0, match.index).trim(),
    big: content.slice(match.index + match[0].length).trim(),
  };
}

function TopicExerciseCard({ exercise }: { exercise: ExerciseItem }) {
  const [hintsOpen, setHintsOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
          {getTopicShortLabel(exercise.tema) ?? 'Ejercicio'}
        </span>
        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium capitalize">
          {exercise.type}
        </span>
      </div>
      <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{exercise.title}</h3>
      <div className="mt-2 text-sm text-slate-700">
        <RichText content={exercise.statement} />
      </div>

      {exercise.hints.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setHintsOpen((value) => !value)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {hintsOpen ? 'Ocultar pistas' : `Ver pistas (${exercise.hints.length})`}
            {hintsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {hintsOpen && (
            <ul className="mt-2 space-y-1.5 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              {exercise.hints.map((hint, index) => (
                <li key={index} className="flex gap-2">
                  <span className="font-bold">{index + 1}.</span>
                  <RichText content={hint} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {exercise.quickAnswer && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Escribe tu resultado y compruébalo
          </label>
          <p className="mb-2 text-[11px] text-slate-500">
            Acepta números y expresiones simples: <code>^</code>, <code>/</code>,{' '}
            <code>sqrt()</code>, <code>sen</code>, <code>cos</code>, <code>ln</code>.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setFeedback(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  setFeedback(isQuickAnswerCorrect(input, exercise.quickAnswer!) ? 'ok' : 'bad');
                }
              }}
              placeholder="Tu respuesta..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <button
              onClick={() => setFeedback(isQuickAnswerCorrect(input, exercise.quickAnswer!) ? 'ok' : 'bad')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Comprobar
            </button>
          </div>
          {feedback && (
            <p
              className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${
                feedback === 'ok' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {feedback === 'ok' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Correcto. ¡Bien hecho!
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5" /> Todavía no es correcto. Revisa las pistas o la solución.
                </>
              )}
            </p>
          )}
        </div>
      )}

      <button
        onClick={() => setSolutionOpen((value) => !value)}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
      >
        <ListChecks className="w-3.5 h-3.5" />
        {solutionOpen ? 'Ocultar solución paso a paso' : 'Ver solución paso a paso'}
        {solutionOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      {solutionOpen && (
        <div className="mt-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-slate-800">
          <RichText content={exercise.solution} />
        </div>
      )}
    </article>
  );
}

function AttachmentRow({ file }: { file: AttachmentFile }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
          <FileText className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{file.title}</p>
          <p className="text-xs text-slate-500">
            {file.extension} · {formatBytes(file.sizeBytes)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <a
          href={file.publicUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Ver
        </a>
        <a
          href={file.publicUrl}
          download
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Download className="h-3.5 w-3.5" />
          Descargar
        </a>
      </div>
    </div>
  );
}

function AutoSummary({ questions }: { questions: TestQuestion[] }) {
  const ideas = questions.slice(0, 8);
  if (ideas.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Todavía no hay un resumen ni preguntas de test para este tema.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        Estas son las ideas que más se repiten en el banco de preguntas de este tema. Úsalas como
        repaso rápido antes del examen.
      </p>
      <div className="grid grid-cols-1 gap-3">
        {ideas.map((question) => (
          <div key={question.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-sm font-semibold text-slate-900">
              <RichText content={question.question} />
            </div>
            <div className="mt-1 text-sm text-emerald-800">
              <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
              <RichText content={question.options[question.correctIndex]} />
            </div>
            <div className="mt-1 text-xs text-slate-600">
              <RichText content={question.explanation} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TemasClient({ repository }: { repository: StudyRepository }) {
  const searchParams = useSearchParams();
  const subjectId = searchParams.get('subject');
  const requestedTema = searchParams.get('tema');

  const subjects = useMemo(
    () =>
      repository.curriculum.courses.flatMap((course) =>
        course.subjects.map((subject) => ({ course, subject }))
      ),
    [repository.curriculum.courses]
  );

  const activeSubject = subjectId
    ? subjects.find((item) => item.subject.id === subjectId)?.subject
    : undefined;

  const activeTema = useMemo(() => {
    if (!activeSubject || !requestedTema) return undefined;
    return (
      activeSubject.temas.find((tema) => tema === requestedTema) ??
      activeSubject.temas.find(
        (tema) => getTopicShortLabel(tema) === getTopicShortLabel(requestedTema)
      )
    );
  }, [activeSubject, requestedTema]);

  const subjectAttachments = useMemo(
    () => (activeSubject ? repository.attachments.filter((a) => a.subjectId === activeSubject.id) : []),
    [repository.attachments, activeSubject]
  );
  const subjectNotes = useMemo(
    () => (activeSubject ? repository.notes.filter((n) => n.subjectId === activeSubject.id) : []),
    [repository.notes, activeSubject]
  );
  const subjectExercises = useMemo(
    () => (activeSubject ? repository.exercises.filter((e) => e.subjectId === activeSubject.id) : []),
    [repository.exercises, activeSubject]
  );
  const subjectQuestions = useMemo(
    () => (activeSubject ? repository.questions.filter((q) => q.subjectId === activeSubject.id) : []),
    [repository.questions, activeSubject]
  );

  const topics = useMemo(() => {
    if (!activeSubject) return [];
    return activeSubject.temas.map((tema) => ({
      tema,
      attachments: subjectAttachments.filter((a) => a.tema === tema),
      notes: subjectNotes.filter((n) => n.tema === tema),
      exercises: subjectExercises.filter((e) => e.tema === tema),
      questions: subjectQuestions.filter((q) => q.tema === tema),
    }));
  }, [activeSubject, subjectAttachments, subjectNotes, subjectExercises, subjectQuestions]);

  const generalAttachments = subjectAttachments.filter((a) => !a.tema);

  // 1. Sin asignatura: selector de asignaturas.
  if (!activeSubject) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl shadow-emerald-900/10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-50 ring-1 ring-white/20">
            <FolderOpen className="h-3.5 w-3.5" /> Estudio por temas
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Elige una asignatura y estudia tema a tema
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-50/90">
            Dentro de cada tema tienes los PDFs, los apuntes, el resumen práctico, los ejercicios
            paso a paso y los tests.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map(({ course, subject }) => {
            const attachments = repository.attachments.filter((a) => a.subjectId === subject.id);
            const exercises = repository.exercises.filter((e) => e.subjectId === subject.id);
            const questions = repository.questions.filter((q) => q.subjectId === subject.id);
            return (
              <Link
                key={`${course.id}-${subject.id}`}
                href={subjectHref(subject.id)}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {course.name}
                  </span>
                </div>
                <h2 className="mt-3 font-bold text-slate-900 group-hover:text-emerald-800">
                  {subject.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {subject.temas.length} temas · {attachments.length} PDFs · {exercises.length}{' '}
                  ejercicios · {questions.length} preguntas
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Asignatura sin tema: carpetas de temas.
  if (!activeTema) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/temas"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Todas las asignaturas
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {activeSubject.shortName}
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {activeSubject.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">{activeSubject.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topics.map((topic) => (
            <Link
              key={topic.tema}
              href={subjectHref(activeSubject.id, topic.tema)}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white">
                  {getTopicShortLabel(topic.tema)}
                </span>
              </div>
              <h2 className="mt-3 font-bold text-slate-900 group-hover:text-emerald-800">
                {getTopicName(topic.tema)}
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                <span className="rounded-md bg-slate-100 px-2 py-0.5">{topic.attachments.length} PDFs</span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5">{topic.notes.length} apuntes</span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5">{topic.exercises.length} ejercicios</span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5">{topic.questions.length} tests</span>
              </div>
            </Link>
          ))}
        </div>

        {generalAttachments.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Material general</h2>
            <p className="text-xs text-slate-500 mb-3">
              Documentos que no pertenecen a un tema concreto.
            </p>
            <div className="space-y-2">
              {generalAttachments.map((file) => (
                <AttachmentRow key={file.id} file={file} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // 3. Tema concreto: todos los materiales del tema.
  const topic = topics.find((item) => item.tema === activeTema);
  const attachments = topic?.attachments ?? [];
  const notes = topic?.notes ?? [];
  const exercises = topic?.exercises ?? [];
  const questions = topic?.questions ?? [];
  const summaryNotes = notes.filter((note) => note.type === 'resumen');
  const contentNotes = notes.filter((note) => note.type !== 'resumen');

  const summaries = summaryNotes.map((note) => splitSummary(note.content));
  const practicalSummary = summaries.map((item) => item.practical).filter(Boolean).join('\n\n');
  const bigSummary = summaries.map((item) => item.big).filter(Boolean).join('\n\n');
  const autoBigSummary = questions
    .slice(0, 10)
    .map((question) => `- **${question.options[question.correctIndex]}**: ${question.explanation}`)
    .join('\n');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={subjectHref(activeSubject.id)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {activeSubject.shortName}
        </Link>
        <Link
          href="/temas"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <FolderOpen className="h-3.5 w-3.5" /> Todos los temas
        </Link>
      </div>

      <div className="rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl shadow-emerald-900/10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-50 ring-1 ring-white/20">
          <Sparkles className="h-3.5 w-3.5" /> {getTopicShortLabel(activeTema)}
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
          {getTopicName(activeTema)}
        </h1>
        <p className="mt-2 text-sm text-emerald-50/90">
          {attachments.length} PDFs · {contentNotes.length} apuntes · {exercises.length} ejercicios ·{' '}
          {questions.length} preguntas de test
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-rose-600" />
          <h2 className="text-lg font-bold text-slate-900">PDFs y materiales originales</h2>
        </div>
        {attachments.length > 0 ? (
          <div className="space-y-2">
            {attachments.map((file) => (
              <AttachmentRow key={file.id} file={file} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No hay PDFs para este tema.</p>
        )}
      </section>

      {contentNotes.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">Apuntes y contenido</h2>
          </div>
          <div className="space-y-2">
            {contentNotes.map((note) => (
              <details
                key={note.id}
                className="group rounded-xl border border-slate-200 bg-white p-4"
              >
                <summary className="cursor-pointer list-none font-semibold text-slate-900">
                  {note.title}
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    Abrir apunte
                  </span>
                </summary>
                <div className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-700">
                  <RichText content={note.content} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-600" />
          <h2 className="text-lg font-bold text-slate-900">Resumen práctico del tema</h2>
        </div>
        {practicalSummary ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-sm text-slate-800">
            <RichText content={practicalSummary} />
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <AutoSummary questions={questions} />
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Ejercicios paso a paso</h2>
          </div>
          {exercises.length > 0 && (
            <Link
              href={`/ejercicios?subject=${encodeURIComponent(activeSubject.id)}&tema=${encodeURIComponent(activeTema)}`}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Abrir en la página de ejercicios →
            </Link>
          )}
        </div>
        {exercises.length > 0 ? (
          <div className="space-y-3">
            {exercises.map((exercise) => (
              <TopicExerciseCard key={exercise.id} exercise={exercise} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Todavía no hay ejercicios interactivos de este tema. Puedes practicar con los PDFs de
            prácticas.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Play className="h-4 w-4 text-violet-600" />
          <h2 className="text-lg font-bold text-slate-900">Tests del tema</h2>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-600">
            {questions.length > 0
              ? `Hay ${questions.length} preguntas tipo test disponibles para este tema.`
              : 'Aún no hay preguntas de test para este tema.'}
          </p>
          {questions.length > 0 && (
            <Link
              href={`/tests?subject=${encodeURIComponent(activeSubject.id)}&tema=${encodeURIComponent(activeTema)}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Play className="h-4 w-4" /> Hacer test del tema
            </Link>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-slate-700" />
          <h2 className="text-lg font-bold text-slate-900">Gran resumen del tema</h2>
        </div>
        <div className="rounded-2xl border border-slate-300 bg-slate-900 p-5 text-sm text-slate-100">
          {bigSummary ? (
            <RichText content={bigSummary} />
          ) : autoBigSummary ? (
            <div className="space-y-2">
              <p className="text-slate-300">
                Si dominas estas ideas, tienes cubierto lo esencial del tema:
              </p>
              <RichText content={autoBigSummary} />
            </div>
          ) : (
            <p className="text-slate-300">
              Añade apuntes o preguntas de test para generar el gran resumen del tema.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
