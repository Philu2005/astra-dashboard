import { Dashboard } from '@/pages/Dashboard';
import { Servers } from '@/pages/Servers';
import { LandingPage } from '@/pages/LandingPage';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { MiniLoader } from '@/components/ui/MiniLoader';
import { DocsPage } from '@/docs/DocsPage';
import SupportPage from '@/pages/SupportPage';
import TicketDetailPage from '@/pages/TicketDetailPage';
import AdminTicketsPage from '@/pages/admin/AdminTicketsPage';
import { UpdateManagerPage } from '@/pages/admin/UpdateManagerPage';
import { AdminAccessPage } from '@/pages/admin/AdminAccessPage';
import ProfilePage from '@/pages/ProfilePage';
import StatusPage from '@/pages/StatusPage';
import { UpdatesPage } from '@/pages/UpdatesPage';
import { UpdateDetailPage } from '@/pages/UpdateDetailPage';
import { ImpressumPage } from '@/pages/ImpressumPage';
import { DatenschutzPage } from '@/pages/DatenschutzPage';
import { NutzungsbedingungenPage } from '@/pages/NutzungsbedingungenPage';
import { useAuth } from '@/contexts/AuthContext';
import { ServerProvider } from '@/contexts/ServerContext';
import { CookieConsentBanner } from '@/components/consent/CookieConsentBanner';
import { CookieSettingsModal } from '@/components/consent/CookieSettingsModal';
import { apiClient } from '@/lib/api-client';
import { appConfig } from '@/lib/app-config';
import { useEffect, useRef, useState } from 'react';
import { createBrowserRouter, RouterProvider, Outlet, useLocation, useParams, Navigate } from 'react-router-dom';
import GlobalDashboardLayout from '@/layouts/GlobalDashboardLayout';
import ServerLayout from '@/layouts/ServerLayout';
import ServerSettingsPage from '@/pages/server/ServerSettingsPage';
import ModuleOverview from '@/pages/server/modules/ModuleOverview';
import ModuleLayout from '@/layouts/modules/ModuleLayout';
import AutomodPage from '@/pages/server/modules/moderation/AutomodPage';
import WarningsPage from '@/pages/server/modules/moderation/WarningsPage';
import ModlogPage from '@/pages/server/modules/moderation/ModlogPage';
import AutomodOverviewPage from '@/pages/server/modules/moderation/AutomodOverviewPage';
import AutoReactPage from '@/pages/server/modules/moderation/AutoReactPage';
import AutoReactOverviewPage from '@/pages/server/modules/moderation/AutoReactOverviewPage';
import TempVoicePage from '@/pages/server/modules/TempVoicePage';
import TempVoiceOverviewPage from '@/pages/server/modules/tempvoice/TempVoiceOverviewPage';
import CountingPage from '@/pages/server/modules/CountingPage';
import CountingOverviewPage from '@/pages/server/modules/counting/CountingOverviewPage';
import TagsPage from '@/pages/server/modules/TagsPage';
import TagsOverviewPage from '@/pages/server/modules/tags/TagsOverviewPage';
import BirthdayPage from '@/pages/server/modules/BirthdayPage';
import BirthdayOverviewPage from '@/pages/server/modules/birthday/BirthdayOverviewPage';
import GoalsPage from '@/pages/server/modules/GoalsPage';
import GoalsOverviewPage from '@/pages/server/modules/goals/GoalsOverviewPage';
import WelcomeLeavePage from '@/pages/server/modules/WelcomeLeavePage';
import WLOverviewPage from '@/pages/server/modules/welcome/WLOverviewPage';
import GiveawaysPage from '@/pages/server/modules/GiveawaysPage';
import GiveawaysOverviewPage from '@/pages/server/modules/giveaways/GiveawaysOverviewPage';
import BackupsPage from '@/pages/server/modules/BackupsPage';
import BackupsOverviewPage from '@/pages/server/modules/backups/BackupsOverviewPage';
import BackupsImportExportPage from '@/pages/server/modules/backups/BackupsImportExportPage';
import BackupsDetailPage from '@/pages/server/modules/backups/BackupsDetailPage';
import NotifierPage from '@/pages/server/modules/NotifierPage';
import NotifierOverviewPage from '@/pages/server/modules/notifier/NotifierOverviewPage';
import ServerLogs from '@/pages/server/ServerLogs.tsx';
import ServerStats from '@/pages/server/ServerStats.tsx';
import TicketConfigPage from '@/pages/server/modules/tickets/TicketConfigPage';
import TicketPanelsPage from '@/pages/server/modules/tickets/TicketPanelsPage';
import TicketOpenPage from '@/pages/server/modules/tickets/TicketOpenPage';
import TicketLogPage from '@/pages/server/modules/tickets/TicketLogPage';
import TicketOverviewPage from '@/pages/server/modules/tickets/TicketOverviewPage';
import RolesModulePage from '@/pages/server/modules/roles/RolesModulePage';
import { AutoroleTab } from '@/pages/server/modules/roles/AutoroleTab';
import { ReactionRolesTab } from '@/pages/server/modules/roles/ReactionRolesTab';
import { Loader2 } from 'lucide-react';
// Dev-only preview page for module UI (guarded by import.meta.env.DEV in routes)
// Dev-Modulvorschau wurde entfernt – keine Import mehr

