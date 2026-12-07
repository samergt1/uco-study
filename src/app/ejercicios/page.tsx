import { Suspense } from 'react';
import { loadStudyRepository } from '@/lib/content-loader';
import { EjerciciosClient } from '@/components/EjerciciosClient';

export default function EjerciciosPage() {
  const repository = loadStudyRepository();
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Cargando ejercicios...</div>}>
      <EjerciciosClient repository={repository} />
    </Suspense>
  );
}
