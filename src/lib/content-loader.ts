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
          const items: Partial<TestQuestion>[] = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.questions)
              ? parsed.questions
              : [];

          items.forEach((item, idx) => {
            if (!item.question || !Array.isArray(item.options) || item.options.length < 2) return;
            questions.push({
              id: item.id ?? `${course.id}-${subject.id}-${packFile}-${idx}`,
              courseId: item.courseId ?? course.id,
              subjectId: item.subjectId ?? subject.id,
              tema:
                findCanonicalTopic(subject.temas, item.tema ?? packTema) ??
                item.tema ??
                packTema ??
                subject.temas[0] ??
                'General',
              question: item.question,
              code: item.code,
              options: item.options,
              correctIndex: typeof item.correctIndex === 'number' ? item.correctIndex : 0,
              explanation: item.explanation ?? 'Revisa los apuntes del tema para ampliar esta respuesta.',
              source: (item.source as QuestionSource) ?? packSource ?? 'teoria',
              year: item.year,
              tags: item.tags,
              packFile,
            });
          });
        } catch {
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
    questions,
    exercises,
  };
}