// --- Route Elements to preserve previous behaviors ---
const RequireAuth: React.FC<{ children: React.ReactNode; message: 'dashboard' | 'servers' }> = ({ children, message }) => {
  const { authenticated, loading, error, status, login } = useAuth();
  const location = useLocation();
  const loginStartedRef = useRef(false);

  useEffect(() => {
    if (location.pathname !== '/login') {
      loginStartedRef.current = false;
    }
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070912] text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_8%,rgba(75,70,200,0.28)_0%,rgba(75,70,200,0)_38%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_14%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_30%)]" />
        </div>
        <div className="relative z-10">
          <div className="rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-10 shadow-astra text-center">
            <MiniLoader label="Deine Sitzung wird überprüft…" />
          </div>
        </div>
      </div>
    );
  }
  if (!authenticated) {
    if (message === 'dashboard') {
      return (
        <StaticInfoPage
          title="Nicht angemeldet"
          description="Du musst dich anmelden, um auf das Dashboard zuzugreifen."
          showHomeActions
        />
      );
    }
    return (
      <StaticInfoPage
        title="Nicht angemeldet"
        description="Du musst dich anmelden, um auf die Serverliste zuzugreifen."
        showHomeActions
      />
    );
  }
  return <>{children}</>;
};

const AuthCallbackPage: React.FC = () => {
  const exchangeStartedRef = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) {
      window.location.replace('/login?error=token_exchange_failed');
      return;
    }
    if (exchangeStartedRef.current) return;
    exchangeStartedRef.current = true;
    apiClient
      .post('/auth/exchange', { token })
      .then(async (res) => {
        if (res.ok) {
          window.location.replace('/servers');
        } else {
          window.location.replace('/login?error=token_exchange_failed');
        }
      })
      .catch(() => {
        window.location.replace('/login?error=token_exchange_failed');
      });
  }, []);
  return (
    <div className="min-h-screen bg-[#070912] text-white flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_8%,rgba(75,70,200,0.28)_0%,rgba(75,70,200,0)_38%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_14%,rgba(125,227,255,0.2)_0%,rgba(125,227,255,0)_30%)]" />
      </div>
      <div className="relative z-10">
        <div className="rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-10 shadow-astra text-center">
          <MiniLoader label="Anmeldung wird abgeschlossen…" />
        </div>
      </div>
    </div>
  );
};

const LoginRedirectPage: React.FC = () => {
  const { authenticated, loading, error, status, login } = useAuth();
  useEffect(() => {
    if (loading) return;
    if (authenticated) {
      window.location.replace('/servers');
      return;
    }
    if (!error) {
      login();
    }
  }, [authenticated, loading, error, login]);

  if (error) {
    return <StaticInfoPage title="Login-Fehler" description={error} showHomeActions />;
  }
  if (status === 'unauthenticated') {
    return (
      <StaticInfoPage
        title="Anmeldung wird gestartet..."
        description="Du wirst zu Discord weitergeleitet. Falls nichts passiert, starte die Anmeldung erneut über die Homepage."
        showHomeActions
      />
    );
  }
  return <StaticInfoPage title="Anmeldung läuft..." description="Du wirst zu Discord weitergeleitet." />;
};

