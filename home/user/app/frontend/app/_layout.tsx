import '@/global.css';

import { NAV_THEME } from '@/lib/theme';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ErrorBoundary } from './error-boundary';

const queryClient = new QueryClient();

export default function RootLayout() {
    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider value={NAV_THEME.dark}>
                    <StatusBar style="light" />
                    <Stack screenOptions={{ headerShown: false }} />
                </ThemeProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}
