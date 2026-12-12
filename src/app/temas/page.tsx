import { Suspense } from 'react';
import { loadStudyRepository } from '@/lib/content-loader';
import { TemasClient } from '@/components/TemasClient';

export default function TemasPage() {
  const repository = loadStudyRepository();
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Cargando temas...</div>}>
      <TemasClient repository={repository} />
    </Suspense>
  );
}
