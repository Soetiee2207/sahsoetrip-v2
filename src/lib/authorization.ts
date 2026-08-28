import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { getCurrentCouple } from '../db/repositories/couple.repository';
import { redirect } from 'next/navigation';

/**
 * Resolves the current session and actively validates Couple membership.
 * Use this at the top of protected Server Components or API routes.
 */
export async function requireCurrentCouple() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.id) {
    throw new Error('UNAUTHORIZED');
  }

  const couple = await getCurrentCouple(session.user.id);

  if (!couple) {
    throw new Error('UNAUTHORIZED: You are not a member of any Couple.');
  }

  return {
    user: session.user,
    couple,
  };
}
