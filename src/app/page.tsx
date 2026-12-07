import { loadStudyRepository } from '@/lib/content-loader';
import { DashboardClient } from '@/components/DashboardClient';

export default function HomePage() {
  const repository = loadStudyRepository();
  return <DashboardClient repository={repository} />;
}
