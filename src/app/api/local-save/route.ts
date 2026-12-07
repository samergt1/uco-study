import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      {
        saved: false,
        reason: 'readonly',
        message:
          'En producción (Vercel) el sistema de archivos es de solo lectura. Descarga el archivo generado o guárdalo en tu navegador.',
      },
      { status: 200 }
    );
  }

  try {
    const body = (await req.json()) as {
      kind: 'tests' | 'ejercicios' | 'apuntes';
      courseId: string;
      subjectId: string;
      fileName: string;
      content: string;
    };

    const safeCourse = body.courseId.replace(/[^a-z0-9-_]/gi, '');
    const safeSubject = body.subjectId.replace(/[^a-z0-9-_]/gi, '');
    const safeFile = body.fileName.replace(/[^a-z0-9-_.]/gi, '-');

    if (!safeCourse || !safeSubject || !safeFile) {
      return NextResponse.json({ saved: false, message: 'Ruta inválida' }, { status: 400 });
    }

    const targetDir = path.join(process.cwd(), 'content', safeCourse, safeSubject, body.kind);
    fs.mkdirSync(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, safeFile);
    fs.writeFileSync(targetPath, body.content, 'utf-8');

    return NextResponse.json({
      saved: true,
      relativePath: path.relative(process.cwd(), targetPath).replace(/\\/g, '/'),
    });
  } catch (err) {
    return NextResponse.json(
      { saved: false, message: err instanceof Error ? err.message : 'Error al guardar' },
      { status: 500 }
    );
  }
}
