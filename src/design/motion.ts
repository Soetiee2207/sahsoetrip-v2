/**
 * Motion Tokens
 * Target durations for animation tiers
 */

export const motionTokens = {
  duration: {
    micro: 0.15, // 150ms (range: 120-220ms)
    ui: 0.35,    // 350ms (range: 250-450ms)
    cinematic: 0.8, // 800ms (range: 500-1000ms)
  },
  easing: {
    default: [0.25, 1, 0.5, 1], // ease-out cubic-bezier
    spring: { type: 'spring', stiffness: 200, damping: 20 },
  }
} as const;
