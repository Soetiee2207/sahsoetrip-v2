import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { getTripById, updateTrip, deleteTrip, TripDomainError } from '@/db/repositories/trip.repository';
import { updateTripSchema } from '@/lib/domain/trip.service';
import { InvalidTripStateTransitionError } from '@/lib/domain/trip-status';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const { id } = await params;
    
    const result = await getTripById(coupleId, id);
    if (!result) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    
    return NextResponse.json(result);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const { id } = await params;
    const body = await req.json();
    
    const parsedData = updateTripSchema.parse(body);
    
    await updateTrip(coupleId, id, parsedData);
    
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.format() }, { status: 400 });
    }
    if (error instanceof InvalidTripStateTransitionError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof TripDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Update trip error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const { id } = await params;
    
    await deleteTrip(coupleId, id);
    
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof TripDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 409 }); // Conflict for foreign key
    }
    console.error('Delete trip error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
