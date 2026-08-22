/**
 * Themes Configuration
 */
import { colors } from './tokens';

export const themes = {
  light: {
    background: colors.background.ice,
    foreground: colors.dark.navyInk,
    primary: colors.primary.soeBlue,
    primaryForeground: colors.background.softWhite,
    secondary: colors.secondary.softSky,
    secondaryForeground: colors.dark.deepOcean,
    accent: colors.accent.blush,
    accentForeground: colors.background.softWhite,
    muted: colors.secondary.mist,
    border: colors.secondary.softSky,
  }
} as const;
