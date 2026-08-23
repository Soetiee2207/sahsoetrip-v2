export type TripStatus = 'DRAFT' | 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

const VALID_TRANSITIONS: Record<TripStatus, Set<TripStatus>> = {
  DRAFT: new Set(['PLANNED', 'CANCELLED']),
  PLANNED: new Set(['IN_PROGRESS', 'DRAFT', 'CANCELLED']),
  IN_PROGRESS: new Set(['COMPLETED', 'CANCELLED']),
  COMPLETED: new Set(),
  CANCELLED: new Set(),
};

export class InvalidTripStateTransitionError extends Error {
  constructor(from: TripStatus, to: TripStatus) {
    super(`Invalid trip status transition from ${from} to ${to}`);
    this.name = 'InvalidTripStateTransitionError';
  }
}

/**
 * Validates if a transition from one state to another is allowed.
 * Throws InvalidTripStateTransitionError if invalid.
 */
export function validateTripStatusTransition(currentStatus: TripStatus, nextStatus: TripStatus): void {
  if (currentStatus === nextStatus) {
    return; // No-op transition is always valid
  }
  
  const allowedNextStates = VALID_TRANSITIONS[currentStatus];
  if (!allowedNextStates || !allowedNextStates.has(nextStatus)) {
    throw new InvalidTripStateTransitionError(currentStatus, nextStatus);
  }
}

/**
 * Validates if the given status is a valid initial state for a new Trip.
 */
export function validateInitialTripStatus(status: TripStatus): void {
  if (status !== 'DRAFT' && status !== 'PLANNED') {
    throw new Error(`Invalid initial trip status: ${status}. Must be DRAFT or PLANNED.`);
  }
}
