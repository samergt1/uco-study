import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { findCanonicalTopic } from '@/lib/topics';
import type {
  AttachmentFile,
  CurriculumData,
  Difficulty,
  ExerciseItem,
  ExerciseType,
  MaterialType,
  NoteDocument,
  QuestionSource,
  StudyRepository,
  TestQuestion,
} from '@/types/study';

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const PUBLIC_MATERIALS_ROOT = path.join(process.cwd(), 'public', 'materiales');

const VALID_MATERIAL_TYPES: Record<string, MaterialType> = {
  temario: 'temario',
  teoria: 'temario',
  examen: 'examen',
  examenes: 'examen',
  ejercicios: 'ejercicios',
  boletines: 'ejercicios',
  resumen: 'resumen',
  resumenes: 'resumen',
  chuletas: 'resumen',
  practica: 'practica',
  practicas: 'practica',
};

/**
 * Algunos packs de test llegan en formatos "heredados" (por ejemplo `{ q, opts, ans }`
 * en lugar de `{ question, options, correctIndex }`). El cargador acepta las variantes
 * habituales para que un pack nuevo no se quede invisible por un cambio de nombres.
 */
function firstNonEmptyString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

function normalizeOptions(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((option) => (typeof option === 'string' ? option.trim() : ''))
      .filter((option) => option.length > 0);
  }
  if (raw && typeof raw === 'object') {
    return Object.values(raw as Record<string, unknown>)
      .map((option) => (typeof option === 'string' ? option.trim() : ''))
      .filter((option) => option.length > 0);
  }
  return [];
}

function normalizeCorrectIndex(raw: unknown, options: string[]): number {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    // 0-based si encaja; si no, 1-based (packs escritos por humanos).
    if (raw >= 0 && raw < options.length) return raw;
    if (raw >= 1 && raw <= options.length) return raw - 1;
    return 0;
  }
  if (typeof raw === 'string') {
    const value = raw.trim();
    if (!value) return 0;
    if (/^[a-z]$/i.test(value)) {
      const index = value.toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0);
      if (index >= 0 && index < options.length) return index;
    }
    const parsed = Number(value);
    if (Number.isInteger(parsed)) return normalizeCorrectIndex(parsed, options);
    const matched = options.findIndex((option) => option === value);
    if (matched >= 0) return matched;
  }
  return 0;
}

/** Normaliza texto para comparar preguntas (sin acentos, sin signos, en minúsculas). */
function normalizeComparableText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Puntuación de legibilidad: penaliza texto con acentos perdidos ("econ?mica"). */
function textQuality(value: string): number {
  const broken = (value.match(/\w\?\w/g) ?? []).length;
  const accents = (value.match(/[áéíóúñÁÉÍÓÚÑ¿¡]/g) ?? []).length;
  return accents - broken * 3;
}

/**
 * Elimina preguntas repetidas entre packs (mismo enunciado y mismas opciones),
 * conservando la copia mejor escrita. Evita que un pack duplicado con la
 * codificación rota tape al bueno.
 */
function dedupeQuestions(list: TestQuestion[]): TestQuestion[] {
  const byKey = new Map<string, TestQuestion>();
  for (const question of list) {
    const key = [
      question.subjectId,
      normalizeComparableText(question.question),
      normalizeComparableText(question.options.join('|')),
    ].join('::');
    const existing = byKey.get(key);
    if (
      !existing ||
      textQuality(`${question.question} ${question.options.join(' ')}`) >
        textQuality(`${existing.question} ${existing.options.join(' ')}`)
    ) {
      byKey.set(key, question);
    }
  }
  return Array.from(byKey.values());
}

function normalizeMaterialType(raw?: string): MaterialType {
  if (!raw) return 'temario';
  const key = raw.trim().toLowerCase();
  return VALID_MATERIAL_TYPES[key] ?? 'temario';
}

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif', 'bmp']);
const PDF_EXTENSIONS = new Set(['pdf']);

const MATERIAL_FOLDER_BY_TYPE: Record<MaterialType, string> = {
  temario: 'temario',
  examen: 'examenes',
  ejercicios: 'ejercicios',
  resumen: 'resumenes',
  practica: 'practicas',
};

