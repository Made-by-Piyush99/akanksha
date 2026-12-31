import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  Images,
  Mail,
  Gamepad2,
  Palette,
  Music,
  Sparkles,
  BellRing,
  Lock,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import { AdminLogin } from '../components/admin/AdminLogin';
import { OverviewTab } from '../components/admin/OverviewTab';
import { BirthdayDetailsTab } from '../components/admin/BirthdayDetailsTab';
import { GalleryManagerTab } from '../components/admin/GalleryManagerTab';
import { LetterSurpriseTab } from '../components/admin/LetterSurpriseTab';
import { GamesWishesTab } from '../components/admin/GamesWishesTab';
import { AnimationsMediaTab } from '../components/admin/AnimationsMediaTab';
import { NotificationsNotesTab } from '../components/admin/NotificationsNotesTab';
import { KawaiiFunTab } from '../components/admin/KawaiiFunTab';
import { ThemeSettingsTab } from '../components/admin/ThemeSettingsTab';
import { MusicSettingsTab } from '../components/admin/MusicSettingsTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'details', label: 'Birthday Details', icon: UserCheck },
  { id: 'gallery', label: 'Gallery Manager', icon: Images },
  { id: 'letter', label: 'Letter & Surprise', icon: Mail },
  { id: 'animations', label: 'Animations, GIFs & Welcome', icon: Sparkles },
  { id: 'kawaii', label: 'Lock Screen & Fun', icon: Lock },
  { id: 'app', label: 'App Alerts & Notes', icon: BellRing },
  { id: 'games', label: 'Games, Wishes & Security', icon: Gamepad2 },
  { id: 'theme', label: 'Theme Settings', icon: Palette },
  { id: 'music', label: 'Music & MP3', icon: Music },
];

export function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);

  const notify = (type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const loadDashboardData = async () => {
    const data = await api.getAdminSettings();
    setSettings(data);
  };

  useEffect(() => {
    document.title = 'Admin Dashboard — Birthday Surprise';
    let mounted = true;

    async function init() {
      try {
        const [setup, session] = await Promise.all([
          api.getSetupStatus().catch(() => ({ hasAdmin: true })),
          api.getSession().catch(() => null),
        ]);
        if (!mounted) return;
        setHasAdmin(Boolean(setup?.hasAdmin));
        if (session?.authenticated) {
          setAdminUser(session.admin);
          await loadDashboardData();
        }
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, []);

  const handleLoggedIn = async (user) => {
    setAdminUser(user);
    setHasAdmin(true);
    await loadDashboardData();
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setAdminUser(null);
    setSettings(null);
  };

  const handleSettingsUpdated = (updatedSettings) => {
    setSettings((prev) => ({
      ...updatedSettings,
      photos: prev?.photos || [],
      quizQuestions: prev?.quizQuestions || [],
      wishes: prev?.wishes || [],
      specialReasons: prev?.specialReasons || [],
      notifications: prev?.notifications || [],
      notes: prev?.notes || [],
    }));
  };

  const handleNotificationsChanged = (nextNotifications) => {
    setSettings((prev) => (prev ? { ...prev, notifications: nextNotifications } : prev));
  };

  const handleNotesChanged = (nextNotes) => {
    setSettings((prev) => (prev ? { ...prev, notes: nextNotes } : prev));
  };

  const handleReasonsChanged = (nextReasons) => {
    setSettings((prev) => (prev ? { ...prev, specialReasons: nextReasons } : prev));
  };

  const handlePhotosChanged = (nextPhotos) => {
    setSettings((prev) => (prev ? { ...prev, photos: nextPhotos } : prev));
  };

  const handleQuizChanged = (nextQuiz) => {
    setSettings((prev) => (prev ? { ...prev, quizQuestions: nextQuiz } : prev));
  };

  const handleWishesChanged = (nextWishes) => {
    setSettings((prev) => (prev ? { ...prev, wishes: nextWishes } : prev));
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#fdf8f5] text-[#6c5a5f]">
        Loading admin dashboard...
      </div>
    );
  }

  if (!adminUser || !settings) {
    return <AdminLogin hasAdmin={hasAdmin} onLoggedIn={handleLoggedIn} />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#f9f5ef] text-[#1c1614]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1c1614]/15 bg-[#f9f5ef]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h1 className="font-display truncate text-xl font-medium italic sm:text-2xl">
              Editorial Admin Desk
            </h1>
            <p className="editorial-label text-[10px] text-[#665852]">
              Signed in as {adminUser.username}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 border border-[#1c1614]/20 bg-[#fcfaf6] px-3.5 py-2 editorial-label text-[10px] text-[#1c1614] transition hover:border-[#9b2c35]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#9b2c35]" />
              <span className="hidden sm:inline">Preview Issue</span>
              <span className="sm:hidden">Preview</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border border-[#1c1614]/20 px-3.5 py-2 editorial-label text-[10px] text-[#665852] transition hover:border-[#9b2c35] hover:text-[#9b2c35]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[240px_1fr]">
        {/* Navigation */}
        <nav
          aria-label="Admin sections"
          className="flex snap-x gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-3 border px-4 py-3 text-left text-xs font-medium tracking-wide transition ${
                  active
                    ? 'border-[#1c1614] bg-[#1c1614] text-[#f9f5ef]'
                    : 'border-[#1c1614]/12 bg-[#fcfaf6] text-[#1c1614] hover:border-[#9b2c35]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Panel */}
        <main className="min-w-0">
          {toast && (
            <div
              role="status"
              className={`mb-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
                toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab settings={settings} onSelectTab={setActiveTab} />
          )}
          {activeTab === 'details' && (
            <BirthdayDetailsTab
              settings={settings}
              onUpdated={handleSettingsUpdated}
              notify={notify}
            />
          )}
          {activeTab === 'gallery' && (
            <GalleryManagerTab
              photos={settings.photos}
              onPhotosChanged={handlePhotosChanged}
              notify={notify}
            />
          )}
          {activeTab === 'letter' && (
            <LetterSurpriseTab
              settings={settings}
              onUpdated={handleSettingsUpdated}
              notify={notify}
            />
          )}
          {activeTab === 'animations' && (
            <AnimationsMediaTab
              settings={settings}
              onUpdated={handleSettingsUpdated}
              notify={notify}
            />
          )}
          {activeTab === 'kawaii' && (
            <KawaiiFunTab
              settings={settings}
              onUpdated={handleSettingsUpdated}
              notify={notify}
            />
          )}
          {activeTab === 'app' && (
            <NotificationsNotesTab
              settings={settings}
              onNotificationsChanged={handleNotificationsChanged}
              onNotesChanged={handleNotesChanged}
              notify={notify}
            />
          )}
          {activeTab === 'games' && (
            <GamesWishesTab
              settings={settings}
              onSettingsUpdated={handleSettingsUpdated}
              onQuizChanged={handleQuizChanged}
              onWishesChanged={handleWishesChanged}
              onReasonsChanged={handleReasonsChanged}
              notify={notify}
            />
          )}
          {activeTab === 'theme' && (
            <ThemeSettingsTab
              settings={settings}
              onUpdated={handleSettingsUpdated}
              notify={notify}
            />
          )}
          {activeTab === 'music' && (
            <MusicSettingsTab
              settings={settings}
              onUpdated={handleSettingsUpdated}
              notify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
