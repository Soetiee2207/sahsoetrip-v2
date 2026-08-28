import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { listPlaces, createPlace, PlaceDomainError } from '@/db/repositories/place.repository';
import { createPlaceSchema } from '@/lib/domain/place.service';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { couple } = await requireCurrentCouple();
    const { searchParams } = new URL(req.url);
    const provinceCode = searchParams.get('provinceCode') || undefined;

    const places = await listPlaces(couple.id, { provinceCode });
    return NextResponse.json({ places });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('List places error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { couple } = await requireCurrentCouple();
    const body = await req.json();

    const parsedData = createPlaceSchema.parse(body);
    const placeId = await createPlace(couple.id, parsedData);

    return NextResponse.json({ id: placeId }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.format() }, { status: 400 });
    }
    if (error instanceof PlaceDomainError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Create place error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
