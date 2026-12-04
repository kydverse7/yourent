import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getLiveSnapshot } from '@/services/siteStatsService';

/* Visiteurs du site en ce moment, pour le bandeau « En direct » de la page Statistiques (gérant seulement). */

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  if (session.user.role !== 'admin') return NextResponse.json({ error: 'Accès interdit' }, { status: 403 });

  try {
    const data = await getLiveSnapshot(new Date());
    return NextResponse.json({ data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[statistiques] lecture en direct impossible', error);
    return NextResponse.json({ error: 'Lecture impossible' }, { status: 500 });
  }
}
