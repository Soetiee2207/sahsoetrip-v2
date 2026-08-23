import { requireCurrentCouple } from '@/lib/authorization';
import { getProvinceJourneySummary } from '@/db/repositories/province-summary.repository';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { couple } = await requireCurrentCouple();
    const resolvedParams = await params;
    const code = resolvedParams.code;
    
    if (!code) {
      return new Response('Missing province code', { status: 400 });
    }

    const summary = await getProvinceJourneySummary(couple.id, code);

    if (!summary) {
      return new Response('Province not found', { status: 404 });
    }

    return Response.json(summary);
  } catch (error) {
    console.error('Failed to fetch province summary:', error);
    
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return new Response(error.message, { status: 401 });
    }
    
    return new Response('Internal Server Error', { status: 500 });
  }
}
