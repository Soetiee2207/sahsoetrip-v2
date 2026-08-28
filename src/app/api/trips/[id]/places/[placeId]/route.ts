import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { removePlaceFromTrip, PlaceDomainError } from '@/db/repositories/place.repository';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; placeId: string }> }
) {
  try {
    const { couple } = await requireCurrentCouple();
    const { id, placeId } = await params;

    await removePlaceFromTrip(couple.id, id, placeId);

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof PlaceDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Remove trip place error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
