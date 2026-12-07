'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckSquare,
  Download,
  EyeOff,
  FileText,
  FolderPlus,
  PenTool,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  Difficulty,
  ExerciseItem,
  ExerciseType,
  MaterialType,
  QuestionSource,
  StudyRepository,
  TestQuestion,
} from '@/types/study';
import {
  mergeQuestionsWithCustom,
  readStudyState,
  toggleDisableQuestion,
  upsertCustomExercise,
  upsertCustomQuestion,
  useStudyUserState,
} from '@/lib/study-storage';
import { RichText } from '@/components/RichText';

type EditorTab = 'test' | 'ejercicio' | 'apunte' | 'guia';

function downloadTextFile(fileName: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function EditorClient({ repository }: { repository: StudyRepository }) {
  const searchParams = useSearchParams();
  const userState = useStudyUserState();

  const initialEditQuestion = useMemo(() => {
    const qEditId = searchParams.get('editQuestion');
    if (!qEditId) return null;
    const state = readStudyState();
    return mergeQuestionsWithCustom(repository.questions, state).find((q) => q.id === qEditId) ?? null;
  }, [searchParams, repository.questions]);

  const initialTab = (() => {
    const qTab = searchParams.get('tab') as EditorTab | null;
    return qTab && ['test', 'ejercicio', 'apunte', 'guia'].includes(qTab) ? qTab : 'test';
  })();

  const initialSubject = initialEditQuestion?.subjectId ?? searchParams.get('subject') ?? 'calculo';
  const initialCourse = (() => {
    if (initialEditQuestion) return initialEditQuestion.courseId;
    const owner = repository.curriculum.courses.find((c) =>
      c.subjects.some((s) => s.id === initialSubject)
    );
    return owner ? owner.id : '1-primero';
  })();

  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [courseId, setCourseId] = useState<string>(initialCourse);
  const [subjectId, setSubjectId] = useState<string>(initialSubject);

  // Test question form
  const [editingQId, setEditingQId] = useState<string>(initialEditQuestion?.id ?? '');
  const [qTemaRaw, setQTema] = useState<string>(initialEditQuestion?.tema ?? '');
  const [qSource, setQSource] = useState<QuestionSource>(initialEditQuestion?.source ?? 'examen');
  const [qDifficulty, setQDifficulty] = useState<Difficulty>(initialEditQuestion?.difficulty ?? 'media');
  const [qYear, setQYear] = useState<string>(initialEditQuestion?.year ?? '2024-2025');
  const [qText, setQText] = useState<string>(initialEditQuestion?.question ?? '');
  const [qCode, setQCode] = useState<string>(initialEditQuestion?.code ?? '');
  const [qOptions, setQOptions] = useState<string[]>(initialEditQuestion?.options ?? ['', '', '', '']);
  const [qCorrectIdx, setQCorrectIdx] = useState<number>(initialEditQuestion?.correctIndex ?? 0);
  const [qExplanation, setQExplanation] = useState<string>(initialEditQuestion?.explanation ?? '');

  // Exercise form
  const [exTitle, setExTitle] = useState<string>('');
  const [exTemaRaw, setExTema] = useState<string>('');
  const [exType, setExType] = useState<ExerciseType>('examen');
  const [exDifficulty, setExDifficulty] = useState<Difficulty>('media');
  const [exYear, setExYear] = useState<string>('2024-2025');
  const [exStatement, setExStatement] = useState<string>('');
  const [exCode, setExCode] = useState<string>('');
  const [exHintsRaw, setExHintsRaw] = useState<string>('');
  const [exQuickAnswer, setExQuickAnswer] = useState<string>('');
  const [exSolution, setExSolution] = useState<string>('');

  // Markdown Note form
  const [noteTitle, setNoteTitle] = useState<string>('');
  const [noteType, setNoteType] = useState<MaterialType>('resumen');
  const [noteTemaRaw, setNoteTema] = useState<string>('');
  const [noteYear, setNoteYear] = useState<string>('2025-2026');
  const [noteConvocatoria, setNoteConvocatoria] = useState<string>('');
  const [noteOriginal, setNoteOriginal] = useState<string>('');
  const [noteBody, setNoteBody] = useState<string>(
    '# Título del apunte\n\nEscribe aquí tu resumen usando **Markdown** y fórmulas LaTeX como $\\int_0^1 x^2\\,dx = \\frac{1}{3}$.\n'
  );

  const currentCourse =
    repository.curriculum.courses.find((c) => c.id === courseId) ??
    repository.curriculum.courses[0];
  const currentSubject =
    currentCourse.subjects.find((s) => s.id === subjectId) ?? currentCourse.subjects[0];

  const defaultTema = currentSubject.temas[0] ?? 'Tema 1';
  const qTema = currentSubject.temas.includes(qTemaRaw) ? qTemaRaw : defaultTema;
  const exTema = currentSubject.temas.includes(exTemaRaw) ? exTemaRaw : defaultTema;
  const noteTema = currentSubject.temas.includes(noteTemaRaw) ? noteTemaRaw : defaultTema;

  const subjectQuestions = useMemo(() => {
    return repository.questions
      .concat(userState.customQuestions)
      .filter((q) => q.subjectId === currentSubject.id);
  }, [repository.questions, userState.customQuestions, currentSubject.id]);

  const buildQuestionObj = (): TestQuestion => ({
    id: editingQId || `custom-${currentSubject.id}-${Date.now()}`,
    courseId: currentCourse.id,
    subjectId: currentSubject.id,
    tema: qTema || currentSubject.temas[0] || 'General',
    question: qText.trim(),
    code: qCode.trim() ? qCode : undefined,
    options: qOptions.map((o) => o.trim()).filter(Boolean),
    correctIndex: qCorrectIdx,
    explanation: qExplanation.trim() || 'Revisa los apuntes del tema.',
    difficulty: qDifficulty,
    source: qSource,
    year: qYear.trim() || undefined,
  });

  const buildExerciseObj = (): ExerciseItem => ({
    id: `custom-ej-${currentSubject.id}-${Date.now()}`,
    courseId: currentCourse.id,
    subjectId: currentSubject.id,
    tema: exTema || currentSubject.temas[0] || 'General',
    title: exTitle.trim(),
    statement: exStatement.trim(),
    code: exCode.trim() ? exCode : undefined,
    type: exType,
    difficulty: exDifficulty,
    year: exYear.trim() || undefined,
    hints: exHintsRaw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    quickAnswer: exQuickAnswer.trim() || undefined,
    solution: exSolution.trim(),
  });

  const handleSaveQuestionBrowser = () => {
    const q = buildQuestionObj();
    if (!q.question || q.options.length < 2) {
      setFeedback('Escribe la pregunta y al menos 2 opciones.');
      return;
    }
    upsertCustomQuestion(q);
    setFeedback('Pregunta guardada en tu navegador. Ya aparece en la pestaña Tests.');
  };

  const handleSaveToProjectDisk = async (
    kind: 'tests' | 'ejercicios' | 'apuntes',
    fileName: string,
    content: string
  ) => {
    try {
      const res = await fetch('/api/local-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          courseId: currentCourse.id,
          subjectId: currentSubject.id,
          fileName,
          content,
        }),
      });
      const data = (await res.json()) as { saved: boolean; relativePath?: string; message?: string };
      if (data.saved) {
        setFeedback(`Archivo guardado en el proyecto: ${data.relativePath}`);
      } else {
        setFeedback(
          data.message ??
            'En Vercel (solo lectura) descarga el archivo y súbelo al repositorio.'
        );
      }
    } catch {
      setFeedback('No se pudo conectar con el guardado local; usa el botón Descargar.');
    }
  };

  const handleSaveExerciseBrowser = () => {
    const ex = buildExerciseObj();
    if (!ex.title || !ex.statement || !ex.solution) {
      setFeedback('Completa título, enunciado y solución del ejercicio.');
      return;
    }
    upsertCustomExercise(ex);
    setFeedback('Ejercicio guardado en tu navegador. Ya aparece en la pestaña Ejercicios.');
  };

  const buildMarkdownWithFrontmatter = () => {
    return [
      '---',
      `title: "${noteTitle.trim() || 'Apunte sin título'}"`,
      `type: "${noteType}"`,
      `tema: "${noteTema || 'General'}"`,
      noteYear.trim() ? `year: "${noteYear.trim()}"` : null,
      noteConvocatoria.trim() ? `convocatoria: "${noteConvocatoria.trim()}"` : null,
      noteOriginal.trim() ? `original: "${noteOriginal.trim()}"` : null,
      '---',
      '',
      noteBody.trim(),
      '',
    ]
      .filter((line) => line !== null)
      .join('\n');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Editor y Subida de Contenido</h1>
        <p className="text-sm text-slate-600">
          Edita preguntas de test, crea nuevos ejercicios o redacta apuntes. Puedes guardar en tu navegador al instante o exportar archivos para tu repo en Vercel.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'test', label: 'Crear / Editar Test', icon: CheckSquare },
          { id: 'ejercicio', label: 'Crear Ejercicio', icon: PenTool },
          { id: 'apunte', label: 'Crear Apunte Markdown', icon: FileText },
          { id: 'guia', label: 'Cómo añadir más archivos / PDFs', icon: FolderPlus },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id as EditorTab);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Course & Subject selector shared by forms */}
      {tab !== 'guia' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Curso
            </label>
            <select
              value={courseId}
              onChange={(e) => {
                const next = e.target.value;
                setCourseId(next);
                const first = repository.curriculum.courses.find((c) => c.id === next)
                  ?.subjects[0];
                if (first) setSubjectId(first.id);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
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
              value={currentSubject.id}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              {currentCourse.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* TAB 1: TEST QUESTION EDITOR */}
      {tab === 'test' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">
                {editingQId ? 'Editando pregunta' : 'Nueva pregunta tipo test'}
              </h2>
              {editingQId && (
                <button
                  onClick={() => {
                    setEditingQId('');
                    setQText('');
                    setQCode('');
                    setQOptions(['', '', '', '']);
                    setQExplanation('');
                  }}
                  className="text-xs text-slate-500 hover:underline cursor-pointer"
                >
                  Cambiar a nueva pregunta
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                  Tema
                </label>
                <select
                  value={qTema}
                  onChange={(e) => setQTema(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  {currentSubject.temas.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                  Origen
                </label>
                <select
                  value={qSource}
                  onChange={(e) => setQSource(e.target.value as QuestionSource)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="examen">Examen</option>
                  <option value="teoria">Teoría</option>
                  <option value="boletin">Boletín</option>
                  <option value="practica">Práctica</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                  Dificultad
                </label>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as Difficulty)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="facil">Fácil</option>
                  <option value="media">Media</option>
                  <option value="dificil">Difícil</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Enunciado (admite Markdown y LaTeX con $...$)
              </label>
              <textarea
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Ej. Calcula $\lim_{x \to 0} \frac{\sin(2x)}{x}$..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Bloque de código opcional (útil para IP / MP / FEC)
              </label>
              <textarea
                rows={3}
                value={qCode}
                onChange={(e) => setQCode(e.target.value)}
                placeholder="int x = 5; printf(&quot;%d&quot;, x++);"
                className="w-full rounded-xl border border-slate-200 bg-slate-900 text-slate-100 px-3 py-2 text-xs font-mono"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-500 uppercase">
                  Opciones (marca la correcta)
                </label>
                <button
                  onClick={() => setQOptions((prev) => [...prev, ''])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Añadir opción
                </button>
              </div>
              {qOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={qCorrectIdx === idx}
                    onChange={() => setQCorrectIdx(idx)}
                    className="accent-emerald-600"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...qOptions];
                      next[idx] = e.target.value;
                      setQOptions(next);
                    }}
                    placeholder={`Opción ${String.fromCharCode(65 + idx)}`}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                  {qOptions.length > 2 && (
                    <button
                      onClick={() => {
                        setQOptions((prev) => prev.filter((_, i) => i !== idx));
                        if (qCorrectIdx >= idx && qCorrectIdx > 0) {
                          setQCorrectIdx((c) => c - 1);
                        }
                      }}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Explicación de la respuesta correcta
              </label>
              <textarea
                rows={2}
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                placeholder="Explica brevemente por qué es correcta..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={handleSaveQuestionBrowser}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Guardar en mi navegador
              </button>
              <button
                onClick={() => {
                  const q = buildQuestionObj();
                  const json = JSON.stringify({ tema: q.tema, source: q.source, questions: [q] }, null, 2);
                  downloadTextFile(`pack-test-${currentSubject.id}-${Date.now()}.json`, json);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Descargar Pack JSON
              </button>
              <button
                onClick={() => {
                  const q = buildQuestionObj();
                  const json = JSON.stringify({ tema: q.tema, source: q.source, questions: [q] }, null, 2);
                  handleSaveToProjectDisk('tests', `custom-${Date.now()}.json`, json);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
              >
                Guardar archivo en repo (local)
              </button>
            </div>
          </div>

          {/* Right: Existing questions of this subject to edit/disable */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 max-h-[700px] overflow-y-auto">
            <h3 className="font-bold text-slate-900 text-sm">
              Preguntas en {currentSubject.shortName} ({subjectQuestions.length})
            </h3>
            <div className="space-y-2">
              {subjectQuestions.map((q) => {
                const isDisabled = userState?.disabledQuestionIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                      isDisabled ? 'border-slate-200 bg-slate-50 opacity-60' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <p className="font-semibold text-slate-500">{q.tema}</p>
                    <p className="text-slate-800 line-clamp-2">{q.question}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => {
                          setEditingQId(q.id);
                          setQTema(q.tema);
                          setQSource(q.source);
                          setQDifficulty(q.difficulty);
                          setQYear(q.year ?? '');
                          setQText(q.question);
                          setQCode(q.code ?? '');
                          setQOptions(q.options);
                          setQCorrectIdx(q.correctIndex);
                          setQExplanation(q.explanation);
                        }}
                        className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => toggleDisableQuestion(q.id)}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 cursor-pointer"
                      >
                        <EyeOff className="w-3 h-3" />
                        {isDisabled ? 'Reactivar' : 'Ocultar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EXERCISE EDITOR */}
      {tab === 'ejercicio' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 max-w-4xl">
          <h2 className="font-bold text-slate-900">Crear nuevo ejercicio práctico</h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Título del ejercicio
              </label>
              <input
                type="text"
                value={exTitle}
                onChange={(e) => setExTitle(e.target.value)}
                placeholder="Ej. Diagonalización de matriz 3x3 (Examen Enero 2024)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Tipo
              </label>
              <select
                value={exType}
                onChange={(e) => setExType(e.target.value as ExerciseType)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option value="examen">De Examen</option>
                <option value="boletin">Boletín</option>
                <option value="codigo">Código / Traza</option>
                <option value="desarrollo">Desarrollo / Cálculo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Dificultad
              </label>
              <select
                value={exDifficulty}
                onChange={(e) => setExDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option value="facil">Fácil</option>
                <option value="media">Media</option>
                <option value="dificil">Difícil</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Tema
              </label>
              <select
                value={exTema}
                onChange={(e) => setExTema(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                {currentSubject.temas.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Año / Convocatoria (opcional)
              </label>
              <input
                type="text"
                value={exYear}
                onChange={(e) => setExYear(e.target.value)}
                placeholder="Ej. Enero 2025"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Enunciado (Markdown + LaTeX)
            </label>
            <textarea
              rows={3}
              value={exStatement}
              onChange={(e) => setExStatement(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Código opcional
            </label>
            <textarea
              rows={3}
              value={exCode}
              onChange={(e) => setExCode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-900 text-slate-100 px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Pistas (una por línea)
              </label>
              <textarea
                rows={3}
                value={exHintsRaw}
                onChange={(e) => setExHintsRaw(e.target.value)}
                placeholder="Pista 1...&#10;Pista 2..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                Respuesta rápida exacta (opcional)
              </label>
              <input
                type="text"
                value={exQuickAnswer}
                onChange={(e) => setExQuickAnswer(e.target.value)}
                placeholder="Ej. 42 o 1/2"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Solución paso a paso (Markdown + LaTeX)
            </label>
            <textarea
              rows={4}
              value={exSolution}
              onChange={(e) => setExSolution(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleSaveExerciseBrowser}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" /> Guardar en mi navegador
            </button>
            <button
              onClick={() => {
                const ex = buildExerciseObj();
                const json = JSON.stringify({ tema: ex.tema, type: ex.type, exercises: [ex] }, null, 2);
                downloadTextFile(`pack-ejercicios-${currentSubject.id}-${Date.now()}.json`, json);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium cursor-pointer"
            >
              <Download className="w-4 h-4" /> Descargar Pack JSON
            </button>
            <button
              onClick={() => {
                const ex = buildExerciseObj();
                const json = JSON.stringify({ tema: ex.tema, type: ex.type, exercises: [ex] }, null, 2);
                handleSaveToProjectDisk('ejercicios', `custom-ej-${Date.now()}.json`, json);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
            >
              Guardar archivo en repo (local)
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: MARKDOWN NOTE EDITOR */}
      {tab === 'apunte' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-bold text-slate-900">Redactar Apunte / Examen Markdown</h2>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Título (ej. Resumen Tema 2 - Matrices y Rango)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={noteType}
                onChange={(e) => setNoteType(e.target.value as MaterialType)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option value="temario">Temario / Teoría</option>
                <option value="examen">Examen de otro año</option>
                <option value="ejercicios">Boletín / Ejercicios</option>
                <option value="resumen">Resumen / Chuleta</option>
                <option value="practica">Práctica / Código</option>
              </select>
              <select
                value={noteTema}
                onChange={(e) => setNoteTema(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                {currentSubject.temas.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={noteConvocatoria}
                onChange={(e) => setNoteConvocatoria(e.target.value)}
                placeholder="Convocatoria (Enero, Junio...)"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={noteYear}
                onChange={(e) => setNoteYear(e.target.value)}
                placeholder="Curso (2024-2025)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              value={noteOriginal}
              onChange={(e) => setNoteOriginal(e.target.value)}
              placeholder="Imagen/PDF original (ej. /materiales/1-primero/calculo/examenes/Enero_2025.pdf)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />
            <textarea
              rows={12}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
            />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const md = buildMarkdownWithFrontmatter();
                  downloadTextFile(`${currentSubject.id}-${noteType}-${Date.now()}.md`, md, 'text/markdown');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium cursor-pointer"
              >
                <Download className="w-4 h-4" /> Descargar .md
              </button>
              <button
                onClick={() => {
                  const md = buildMarkdownWithFrontmatter();
                  handleSaveToProjectDisk('apuntes', `${noteType}-${Date.now()}.md`, md);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
              >
                Guardar archivo .md en repo (local)
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <p className="text-xs font-semibold uppercase text-slate-500">Vista previa en tiempo real</p>
            <RichText content={noteBody} />
          </div>
        </div>
      )}

      {/* TAB 4: GUIDE FOR SCALING WITH MORE FILES */}
      {tab === 'guia' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 max-w-4xl">
          <h2 className="text-lg font-bold text-slate-900">
            Cómo ampliar la web sin tocar código ni usar IA en directo
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            La web escanea automáticamente todos los archivos que haya dentro de cada asignatura. Si tus compañeros te dicen que quedan pocos ejercicios o quieres subir exámenes en PDF de Rabanales, solo hay que añadir archivos nuevos en estas rutas:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="font-bold text-slate-900">1. Subir PDFs / Exámenes / Diapositivas</h3>
              <code className="block bg-slate-900 text-emerald-300 p-2.5 rounded-lg text-xs">
                public/materiales/1-primero/calculo/examenes/Enero_2025.pdf
              </code>
              <p className="text-xs text-slate-600">
                Carpetas de tipo soportadas: <code>temario</code>, <code>examenes</code>, <code>ejercicios</code>, <code>resumenes</code>, <code>practicas</code>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="font-bold text-slate-900">2. Añadir más packs de Test (.json)</h3>
              <code className="block bg-slate-900 text-emerald-300 p-2.5 rounded-lg text-xs">
                content/1-primero/calculo/tests/tema2-pack-extra.json
              </code>
              <p className="text-xs text-slate-600">
                Puedes crear tantos archivos <code>.json</code> como quieras por tema; la web los junta todos sin tener que registrar cada archivo.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="font-bold text-slate-900">3. Añadir más Ejercicios (.json)</h3>
              <code className="block bg-slate-900 text-emerald-300 p-2.5 rounded-lg text-xs">
                content/1-primero/introduccion-programacion/ejercicios/pack2.json
              </code>
              <p className="text-xs text-slate-600">
                Ideal para cuando me digas: &quot;Añádeme 20 ejercicios más de punteros o integrales&quot; — solo creo un archivo nuevo ahí.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="font-bold text-slate-900">4. Desplegar en Vercel</h3>
              <p className="text-xs text-slate-600">
                En Vercel, importa el repo de GitHub y pon como <strong>Root Directory</strong> la carpeta <code>uco-study</code>. Cero variables de entorno y cero base de datos.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
