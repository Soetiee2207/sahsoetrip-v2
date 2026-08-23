import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { listTrips, createTrip } from '@/db/repositories/trip.repository';
import { createTripSchema } from '@/lib/domain/trip.service';
import { z } from 'zod';
import { TripDomainError } from '@/db/repositories/trip.repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const trips = await listTrips(coupleId);
    return NextResponse.json({ trips });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { couple } = await requireCurrentCouple();
    const coupleId = couple.id;
    const body = await req.json();
    
    const parsedData = createTripSchema.parse(body);
    
    const tripId = await createTrip(coupleId, parsedData);
    
    return NextResponse.json({ id: tripId }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.format() }, { status: 400 });
    }
    if (error instanceof TripDomainError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Create trip error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
