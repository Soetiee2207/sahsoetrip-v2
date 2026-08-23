
import { requireCurrentCouple } from '@/lib/authorization';
import { getProvinceJourneyStates } from '@/db/repositories/journey.repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { couple } = await requireCurrentCouple();
    
    const states = await getProvinceJourneyStates(couple.id);
    
    return Response.json({ provinces: states });
  } catch (error) {
    console.error('Failed to fetch journey states:', error);
    
    // requireCurrentCouple will throw if unauthenticated or unauthorized
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return new Response(error.message, { status: 401 });
    }
    
    return new Response('Internal Server Error', { status: 500 });
  }
}
