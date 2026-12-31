import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { SiarisaAlertProvider } from '@/components/siarisa-alert';
import { GlobalRequestLoader } from '@/components/global-request-loader';
import { LoadingScreen } from '@/components/LoadingScreen';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'auth/login':
            case name === 'auth/ppdb-login':
            case name === 'auth/register':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                <SiarisaAlertProvider>
                    <LoadingScreen />
                    {app}
                    <Toaster />
                    <GlobalRequestLoader />
                </SiarisaAlertProvider>
            </TooltipProvider>
        );
    },
    progress: {
        color: '#D2F442',
    },
});

// This will set light / dark mode on load...
initializeTheme();
