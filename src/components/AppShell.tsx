import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Dialog as DialogPrimitive } from 'radix-ui';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  ShieldCheck,
  Sun,
  Trophy,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useUi } from '@/contexts/UiContext';
import { tryoutService } from '@/services/tryout.service';
import { getAvatarUrl } from '@/lib/format';
import { NotificationBell } from '@/components/NotificationBell';
import { BrandMark } from '@/components/BrandMark';
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';

interface AppShellProps {
  title?: string;
  headerRight?: React.ReactNode;
  hideMobileTopBar?: boolean;
  children: React.ReactNode;
}

export function AppShell({
  title = 'BelajarKita',
  headerRight,
  hideMobileTopBar = false,
  children,
}: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileMenuOpen,
    setMobileMenuOpen,
    openChatDrawer,
  } = useUi();

  const [progOpen, setProgOpen] = useState(true);

  const { data: programsData } = useQuery({
    queryKey: ['tryout-programs', 'sidebar'],
    queryFn: () => tryoutService.listPrograms({ page: 1, limit: 10 }),
    retry: false,
  });

  const programs = programsData?.data ?? [];

  const searchParams = new URLSearchParams(location.search);
  const activeTabParam = searchParams.get('tab');
  const activeProgramParam = searchParams.get('program');

  const isDashboardActive = location.pathname === '/dashboard';
  const isCatalogActive =
    (location.pathname === '/learn' &&
      (!activeTabParam ||
        activeTabParam === 'courses' ||
        activeTabParam === 'tryouts' ||
        activeTabParam === 'programs') &&
      !activeProgramParam) ||
    location.pathname.startsWith('/courses') ||
    location.pathname.startsWith('/tryouts');
  const isAttemptsActive =
    (location.pathname === '/learn' && activeTabParam === 'attempts') ||
    location.pathname.startsWith('/attempts');
  const isLeaderboardActive =
    location.pathname === '/learn' && activeTabParam === 'leaderboard';
  const isCommunityActive =
    location.pathname.startsWith('/community') ||
    location.pathname.startsWith('/discussions');
  const isWalletActive = location.pathname.startsWith('/wallet');
  const isProfileActive = location.pathname.startsWith('/profile');
  const isAdminActive = location.pathname.startsWith('/admin');

  const navItemClass = (active: boolean) =>
    cn(
      'flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      active
        ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
    );

  const mobileBottomItems = [
    {
      to: isAuthenticated ? '/dashboard' : '/',
      label: 'Beranda',
      icon: Home,
      active: isDashboardActive,
    },
    {
      to: '/learn',
      label: 'Kursus',
      icon: LayoutGrid,
      active:
        location.pathname.startsWith('/learn') ||
        location.pathname.startsWith('/courses') ||
        location.pathname.startsWith('/tryouts'),
    },
    {
      to: '/community',
      label: 'Diskusi',
      icon: MessageSquareText,
      active: isCommunityActive,
    },
    {
      to: isAuthenticated ? '/profile' : '/login',
      label: isAuthenticated ? 'Akun' : 'Masuk',
      icon: Settings,
      active: isProfileActive || isWalletActive,
    },
  ];

  const renderSidebarBody = (inMobileSheet = false) => (
    <div className="flex h-full flex-col justify-between overflow-y-auto overscroll-contain px-3.5 py-4">
      <div className="space-y-5">
        {/* Student Identity Card */}
        {isAuthenticated && user ? (
          <Link
            to="/profile"
            onClick={() => inMobileSheet && setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-2xl bg-[#F4F5FA] p-3 transition-colors duration-150 hover:bg-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-muted"
          >
            <img
              src={getAvatarUrl(
                user.profile?.avatarUrl,
                user.profile?.fullName || user.username,
              )}
              alt={user.profile?.fullName || user.username}
              width={38}
              height={38}
              className="h-9.5 w-9.5 shrink-0 rounded-full bg-card object-cover ring-1 ring-border"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-bold text-foreground">
                {user.profile?.fullName || user.username}
              </p>
              <p className="truncate text-[11.5px] text-muted-foreground">
                {user.profile?.gradeLevel ||
                  (isAdmin ? 'Mentor Akademik' : 'Pelajar BelajarKita')}
              </p>
            </div>
          </Link>
        ) : (
          <div className="rounded-2xl bg-[#8044FF] p-4 text-white">
            <p className="font-display text-sm font-extrabold">
              Simpan Progresmu
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/85">
              Masuk akun untuk menandai bab selesai dan ikut simulasi CBT.
            </p>
            <Link
              to="/login"
              onClick={() => inMobileSheet && setMobileMenuOpen(false)}
              className="mt-3 inline-flex min-h-[36px] w-full items-center justify-center rounded-xl bg-white px-3 text-xs font-extrabold text-[#000000] hover:bg-[#F4F5FA]"
            >
              Masuk Akun
            </Link>
          </div>
        )}

        {/* Primary Study Group */}
        <div>
          <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wide text-muted-foreground">
            Ruang Belajar
          </p>
          <nav aria-label="Menu ruang belajar" className="flex flex-col gap-1">
            {isAuthenticated && (
              <Link
                to="/dashboard"
                onClick={() => inMobileSheet && setMobileMenuOpen(false)}
                aria-current={isDashboardActive ? 'page' : undefined}
                className={navItemClass(isDashboardActive)}
              >
                <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Kursus Saya</span>
              </Link>
            )}
            <Link
              to="/learn"
              onClick={() => inMobileSheet && setMobileMenuOpen(false)}
              aria-current={isCatalogActive ? 'page' : undefined}
              className={navItemClass(isCatalogActive)}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Katalog &amp; Tryout</span>
            </Link>
            <Link
              to="/learn?tab=attempts"
              onClick={() => inMobileSheet && setMobileMenuOpen(false)}
              aria-current={isAttemptsActive ? 'page' : undefined}
              className={navItemClass(isAttemptsActive)}
            >
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Riwayat Skor CBT</span>
            </Link>
            <Link
              to="/learn?tab=leaderboard"
              onClick={() => inMobileSheet && setMobileMenuOpen(false)}
              aria-current={isLeaderboardActive ? 'page' : undefined}
              className={navItemClass(isLeaderboardActive)}
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Papan Peringkat</span>
            </Link>
          </nav>
        </div>

        {/* Learning Programs (Jalur Seleksi) */}
        <div>
          <div className="flex h-8 items-center justify-between px-3">
            <button
              type="button"
              onClick={() => setProgOpen((p) => !p)}
              aria-expanded={progOpen}
              className="flex flex-1 items-center justify-between rounded-lg py-1 text-left text-[11px] font-bold tracking-wide text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Jalur Seleksi</span>
              {progOpen ? (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            {isAdmin && (
              <Link
                to="/admin?tab=tryouts"
                title="Kelola Jalur Seleksi"
                aria-label="Kelola Jalur Seleksi"
                onClick={() => inMobileSheet && setMobileMenuOpen(false)}
                className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {progOpen && (
            <div className="mt-1 flex flex-col gap-1">
              {programs.length === 0 ? (
                <p className="px-3 py-1.5 text-xs text-muted-foreground">
                  Jalur program belum dimuat
                </p>
              ) : (
                programs.map((prog, idx) => {
                  const isActiveProg = activeProgramParam === String(prog.id);
                  const markerColors = [
                    'bg-[#8044FF]',
                    'bg-[#A0FF83] ring-1 ring-black/20',
                    'bg-[#ED9AFF] ring-1 ring-black/20',
                  ];
                  return (
                    <Link
                      key={prog.id}
                      to={`/learn?tab=tryouts&program=${prog.id}`}
                      onClick={() => inMobileSheet && setMobileMenuOpen(false)}
                      aria-current={isActiveProg ? 'page' : undefined}
                      className={navItemClass(isActiveProg)}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2.5 w-2.5 shrink-0 rounded-full',
                          markerColors[idx % markerColors.length],
                        )}
                      />
                      <span className="truncate">{prog.name}</span>
                    </Link>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Community & Account Group */}
        <div>
          <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wide text-muted-foreground">
            Komunitas &amp; Akun
          </p>
          <div className="flex flex-col gap-1">
            <Link
              to="/community"
              onClick={() => inMobileSheet && setMobileMenuOpen(false)}
              aria-current={isCommunityActive ? 'page' : undefined}
              className={navItemClass(isCommunityActive)}
            >
              <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Forum Q&amp;A Pelajar</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                if (inMobileSheet) setMobileMenuOpen(false);
                openChatDrawer();
              }}
              className={cn(navItemClass(false), 'w-full text-left')}
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Room Obrolan Live</span>
            </button>
            {isAuthenticated && (
              <Link
                to="/wallet"
                onClick={() => inMobileSheet && setMobileMenuOpen(false)}
                aria-current={isWalletActive ? 'page' : undefined}
                className={navItemClass(isWalletActive)}
              >
                <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Dompet Koin &amp; Paket</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => inMobileSheet && setMobileMenuOpen(false)}
                aria-current={isAdminActive ? 'page' : undefined}
                className={navItemClass(isAdminActive)}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Admin Studio</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Theme & Logout Bar */}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'light'
              ? 'Aktifkan mode gelap'
              : 'Aktifkan mode terang'
          }
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {theme === 'light' ? (
            <>
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mode Gelap</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mode Terang</span>
            </>
          )}
        </button>

        {isAuthenticated && (
          <button
            type="button"
            onClick={() => {
              if (inMobileSheet) setMobileMenuOpen(false);
              logout();
              navigate('/');
            }}
            title="Keluar akun"
            aria-label="Keluar akun"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors duration-150 hover:border-destructive/40 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-primary focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Langsung ke konten utama
      </a>

      {/* Desktop Single Clean Study Sidebar (248px expanded, 68px icon rail collapsed) */}
      <aside
        aria-label="Navigasi ruang belajar"
        className={cn(
          'hidden shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-[var(--ease-ui)] lg:flex',
          sidebarCollapsed ? 'w-[68px]' : 'w-[248px]',
        )}
      >
        <div className="flex h-15 shrink-0 items-center justify-between border-b border-border px-3.5">
          {!sidebarCollapsed && (
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-lg px-1 font-display text-[15px] font-extrabold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <BrandMark size={24} />
              <span>BelajarKita</span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={
              sidebarCollapsed ? 'Perluas sidebar belajar' : 'Ciutkan sidebar belajar'
            }
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className={cn(
              'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              sidebarCollapsed && 'mx-auto',
            )}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {sidebarCollapsed ? (
          <div className="flex flex-1 flex-col items-center justify-between overflow-y-auto overscroll-contain py-4">
            <nav aria-label="Menu ringkas" className="flex flex-col items-center gap-2">
              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  title="Kursus Saya"
                  aria-label="Kursus Saya"
                  aria-current={isDashboardActive ? 'page' : undefined}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isDashboardActive
                      ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Home className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              <Link
                to="/learn"
                title="Katalog & Tryout"
                aria-label="Katalog & Tryout"
                aria-current={isCatalogActive ? 'page' : undefined}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isCatalogActive
                    ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/community"
                title="Forum Pelajar"
                aria-label="Forum Pelajar"
                aria-current={isCommunityActive ? 'page' : undefined}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isCommunityActive
                    ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              </Link>
              {isAuthenticated && (
                <Link
                  to="/wallet"
                  title="Dompet Koin"
                  aria-label="Dompet Koin"
                  aria-current={isWalletActive ? 'page' : undefined}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isWalletActive
                      ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  title="Admin Studio"
                  aria-label="Admin Studio"
                  aria-current={isAdminActive ? 'page' : undefined}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isAdminActive
                      ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </nav>

            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => openChatDrawer()}
                title="Room Obrolan Live"
                aria-label="Room Obrolan Live"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
                aria-label={
                  theme === 'light'
                    ? 'Aktifkan mode gelap'
                    : 'Aktifkan mode terang'
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1">{renderSidebarBody(false)}</div>
        )}
      </aside>

      {/* Mobile Full Navigation Drawer (secondary items like Jalur Seleksi, Wallet, Chat) */}
      <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <DialogPortal>
          <DialogOverlay className="lg:hidden" />
          <DialogPrimitive.Content className="fixed top-0 bottom-0 left-0 z-50 flex h-full w-76 max-w-[86vw] flex-col overscroll-contain border-r border-border bg-card shadow-xl outline-none duration-200 ease-[var(--ease-ui)] data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-left-4 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-left-4 lg:hidden">
            <DialogPrimitive.Title className="sr-only">
              Menu lengkap BelajarKita
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Pilih jalur seleksi, room obrolan, dompet koin, atau pengaturan tema
            </DialogPrimitive.Description>

            <div className="flex h-15 items-center justify-between border-b border-border px-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2 font-display text-sm font-extrabold text-foreground"
              >
                <BrandMark size={22} />
                <span>BelajarKita</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{renderSidebarBody(true)}</div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        {/* Top Bar (hidden on mobile when hideMobileTopBar=true so /dashboard renders clean Ronas IT greeting header) */}
        <header
          className={cn(
            'h-15 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6',
            hideMobileTopBar ? 'hidden lg:flex' : 'flex',
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu lengkap"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <h1 className="truncate font-display text-base font-extrabold tracking-tight text-foreground">
              {title}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {headerRight}
            {isAuthenticated && <NotificationBell />}
            {!isAuthenticated && (
              <Link
                to="/login"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#8044FF] px-3.5 text-xs font-bold text-white hover:bg-[#6044FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Masuk</span>
              </Link>
            )}
          </div>
        </header>

        {/* Scrollable Content with bottom padding reserved for Mobile 4-Tab Bar (R-03) */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto overscroll-contain pb-[calc(5.25rem+env(safe-area-inset-bottom))] focus:outline-none lg:pb-6"
        >
          {children}
        </main>

        {/* Mobile 4-Tab Bottom Navigation Bar matching Ronas IT Dribbble #26100673 */}
        <nav
          aria-label="Navigasi bawah mobile"
          className="fixed right-0 bottom-0 left-0 z-30 border-t border-border/80 bg-card/98 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xs lg:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
            {mobileBottomItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={item.active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    item.active
                      ? 'font-extrabold text-[#000000] dark:text-[#A0FF83]'
                      : 'font-medium text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={item.active ? 2.4 : 1.75}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
