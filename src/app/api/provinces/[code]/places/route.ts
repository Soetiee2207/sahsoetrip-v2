import { requireCurrentCouple } from '@/lib/authorization';
import { getProvinceByCode } from '@/db/repositories/province.repository';
import { getPlacesByProvince } from '@/db/repositories/place.repository';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const resolvedParams = await params;
    const code = resolvedParams.code;

    if (!code) {
      return NextResponse.json({ error: 'Missing province code' }, { status: 400 });
    }

    const province = await getProvinceByCode(code);
    if (!province) {
      return NextResponse.json({ error: 'Province not found' }, { status: 404 });
    }

    const places = await getPlacesByProvince(couple.id, code);
    return NextResponse.json({ places });
  } catch (error) {
    console.error('Failed to fetch province places:', error);

    if (error instanceof Error && (error.message.includes('Unauthorized') || error.message === 'UNAUTHORIZED')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
