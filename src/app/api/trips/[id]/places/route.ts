import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { attachPlaceToTrip, getTripPlaces, PlaceDomainError } from '@/db/repositories/place.repository';
import { attachPlaceToTripSchema } from '@/lib/domain/place.service';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const { id } = await params;

    const places = await getTripPlaces(couple.id, id);
    return NextResponse.json({ places });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof PlaceDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Get trip places error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const { id } = await params;
    const body = await req.json();

    const parsedData = attachPlaceToTripSchema.parse(body);
    const tripPlaceId = await attachPlaceToTrip(couple.id, id, parsedData);

    return NextResponse.json({ id: tripPlaceId }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.format() }, { status: 400 });
    }
    if (error instanceof PlaceDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Attach trip place error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
