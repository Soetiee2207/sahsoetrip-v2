import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { deleteDestination, TripDomainError } from '@/db/repositories/trip.repository';

export const dynamic = 'force-dynamic';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string, destinationId: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const { id, destinationId } = await params;
    
    await deleteDestination(coupleId, id, destinationId);
    
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof TripDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Delete destination error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
