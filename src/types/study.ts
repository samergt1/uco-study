export type MaterialType = 'temario' | 'examen' | 'ejercicios' | 'resumen' | 'practica';

export type QuestionSource = 'examen' | 'teoria' | 'practica' | 'boletin';

export type ExerciseType = 'examen' | 'boletin' | 'codigo' | 'desarrollo';

export type Difficulty = 'facil' | 'media' | 'dificil';

/** Fiabilidad de las preguntas de test de una asignatura. */
export type TestTrust = 'verified' | 'current' | 'partial' | 'sparse';

export interface SubjectInfo {
  id: string;
  name: string;
  shortName: string;
  credits: number;
  semester: '1C' | '2C' | 'Anual' | 'Optativa';
  category: 'FB' | 'OB' | 'OP' | 'TFG';
  description: string;
  temas: string[];
  accentColor: string;
  /** Nivel de fiabilidad del banco de preguntas tipo test. */
  testTrust?: TestTrust;
  /** Nota explicativa sobre las preguntas de test de esta asignatura. */
  testNote?: string;
}

export interface CourseInfo {
  id: string;
  number: number;
  name: string;
  subtitle: string;
  subjects: SubjectInfo[];
}

export interface CurriculumData {
  degree: string;
  center: string;
  campus: string;
  university: string;
  courses: CourseInfo[];
}

export interface NoteDocument {
  id: string;
  slug: string;
  courseId: string;
  subjectId: string;
  title: string;
  type: MaterialType;
  tema: string;
  year?: string;
  convocatoria?: string;
  author?: string;
  content: string;
  sourceFile: string;
  kind: 'markdown';
  /** Imagen/PDF original del examen o apunte (ruta pública, p. ej. /materiales/...). */
  originalUrl?: string;
  originalKind?: 'image' | 'pdf' | 'file';
  originalFileName?: string;
}

export interface AttachmentFile {
  id: string;
  courseId: string;
  subjectId: string;
  title: string;
  type: MaterialType;
  /** Tema al que pertenece el archivo, si está organizado en carpetas por tema. */
  tema?: string;
  fileName: string;
  extension: string;
  publicUrl: string;
  sizeBytes: number;
}

export interface TestQuestion {
  id: string;
  courseId: string;
  subjectId: string;
  tema: string;
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: QuestionSource;
  year?: string;
  tags?: string[];
  packFile?: string;
}

export interface ExerciseItem {
  id: string;
  courseId: string;
  subjectId: string;
  tema: string;
  title: string;
  statement: string;
  code?: string;
  type: ExerciseType;
  difficulty: Difficulty;
  year?: string;
  hints: string[];
  quickAnswer?: string;
  solution: string;
  packFile?: string;
}

export interface StudyRepository {
  curriculum: CurriculumData;
  notes: NoteDocument[];
  attachments: AttachmentFile[];
  questions: TestQuestion[];
  exercises: ExerciseItem[];
}
