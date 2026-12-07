import { Suspense } from 'react';
import { loadStudyRepository } from '@/lib/content-loader';
import { ApuntesClient } from '@/components/ApuntesClient';

export default function ApuntesPage() {
  const repository = loadStudyRepository();
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Cargando apuntes...</div>}>
      <ApuntesClient repository={repository} />
    </Suspense>
  );
}
