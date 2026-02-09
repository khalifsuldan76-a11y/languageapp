import { DarkTheme, type Theme } from '@react-navigation/native';

export const THEME = {
    light: {
        background: 'hsl(222 47% 11%)',
        foreground: 'hsl(210 40% 98%)',
        card: 'hsl(217 33% 17%)',
        cardForeground: 'hsl(210 40% 98%)',
        popover: 'hsl(217 33% 17%)',
        popoverForeground: 'hsl(210 40% 98%)',
        primary: 'hsl(217 91% 60%)',
        primaryForeground: 'hsl(222 47% 11%)',
        secondary: 'hsl(217 33% 17%)',
        secondaryForeground: 'hsl(210 40% 98%)',
        muted: 'hsl(217 33% 17%)',
        mutedForeground: 'hsl(215 20% 65%)',
        accent: 'hsl(160 84% 39%)',
        accentForeground: 'hsl(222 47% 11%)',
        destructive: 'hsl(0 84% 60%)',
        border: 'hsl(217 33% 24%)',
        input: 'hsl(217 33% 24%)',
        ring: 'hsl(217 91% 60%)',
        radius: '0.75rem',
    },
    dark: {
        background: 'hsl(222 47% 11%)',
        foreground: 'hsl(210 40% 98%)',
        card: 'hsl(217 33% 17%)',
        cardForeground: 'hsl(210 40% 98%)',
        popover: 'hsl(217 33% 17%)',
        popoverForeground: 'hsl(210 40% 98%)',
        primary: 'hsl(217 91% 60%)',
        primaryForeground: 'hsl(222 47% 11%)',
        secondary: 'hsl(217 33% 17%)',
        secondaryForeground: 'hsl(210 40% 98%)',
        muted: 'hsl(217 33% 17%)',
        mutedForeground: 'hsl(215 20% 65%)',
        accent: 'hsl(160 84% 39%)',
        accentForeground: 'hsl(222 47% 11%)',
        destructive: 'hsl(0 84% 60%)',
        border: 'hsl(217 33% 24%)',
        input: 'hsl(217 33% 24%)',
        ring: 'hsl(217 91% 60%)',
        radius: '0.75rem',
    },
};

const navThemeBase: Theme = {
    ...DarkTheme,
    colors: {
        background: THEME.dark.background,
        border: THEME.dark.border,
        card: THEME.dark.card,
        notification: THEME.dark.destructive,
        primary: THEME.dark.primary,
        text: THEME.dark.foreground,
    },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
    light: navThemeBase,
    dark: navThemeBase,
};