const InviteRedirectPage: React.FC = () => {
  useEffect(() => {
    if (appConfig.botInviteUrl) {
      window.location.replace(appConfig.botInviteUrl);
    }
  }, []);
  return <StaticInfoPage title="Weiterleitung..." description="Du wirst zur Discord-Einladung weitergeleitet." />;
};

// Wrapper to reproduce ServerProvider usage on specific routes when authenticated
const WithServerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authenticated } = useAuth();
  if (!authenticated) return <>{children}</>;
  return <ServerProvider>{children}</ServerProvider>;
};

// Ticket detail element with ID parsing like before (declare before router usage)
function TicketDetailRoute() {
  const params = useParams();
  const id = Number(params.id);
  if (!Number.isFinite(id)) {
    return (
      <StaticInfoPage
        title="Ungültige Ticket-ID"
        description="Die angeforderte Ticket-ID ist ungültig."
        showHomeActions
      />
    );
  }
  return <TicketDetailPage ticketId={id} />;
}

const GlobalLayoutOutlet: React.FC = () => (
  <GlobalDashboardLayout>
    <Outlet />
  </GlobalDashboardLayout>
);

import { SidebarProvider } from '@/contexts/SidebarContext';
import LevelsOverviewPage from '@/pages/server/modules/levels/LevelsOverviewPage';
import LevelsSettingsPage from '@/pages/server/modules/levels/LevelsSettingsPage';
import LevelsRolesPage from '@/pages/server/modules/levels/LevelsRolesPage';

