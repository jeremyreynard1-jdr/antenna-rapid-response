import Header from '@/components/Header';
import DashboardClient from '@/components/DashboardClient';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  return (
    <>
      <Header />
      <main>
        <DashboardClient />
      </main>
    </>
  );
}
