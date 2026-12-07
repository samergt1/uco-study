import { Suspense } from 'react';
import { loadStudyRepository } from '@/lib/content-loader';
import { TestsClient } from '@/components/TestsClient';

export default function TestsPage() {
  const repository = loadStudyRepository();
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Cargando tests...</div>}>
      <TestsClient repository={repository} />
    </Suspense>
  );
}
