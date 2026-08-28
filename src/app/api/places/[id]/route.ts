import { NextResponse } from 'next/server';
import { requireCurrentCouple } from '@/lib/authorization';
import { getPlaceById, updatePlace, deletePlace, PlaceDomainError } from '@/db/repositories/place.repository';
import { updatePlaceSchema } from '@/lib/domain/place.service';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const { id } = await params;

    const place = await getPlaceById(couple.id, id);
    if (!place) {
      return NextResponse.json({ error: 'Place not found' }, { status: 404 });
    }

    return NextResponse.json({ place });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Get place error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const { id } = await params;
    const body = await req.json();

    const parsedData = updatePlaceSchema.parse(body);
    await updatePlace(couple.id, id, parsedData);

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation Error', details: error.format() }, { status: 400 });
    }
    if (error instanceof PlaceDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Place not found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Update place error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const { id } = await params;

    await deletePlace(couple.id, id);

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message.includes('UNAUTHORIZED') || error.message.includes('Unauthorized'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error instanceof PlaceDomainError) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'Place not found' }, { status: 404 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Delete place error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
