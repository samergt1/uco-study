import { Suspense } from 'react';
import { loadStudyRepository } from '@/lib/content-loader';
import { EditorClient } from '@/components/EditorClient';

export default function EditorPage() {
  const repository = loadStudyRepository();
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Cargando editor...</div>}>
      <EditorClient repository={repository} />
    </Suspense>
  );
}