const RolesTabWrapper: React.FC<{ tab: 'autorole' | 'reactionroles' }> = ({ tab }) => {
  const { guildId } = useParams<{ guildId: string }>();
  const { user } = useAuth();

  if (!guildId || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  if (tab === 'autorole') {
    return <AutoroleTab guildId={guildId} userId={user.id} />;
  }

  return <ReactionRolesTab guildId={guildId} userId={user.id} />;
};

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <WithServerProvider>
        <SidebarProvider>
          <Outlet />
        </SidebarProvider>
      </WithServerProvider>
    ),
    children: [
      {
        path: '/',
        element: <LandingPage />,
        errorElement: (
          <StaticInfoPage
            title="Seite nicht gefunden"
            description="Die gewünschte Seite existiert nicht. Nutze die Homepage oder das Dashboard."
            showHomeActions
          />
        ),
      },
      {
        path: '/',
        element: (
          <GlobalLayoutOutlet />
        ),
        children: [
          {
            path: 'dashboard',
            element: <Navigate to="/servers" replace />,
          },
          {
            path: 'dashboard/status',
            element: (
              <RequireAuth message="dashboard">
                <StatusPage />
              </RequireAuth>
            ),
          },
          {
            path: 'dashboard/docs',
            element: (
              <RequireAuth message="dashboard">
                <DocsPage />
              </RequireAuth>
            ),
          },
          {
            path: 'servers',
            element: (
              <RequireAuth message="servers">
                <Servers />
              </RequireAuth>
            ),
          },
          {
            path: 'support',
            element: <SupportPage />,
          },
          {
            path: 'dashboard/tickets',
            element: <AdminTicketsPage />,
          },
          {
            path: 'dashboard/updates/manage',
            element: <UpdateManagerPage />,
          },
          {
            path: 'dashboard/admin-access',
            element: <AdminAccessPage />,
          },
          {
            path: 'dashboard/profile',
            element: (
              <RequireAuth message="dashboard">
                <ProfilePage />
              </RequireAuth>
            ),
          },
        ],
      },
      { path: '/docs', element: <DocsPage /> },
      { path: '/status', element: <StatusPage /> },
      { path: '/updates', element: <UpdatesPage /> },
      { path: '/updates/:id', element: <UpdateDetailPage /> },
      { path: '/impressum', element: <ImpressumPage /> },
      { path: '/datenschutz', element: <DatenschutzPage /> },
      { path: '/nutzungsbedingungen', element: <NutzungsbedingungenPage /> },
      { path: '/login', element: <LoginRedirectPage /> },
      { path: '/auth/callback', element: <AuthCallbackPage /> },
      { path: '/invite', element: <InviteRedirectPage /> },
      // --- Serverbereich: Eigenständiges Layout und verschachtelte Routen ---
      {
        path: '/servers/:guildId',
        element: (
          <RequireAuth message="servers">
            <ServerLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'settings', element: <ServerSettingsPage /> },
          { path: 'modules', element: <ModuleOverview /> },
          {
            path: 'modules/moderation',
            element: <ModuleLayout moduleKey="moderation" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <AutomodOverviewPage /> },
              { path: 'autoreact-overview', element: <AutoReactOverviewPage /> },
              { path: 'automod', element: <AutomodPage /> },
              { path: 'autoreact', element: <AutoReactPage /> },
              { path: 'warnings', element: <WarningsPage /> },
              { path: 'modlog', element: <ModlogPage /> },
            ],
          },
          {
            path: 'modules/tickets',
            element: <ModuleLayout moduleKey="tickets" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <TicketOverviewPage /> },
              { path: 'config', element: <TicketConfigPage /> },
              { path: 'panels', element: <TicketPanelsPage /> },
              { path: 'open', element: <TicketOpenPage /> },
              { path: 'log', element: <TicketLogPage /> },
            ],
          },
          {
            path: 'modules/levels',
            element: <ModuleLayout moduleKey="levels" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <LevelsOverviewPage /> },
              { path: 'settings', element: <LevelsSettingsPage /> },
              { path: 'roles', element: <LevelsRolesPage /> },
            ],
          },
          {
            path: 'modules/roles',
            element: <ModuleLayout moduleKey="roles" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <RolesModulePage /> },
              { path: 'autorole', element: <RolesTabWrapper tab="autorole" /> },
              { path: 'reactionroles', element: <RolesTabWrapper tab="reactionroles" /> },
            ],
          },
          {
            path: 'modules/tempvoice',
            element: <ModuleLayout moduleKey="tempvoice" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <TempVoiceOverviewPage /> },
              { path: 'manage', element: <TempVoicePage /> },
            ],
          },
          {
            path: 'modules/counting',
            element: <ModuleLayout moduleKey="counting" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <CountingOverviewPage /> },
              { path: 'manage', element: <CountingPage /> },
            ],
          },
          {
            path: 'modules/tags',
            element: <ModuleLayout moduleKey="tags" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <TagsOverviewPage /> },
              { path: 'manage', element: <TagsPage /> },
            ],
          },
          {
            path: 'modules/birthday',
            element: <ModuleLayout moduleKey="birthday" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <BirthdayOverviewPage /> },
              { path: 'manage', element: <BirthdayPage /> },
            ],
          },
          {
            path: 'modules/goals',
            element: <ModuleLayout moduleKey="goals" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <GoalsOverviewPage /> },
              { path: 'manage', element: <GoalsPage /> },
            ],
          },
          {
            path: 'modules/welcome',
            element: <ModuleLayout moduleKey="welcome" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <WLOverviewPage /> },
              { path: 'manage', element: <WelcomeLeavePage /> },
            ],
          },
          {
            path: 'modules/giveaways',
            element: <ModuleLayout moduleKey="giveaways" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <GiveawaysOverviewPage /> },
              { path: 'manage', element: <GiveawaysPage /> },
            ],
          },
          {
            path: 'modules/backups',
            element: <ModuleLayout moduleKey="backups" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <BackupsOverviewPage /> },
              { path: 'manage', element: <BackupsPage /> },
              { path: 'detail/:code', element: <BackupsDetailPage /> },
              { path: 'import-export', element: <BackupsImportExportPage /> },
            ],
          },
          {
            path: 'modules/notifier',
            element: <ModuleLayout moduleKey="notifier" />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', element: <NotifierOverviewPage /> },
              { path: 'manage', element: <NotifierPage /> },
            ],
          },
          { path: 'logs', element: <ServerLogs /> },
          { path: 'stats', element: <ServerStats /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
      {
        path: '*',
        element: (
          <StaticInfoPage
            title="Seite nicht gefunden"
            description="Die gewünschte Seite existiert nicht. Nutze die Homepage oder das Dashboard."
            showHomeActions
          />
        ),
      },
    ],
  },
]);

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <CookieSettingsModal />
      <CookieConsentBanner />
    </>
  );
}

export default App;
