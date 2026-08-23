import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { reorderDestinations, TripDomainError } from '@/db/repositories/trip.repository';
import { reorderDestinationsSchema } from '@/lib/domain/trip.service';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const { id } = await params;
    const body = await req.json();
    
    const parsedData = reorderDestinationsSchema.parse(body);
    
    await reorderDestinations(coupleId, id, parsedData.orderedDestinationIds);
    
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.format() }, { status: 400 });
    }
    if (error instanceof TripDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Reorder destinations error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
