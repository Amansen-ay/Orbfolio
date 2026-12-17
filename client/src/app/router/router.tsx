import { createBrowserRouter } from "react-router-dom";
import { HomePage } from "@/pages/Home/HomePage";
import { LoginPage } from "@/pages/Login/LoginPage";
import { RegisterPage } from '@/pages/Register/RegisterPage';
import { PageNotFound } from '@/pages/NotFound/NotFoundPage';
import { WelcomePage } from "@/pages/onboarding/WelcomePage";
import { DisplayNamePage } from "@/pages/onboarding/DisplayNamePage";
import { UsernamePage } from '@/pages/onboarding/UsernamePage';
import { AvatarPage } from '@/pages/onboarding/AvatarPage';
import { BioPage } from '@/pages/onboarding/BioPage';
import { LocationPage } from '@/pages/onboarding/LocationPage';
import { BirthdayPage } from '@/pages/onboarding/BirthdayPage'
import { OnboardingCompletePage } from '@/pages/onboardingComplete/OnboardingCompletePage';
import { ProfilePreviewPage } from "@/pages/ProfilePreview/ProfilePreviewPage";
import { ProtectedRoute } from "@/features/auth/ui/ProtectedRoute";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import {MyLinksPage} from '@/pages/myLinksPage/MyLinksPage';
import {AppearancePage} from '@/pages/appearance/AppearancePage';
import { PageLayoutPage } from '@/pages/appearance/PageLayoutPage';
import {TemplatesPage} from '@/pages/templates/TemplatesPage';
import { ComingSoonPage } from '@/pages/comingSoon/ComingSoonPage';
import { AnalyticsPage } from '@/pages/analytics/AnalyticsPage';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { ContentPage } from '@/pages/content/ContentPage';
import { Globe, QrCode } from "lucide-react";
import { AppLayout } from '@/app/layouts/AppLayout';
import { PublicProfilePage } from '@/pages/PublicProfile/PublicProfilePage';
import { BlockGalleryPage } from '@/pages/dev/BlockGalleryPage';


export const router = createBrowserRouter([
    {
        path: "/",
        element: <HomePage />,
    },
    {
        path: "/login",
        element: <LoginPage />,
    },
    {
        path: "/register",
        element: <RegisterPage />,
    },
    {
        path: "/onboarding/welcome",
        element: (
            <ProtectedRoute>
                <WelcomePage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/displayname",
        element: (
            <ProtectedRoute>
                <DisplayNamePage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/username",
        element: (
            <ProtectedRoute>
                <UsernamePage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/avatar",
        element: (
            <ProtectedRoute>
                <AvatarPage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/bio",
        element: (
            <ProtectedRoute>
                <BioPage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/location",
        element: (
            <ProtectedRoute>
                <LocationPage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/dateofbirth",
        element: (
            <ProtectedRoute>
                <BirthdayPage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/onboarding/finished",
        element: (
            <ProtectedRoute>
                <OnboardingCompletePage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/preview",
        element: (
            <ProtectedRoute>
                <ProfilePreviewPage />
            </ProtectedRoute>
        ),
    },
    // Development only: every block type in every template (left out of production builds).
    ...(import.meta.env.DEV ? [{ path: "/dev/blocks", element: <BlockGalleryPage /> }] : []),
    {
        // Public profile, no login: orbfolio.app/ananya. Fixed paths like /login always win over this.
        path: "/:username",
        element: <PublicProfilePage />,
    },
    {
        path: "*",
        element: <PageNotFound />,
    },
    {
        // Signed-in app pages share one layout (sidebar + top bar) via <Outlet />.
        // Logged-out visitors are sent to /login instead of seeing an empty dashboard.
        element: (
            <ProtectedRoute>
                <AppLayout />
            </ProtectedRoute>
        ),
        children: [
            { path: "/dashboard", element: <DashboardPage /> },
            { path: "/mylinks", element: <MyLinksPage /> },
            { path: "/content", element: <ContentPage /> },
            { path: "/templates", element: <TemplatesPage /> },
            { path: "/appearance", element: <AppearancePage /> },
            { path: "/appearance/layout", element: <PageLayoutPage /> },
            { path: "/profile", element: <ProfilePage /> },
            { path: "/analytics", element: <AnalyticsPage /> },
            { path: "/settings", element: <SettingsPage /> },
            // Linked from the dashboard and sidebar; not built yet.
            {
                path: "/domains",
                element: <ComingSoonPage icon={Globe} title="Custom domains" description="Soon you'll be able to connect your own domain, like yourname.com, to your Orbfolio page." />,
            },
            {
                path: "/qr",
                element: <ComingSoonPage icon={QrCode} title="QR code" description="Soon you'll get a QR code for your page to put on posters, cards and slides." />,
            },
        ],
    },
]);