function extensionOf(url: string): string {
  const clean = url.split(/[?#]/)[0];
  return path.extname(clean).replace(/^\./, '').toLowerCase();
}

function resolveOriginalFile(
  raw: string | undefined,
  courseId: string,
  subjectId: string,
  materialType: MaterialType
): { url: string; kind: 'image' | 'pdf' | 'file'; fileName: string } | undefined {
  const value = raw?.trim();
  if (!value) return undefined;

  let url = value;
  if (/^https?:\/\//i.test(url)) {
    // External URL: keep as-is.
  } else if (url.startsWith('/')) {
    // Already a public path.
  } else if (url.startsWith('materiales/')) {
    url = `/${url}`;
  } else {
    // Bare file name: try to find it inside public/materiales/<course>/<subject>.
    const subjectPublicDir = path.join(PUBLIC_MATERIALS_ROOT, courseId, subjectId);
    const found = listFilesRecursive(subjectPublicDir).find(
      (file) => path.basename(file).toLowerCase() === url.toLowerCase()
    );
    if (found) {
      url = `/materiales/${path
        .relative(PUBLIC_MATERIALS_ROOT, found)
        .replace(/\\/g, '/')}`;
    } else {
      const folder = MATERIAL_FOLDER_BY_TYPE[materialType];
      url = `/materiales/${courseId}/${subjectId}/${folder}/${url}`;
    }
  }

  const ext = extensionOf(url);
  const kind: 'image' | 'pdf' | 'file' = IMAGE_EXTENSIONS.has(ext)
    ? 'image'
    : PDF_EXTENSIONS.has(ext)
      ? 'pdf'
      : 'file';
  const fileName = decodeURIComponent(url.split(/[?#]/)[0].split('/').pop() || value);

  return { url, kind, fileName };
}

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFilesRecursive(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function formatAttachmentTitle(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  return withoutExt.replace(/[_-]+/g, ' ').trim();
}

export function loadCurriculum(): CurriculumData {
  const curriculumPath = path.join(CONTENT_ROOT, 'curriculum.json');
  const raw = fs.readFileSync(curriculumPath, 'utf-8');
  return JSON.parse(raw) as CurriculumData;
}

export function loadStudyRepository(): StudyRepository {
  const curriculum = loadCurriculum();
  const notes: NoteDocument[] = [];
  const attachments: AttachmentFile[] = [];
  const questions: TestQuestion[] = [];
  const seenQuestionIds = new Set<string>();
  const exercises: ExerciseItem[] = [];

  for (const course of curriculum.courses) {
    for (const subject of course.subjects) {
      const subjectContentDir = path.join(CONTENT_ROOT, course.id, subject.id);

      // 1. Apuntes (.md)
      const notesDir = path.join(subjectContentDir, 'apuntes');
      for (const filePath of listFilesRecursive(notesDir)) {
        if (!filePath.endsWith('.md')) continue;
        const rawMd = fs.readFileSync(filePath, 'utf-8');
        const parsed = matter(rawMd);
        const rel = path.relative(notesDir, filePath).replace(/\\/g, '/');
        const parentFolder = rel.includes('/') ? rel.split('/')[0] : undefined;
        const data = parsed.data as Record<string, string | undefined>;
        const fileSlug = rel.replace(/\.md$/i, '').replace(/\//g, '--');
        const noteType = normalizeMaterialType(data.type ?? parentFolder);
        const original = resolveOriginalFile(
          data.original ?? data.imagen ?? data.image ?? data.pdf ?? data.archivo ?? data.file,
          course.id,
          subject.id,
          noteType
        );

        notes.push({
          id: `${course.id}--${subject.id}--${fileSlug}`,
          slug: `${course.id}/${subject.id}/${fileSlug}`,
          courseId: course.id,
          subjectId: subject.id,
          title: data.title ?? formatAttachmentTitle(path.basename(filePath)),
          type: noteType,
          tema:
            findCanonicalTopic(subject.temas, data.tema) ??
            data.tema ??
            subject.temas[0] ??
            'General',
          year: data.year,
          convocatoria: data.convocatoria,
          author: data.author,
          content: parsed.content.trim(),
          sourceFile: path.relative(process.cwd(), filePath).replace(/\\/g, '/'),
          kind: 'markdown',
          ...(original
            ? {
                originalUrl: original.url,
                originalKind: original.kind,
                originalFileName: original.fileName,
              }
            : {}),
        });
      }

      // 2. Test question packs (.json)
      const testsDir = path.join(subjectContentDir, 'tests');
      for (const filePath of listFilesRecursive(testsDir)) {
        if (!filePath.endsWith('.json')) continue;
        try {
          const rawJson = fs.readFileSync(filePath, 'utf-8');
          const parsed = JSON.parse(rawJson);
          const packFile = path.basename(filePath);
          const packTema: string | undefined = Array.isArray(parsed) ? undefined : parsed.tema;
          const packSource: QuestionSource | undefined = Array.isArray(parsed) ? undefined : parsed.source;
          const items: Record<string, unknown>[] = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.questions)
              ? parsed.questions
              : [];

          items.forEach((item, idx) => {
            const questionText = firstNonEmptyString(
              item.question,
              item.pregunta,
              item.enunciado,
              item.q,
              item.texto
            );
            const options = normalizeOptions(
              item.options ?? item.opts ?? item.ops ?? item.opciones ?? item.respuestas
            );
            if (!questionText || options.length < 2) {
              if (process.env.NODE_ENV !== 'production') {
                console.warn(
                  `[content-loader] Pregunta ignorada en ${packFile} (#${idx + 1}): faltan enunciado u opciones.`
                );
              }
              return;
            }
            const rawTema = firstNonEmptyString(item.tema, item.topic, item.temario);
            const rawSource = firstNonEmptyString(item.source, item.fuente);
            const rawExplanation = firstNonEmptyString(
              item.explanation,
              item.explicacion,
              item.justificacion,
              item.feedback
            );
            const rawYear = firstNonEmptyString(item.year, item.anio, item.curso);
            const questionId =
              firstNonEmptyString(item.id) ??
              `${course.id}-${subject.id}-${packFile}-${idx}`;
            if (seenQuestionIds.has(questionId)) return;
            seenQuestionIds.add(questionId);

            questions.push({
              id: questionId,
              courseId: firstNonEmptyString(item.courseId) ?? course.id,
              subjectId: firstNonEmptyString(item.subjectId) ?? subject.id,
              tema:
                findCanonicalTopic(subject.temas, rawTema ?? packTema) ??
                rawTema ??
                packTema ??
                subject.temas[0] ??
                'General',
              question: questionText,
              code: firstNonEmptyString(item.code, item.codigo),
              options,
              correctIndex: normalizeCorrectIndex(
                item.correctIndex ?? item.ans ?? item.correct ?? item.correcta ?? item.answer ?? item.solucion,
                options
              ),
              explanation:
                rawExplanation ?? 'Revisa los apuntes del tema para ampliar esta respuesta.',
              source: (rawSource as QuestionSource) ?? packSource ?? 'teoria',
              year: rawYear,
              tags: Array.isArray(item.tags) ? (item.tags as string[]) : undefined,
              packFile,
            });
          });
        } catch (error) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn(
              `[content-loader] JSON de test ilegible: ${path.relative(process.cwd(), filePath)}`,
              error
            );
          }
          // Skip malformed JSON without crashing the entire repository
        }
      }

      // 3. Exercise packs (.json)
      const exercisesDir = path.join(subjectContentDir, 'ejercicios');
      for (const filePath of listFilesRecursive(exercisesDir)) {
        if (!filePath.endsWith('.json')) continue;
        try {
          const rawJson = fs.readFileSync(filePath, 'utf-8');
          const parsed = JSON.parse(rawJson);
          const packFile = path.basename(filePath);
          const packTema: string | undefined = Array.isArray(parsed) ? undefined : parsed.tema;
          const packType: ExerciseType | undefined = Array.isArray(parsed) ? undefined : parsed.type;
          const items: Partial<ExerciseItem>[] = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.exercises)
              ? parsed.exercises
              : [];

          items.forEach((item, idx) => {
            if (!item.title || !item.statement || !item.solution) return;
            exercises.push({
              id: item.id ?? `${course.id}-${subject.id}-ej-${packFile}-${idx}`,
              courseId: item.courseId ?? course.id,
              subjectId: item.subjectId ?? subject.id,
              tema:
                findCanonicalTopic(subject.temas, item.tema ?? packTema) ??
                item.tema ??
                packTema ??
                subject.temas[0] ??
                'General',
              title: item.title,
              statement: item.statement,
              code: item.code,
              type: (item.type as ExerciseType) ?? packType ?? 'boletin',
              difficulty: (item.difficulty as Difficulty) ?? 'media',
              year: item.year,
              hints: Array.isArray(item.hints) ? item.hints : [],
              quickAnswer: item.quickAnswer,
              solution: item.solution,
              packFile,
            });
          });
        } catch {
          // Skip malformed JSON
        }
      }

      // 4. Downloadable files in public/materiales/<courseId>/<subjectId>/<type>/*
      const publicSubjectDir = path.join(PUBLIC_MATERIALS_ROOT, course.id, subject.id);
      for (const filePath of listFilesRecursive(publicSubjectDir)) {
        const fileName = path.basename(filePath);
        if (fileName.startsWith('.') || fileName.toLowerCase() === 'readme.txt') continue;
        const rel = path.relative(publicSubjectDir, filePath).replace(/\\/g, '/');
        const relParts = rel.split('/');
        const folderType = relParts.length > 1 ? relParts[0] : 'temario';
        const topicMatch = relParts.length > 2 ? relParts[1].match(/^tema[-_ ]?(\d+)$/i) : null;
        const topicHint = topicMatch ? `Tema ${Number(topicMatch[1])}` : fileName;
        const attachmentTopic = findCanonicalTopic(subject.temas, topicHint);
        const ext = path.extname(fileName).replace(/^\./, '').toUpperCase() || 'ARCHIVO';
        const stats = fs.statSync(filePath);

        attachments.push({
          id: `file--${course.id}--${subject.id}--${rel}`,
          courseId: course.id,
          subjectId: subject.id,
          title: formatAttachmentTitle(fileName),
          type: normalizeMaterialType(folderType),
          ...(attachmentTopic ? { tema: attachmentTopic } : {}),
          fileName,
          extension: ext,
          publicUrl: `/materiales/${course.id}/${subject.id}/${rel}`,
          sizeBytes: stats.size,
        });
      }
    }
  }

  return {
    curriculum,
    notes,
    attachments,
    questions: dedupeQuestions(questions),
    exercises,
  };
}
