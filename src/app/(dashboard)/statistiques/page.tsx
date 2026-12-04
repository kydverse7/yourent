import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { StatsScreen, type SearchParams } from './_components/StatsScreen';

export const metadata: Metadata = { title: 'Statistiques' };
export const dynamic = 'force-dynamic';

export default async function StatistiquesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await auth();
  if (!session) redirect('/login');
  /* Adresses IP et parcours des visiteurs : réservé au gérant (administrateur). */
  if (session.user.role !== 'admin') redirect('/dashboard');

  return <StatsScreen params={await searchParams} />;
}
