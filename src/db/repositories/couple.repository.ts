import { eq } from 'drizzle-orm';
import { db } from '../index';
import { couples, coupleMembers, users } from '../schema';

/**
 * Resolves the active Couple for a given user.
 * This ensures users can only access the couple they belong to.
 */
export async function getCurrentCouple(userId: string) {
  const memberships = await db.select({
    couple: couples,
    role: coupleMembers.role,
  })
  .from(coupleMembers)
  .innerJoin(couples, eq(coupleMembers.coupleId, couples.id))
  .where(eq(coupleMembers.userId, userId))
  .limit(1);

  if (memberships.length === 0) {
    return null;
  }

  return memberships[0].couple;
}

/**
 * Retrieves all members of a specific couple.
 */
export async function getCoupleMembers(coupleId: string) {
  const members = await db.select({
    userId: coupleMembers.userId,
    name: users.name,
    email: users.email,
    role: coupleMembers.role,
  })
  .from(coupleMembers)
  .innerJoin(users, eq(coupleMembers.userId, users.id))
  .where(eq(coupleMembers.coupleId, coupleId));

  return members;
}
