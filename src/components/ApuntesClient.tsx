'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AttachmentFile,
  MaterialType,
  NoteDocument,
  StudyRepository,
} from '@/types/study';
import { RichText } from '@/components/RichText';

const TYPE_META: Record<
  MaterialType,
  { label: string; badgeClass: string; icon: typeof FileText }
> = {
  temario: {
    label: 'Temario / Teoría',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: BookOpen,
  },
  examen: {
    label: 'Exámenes de otros años',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: FileSpreadsheet,
  },
  ejercicios: {
    label: 'Boletines / Ejercicios',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Sparkles,
  },
  resumen: {
    label: 'Resúmenes / Chuletas',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: FileText,
  },
  practica: {
    label: 'Prácticas / Código',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    icon: FileCode2,
  },
};

const TYPE_ORDER: Record<MaterialType, number> = {
  temario: 0,
  examen: 1,
  ejercicios: 2,
  resumen: 3,
  practica: 4,
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const IMAGE_EXTENSIONS = new Set(['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF', 'SVG', 'AVIF', 'BMP']);

function isImageExtension(extension: string): boolean {
  return IMAGE_EXTENSIONS.has(extension.toUpperCase());
}

export function ApuntesClient({ repository }: { repository: StudyRepository }) {
  const searchParams = useSearchParams();
  const [courseId, setCourseId] = useState<string>(() => searchParams.get('course') ?? '1-primero');
  const [subjectId, setSubjectId] = useState<string>(() => searchParams.get('subject') ?? 'all');
  const [typeFilter, setTypeFilter] = useState<string>(() => searchParams.get('type') ?? 'all');
  const [search, setSearch] = useState<string>('');
  const [activeNote, setActiveNote] = useState<NoteDocument | null>(null);
  const [activeAttachment, setActiveAttachment] = useState<AttachmentFile | null>(null);
  const [showUploadHelp, setShowUploadHelp] = useState<boolean>(false);

  const availableSubjects = useMemo(() => {
    if (courseId === 'all') {
      return repository.curriculum.courses.flatMap((c) => c.subjects);
    }
    return (
      repository.curriculum.courses.find((c) => c.id === courseId)?.subjects ?? []
    );
  }, [courseId, repository.curriculum.courses]);

  const subjectLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of repository.curriculum.courses) {
      for (const s of c.subjects) {
        map.set(s.id, s.name);
      }
    }
    return map;
  }, [repository.curriculum.courses]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return repository.notes.filter((n) => {
      if (courseId !== 'all' && n.courseId !== courseId) return false;
      if (subjectId !== 'all' && n.subjectId !== subjectId) return false;
      if (typeFilter !== 'all' && n.type !== typeFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.tema.toLowerCase().includes(q) ||
        (n.convocatoria ?? '').toLowerCase().includes(q) ||
        (n.year ?? '').toLowerCase().includes(q) ||
        (subjectLookup.get(n.subjectId) ?? '').toLowerCase().includes(q)
      );
    });
  }, [repository.notes, courseId, subjectId, typeFilter, search, subjectLookup]);

  const filteredAttachments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return repository.attachments
      .filter((a) => {
        if (courseId !== 'all' && a.courseId !== courseId) return false;
        if (subjectId !== 'all' && a.subjectId !== subjectId) return false;
        if (typeFilter !== 'all' && a.type !== typeFilter) return false;
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.fileName.toLowerCase().includes(q) ||
          (a.tema ?? '').toLowerCase().includes(q) ||
          (subjectLookup.get(a.subjectId) ?? '').toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          TYPE_ORDER[a.type] - TYPE_ORDER[b.type] ||
          (a.tema ?? '').localeCompare(b.tema ?? '', 'es', { numeric: true }) ||
          a.title.localeCompare(b.title, 'es')
      );
  }, [repository.attachments, courseId, subjectId, typeFilter, search, subjectLookup]);

  // Group combined results by subject
  const groupedBySubject = useMemo(() => {
    const groups = new Map<
      string,
      { subjectId: string; subjectName: string; notes: NoteDocument[]; files: AttachmentFile[] }
    >();

    for (const note of filteredNotes) {
      if (!groups.has(note.subjectId)) {
        groups.set(note.subjectId, {
          subjectId: note.subjectId,
          subjectName: subjectLookup.get(note.subjectId) ?? note.subjectId,
          notes: [],
          files: [],
        });
      }
      groups.get(note.subjectId)!.notes.push(note);
    }

    for (const file of filteredAttachments) {
      if (!groups.has(file.subjectId)) {
        groups.set(file.subjectId, {
          subjectId: file.subjectId,
          subjectName: subjectLookup.get(file.subjectId) ?? file.subjectId,
          notes: [],
          files: [],
        });
      }
      groups.get(file.subjectId)!.files.push(file);
    }

    return Array.from(groups.values());
  }, [filteredNotes, filteredAttachments, subjectLookup]);

  const handleCourseChange = (nextCourse: string) => {
    setCourseId(nextCourse);
    setSubjectId('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Apuntes, Exámenes y Materiales
          </h1>
          <p className="text-sm text-slate-600">
            Organizado por asignatura y por tipo de documento (temario, exámenes de otros años, ejercicios, resúmenes y prácticas).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowUploadHelp((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-emerald-600" />
            ¿Cómo subir un PDF o examen?
          </button>
          <Link
            href="/editor?tab=apunte"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
          >
            <FileText className="w-4 h-4" />
            Crear apunte Markdown
          </Link>
        </div>
      </div>

      {/* Upload guide */}
      {showUploadHelp && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-3 text-sm text-slate-800">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-emerald-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              Subir archivos (PDFs, exámenes, diapositivas) en 10 segundos
            </h2>
            <button
              onClick={() => setShowUploadHelp(false)}
              className="text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p>
            No hace falta base de datos ni tocar código. Solo suelta tus archivos en la carpeta correspondiente y haz push a GitHub para que Vercel los publique:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-white border border-emerald-200 p-3 space-y-1">
              <p className="font-semibold text-slate-900">Para PDFs, ZIPs o imágenes:</p>
              <code className="block bg-slate-900 text-emerald-300 px-2.5 py-1.5 rounded-lg">
                public/materiales/{courseId === 'all' ? '1-primero' : courseId}/{'<asignatura>'}/{'<tipo>'}/archivo.pdf
              </code>
              <p className="text-slate-500">
                Tipos válidos: <code>temario</code>, <code>examenes</code>, <code>ejercicios</code>, <code>resumenes</code>, <code>practicas</code>.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-emerald-200 p-3 space-y-1">
              <p className="font-semibold text-slate-900">Para apuntes Markdown con fórmulas LaTeX:</p>
              <code className="block bg-slate-900 text-emerald-300 px-2.5 py-1.5 rounded-lg">
                content/{courseId === 'all' ? '1-primero' : courseId}/{'<asignatura>'}/apuntes/nombre.md
              </code>
              <p className="text-slate-500">
                También puedes redactarlos directamente en la pestaña <Link href="/editor?tab=apunte" className="underline text-emerald-700 font-medium">Editar / Subir</Link>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filters Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Curso
            </label>
            <select
              value={courseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Todos los cursos</option>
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
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Todas las asignaturas</option>
              {availableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.semester})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Buscar
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tema, convocatoria, año..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Material Type Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              typeFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Todos los tipos
          </button>
          {(Object.keys(TYPE_META) as MaterialType[]).map((key) => {
            const meta = TYPE_META[key];
            const Icon = meta.icon;
            const active = typeFilter === key;
            return (
              <button
                key={key}
                onClick={() => setTypeFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results grouped by subject */}
      {groupedBySubject.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <FolderOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-800">
            No hay apuntes o archivos con estos filtros todavía
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Puedes añadir PDFs en <code>public/materiales/...</code> o crear apuntes directamente desde el editor.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedBySubject.map((group) => (
            <section
              key={group.subjectId}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs"
            >
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
                <h2 className="font-bold text-slate-900 text-base">{group.subjectName}</h2>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">
                    {group.notes.length + group.files.length} recurso(s)
                  </span>
                  <Link
                    href={`/tests?subject=${group.subjectId}`}
                    className="text-emerald-700 hover:underline font-medium"
                  >
                    Ir al Test →
                  </Link>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {group.notes.map((note) => {
                  const meta = TYPE_META[note.type];
                  const Icon = meta.icon;
                  return (
                    <div
                      key={note.id}
                      onClick={() => setActiveNote(note)}
                      className="px-5 py-4 hover:bg-emerald-50/40 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${meta.badgeClass}`}
                          >
                            <Icon className="w-3 h-3" />
                            {meta.label}
                          </span>
                          {note.convocatoria && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                              <Calendar className="w-3 h-3" />
                              {note.convocatoria} {note.year ?? ''}
                            </span>
                          )}
                          <span className="text-xs text-slate-500">{note.tema}</span>
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                          {note.title}
                        </h3>
                      </div>

                      <span className="text-xs font-semibold text-emerald-700 shrink-0">
                        Leer apunte →
                      </span>
                    </div>
                  );
                })}

                {group.files.map((file) => {
                  const meta = TYPE_META[file.type];
                  const Icon = meta.icon;
                  return (
                    <div
                      key={file.id}
                      className="px-5 py-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${meta.badgeClass}`}
                          >
                            <Icon className="w-3 h-3" />
                            {meta.label}
                          </span>
                          {file.tema && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold border border-slate-200 bg-slate-100 text-slate-700">
                              {file.tema}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-900 text-white">
                            {file.extension}
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatBytes(file.sizeBytes)}
                          </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
                          {file.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {(file.extension === 'PDF' || isImageExtension(file.extension)) && (
                          <button
                            onClick={() => setActiveAttachment(file)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            {isImageExtension(file.extension) ? 'Ver imagen' : 'Ver PDF'}
                          </button>
                        )}
                        <a
                          href={file.publicUrl}
                          download
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Descargar
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Markdown Note Reader Modal */}
      {activeNote && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${TYPE_META[activeNote.type].badgeClass}`}
                  >
                    {TYPE_META[activeNote.type].label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {subjectLookup.get(activeNote.subjectId)} · {activeNote.tema}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{activeNote.title}</h2>
              </div>
              <button
                onClick={() => setActiveNote(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              {activeNote.originalUrl && (
                <section className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-white">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Documento original
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={activeNote.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Ver
                      </a>
                      <a
                        href={activeNote.originalUrl}
                        download={activeNote.originalFileName}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Descargar original
                      </a>
                    </div>
                  </div>
                  <div className="p-3">
                    {activeNote.originalKind === 'image' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeNote.originalUrl}
                        alt={`Original de ${activeNote.title}`}
                        className="w-full h-auto max-h-[60vh] object-contain rounded-lg bg-white border border-slate-200"
                      />
                    ) : activeNote.originalKind === 'pdf' ? (
                      <iframe
                        src={activeNote.originalUrl}
                        title={activeNote.title}
                        className="w-full h-[55vh] rounded-lg bg-white border border-slate-200"
                      />
                    ) : (
                      <p className="text-sm text-slate-600 p-2">
                        El documento original no se puede previsualizar. Usa el botón
                        «Descargar original».
                      </p>
                    )}
                  </div>
                </section>
              )}

              <section className="space-y-3">
                {activeNote.originalUrl && (
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 border-b border-slate-200 pb-2">
                    Transcripción y soluciones
                  </h3>
                )}
                <RichText content={activeNote.content} />
              </section>
            </div>
          </div>
        </div>
      )}

      {/* PDF Preview Modal */}
      {activeAttachment && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-5xl w-full h-[90vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50">
              <h2 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                {activeAttachment.fileName}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={activeAttachment.publicUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar
                </a>
                <button
                  onClick={() => setActiveAttachment(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            {isImageExtension(activeAttachment.extension) ? (
              <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-start justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeAttachment.publicUrl}
                  alt={activeAttachment.title}
                  className="max-w-full h-auto rounded-lg bg-white border border-slate-200"
                />
              </div>
            ) : (
              <iframe
                src={activeAttachment.publicUrl}
                className="w-full flex-1 bg-slate-100"
                title={activeAttachment.title}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
