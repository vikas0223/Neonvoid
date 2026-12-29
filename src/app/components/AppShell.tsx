import {rememberSleeve} from "./RecordMotion"
import { ToastContainer } from './ToastContainer'
import {useDialog} from '../navigation'
import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  Disc3,
  Calendar,
  User,
  Palette,
  ShoppingBag,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { UiScreenId } from '../types/ui';

interface AppShellProps {
  currentScreen: UiScreenId;
  onNavigate: (screen: UiScreenId) => void;
  wantlistCount: number;
  ownedCount: number;
  savedEventsCount: number;
  cartCount: number;
  onOpenCartDrawer: () => void;
  miniPlayerVisible: boolean;
  miniPlayer?: React.ReactNode;
  children: React.ReactNode;
}

const PRIMARY_NAV: Array<{
  id: UiScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Discover', icon: Home },
  { id: 'collection', label: 'Collection', icon: Disc3 },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'profile', label: 'Profile', icon: User },
];

export function AppShell({
  currentScreen,
  onNavigate,
  wantlistCount,
  ownedCount,
  savedEventsCount,
  cartCount,
  onOpenCartDrawer,
  miniPlayerVisible,
  miniPlayer,
  children,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeNavId: UiScreenId =
    currentScreen === 'detail'
      ? 'home'
      : currentScreen === 'event-detail'
        ? 'events'
        : currentScreen;

  // Sync dynamic CSS variable for mini-player height reservation
  useEffect(() => {
    const root = document.documentElement;
    if (!miniPlayerVisible) {
      root.style.setProperty('--nv-mini-player-h', '0px');
      return;
    }
    const updateH = () => {
      const isMobile = window.innerWidth < 768;
      root.style.setProperty('--nv-mini-player-h', isMobile ? '68px' : window.innerWidth < 1024 ? '76px' : '106px');
    };
    updateH();
    window.addEventListener('resize', updateH);
    return () => window.removeEventListener('resize', updateH);
  }, [miniPlayerVisible]);

  useDialog(drawerOpen,()=>setDrawerOpen(false))
  const getBadge = (id: UiScreenId) => {
    if (id === 'collection') {
      const total = wantlistCount + ownedCount;
      return total > 0 ? String(total) : undefined;
    }
    if (id === 'events' && savedEventsCount > 0) {
      return String(savedEventsCount);
    }
    return undefined;
  };

  const handleNavClick = (id: UiScreenId) => {
    onNavigate(id);
    setDrawerOpen(false);
  };

  return (
    <div onClickCapture={rememberSleeve} className="min-h-[100dvh] bg-[#0A0A0A] text-[#F5F5F5] relative">
      {/* Skip to main content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#00D4FF] focus:text-[#0A0A0A] focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Desktop Left Rail (>= 1024px) */}
      <aside
        aria-label="Primary navigation"
        className={`hidden lg:flex fixed left-0 top-0 bottom-0 z-40 flex-col justify-between bg-[#0A0A0A] border-r border-white/10 transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
        style={{
          paddingBottom: miniPlayerVisible ? '106px' : '0px',
        }}
      >
        <div className="p-4 space-y-6">
          <div className="flex items-center justify-between gap-2 px-1">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="font-wordmark text-xl font-bold tracking-tight text-[#F5F5F5] block truncate">
                  NEONVOID
                </span>
                <span className="font-mono-meta text-[10px] tracking-wider text-[#9CA3AF] uppercase block">
                  Kreuzberg • Berlin
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand navigation rail' : 'Collapse navigation rail'}
              aria-expanded={!sidebarCollapsed}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md border border-white/10 text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-white/5 transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav aria-label="Primary" className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeNavId === item.id;
              const badge = getBadge(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={sidebarCollapsed ? item.label : undefined}
                  className={`w-full min-h-[44px] flex items-center ${
                    sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } rounded-md text-sm transition-colors ${
                    isActive
                      ? 'bg-[#00D4FF]/10 text-[#00D4FF] border-l-2 border-[#00D4FF] font-semibold'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && badge && (
                    <span className="font-mono-meta text-[11px] text-[#9CA3AF]">{badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Secondary Footer */}
        <div className="p-4 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={onOpenCartDrawer} data-cart-target
            aria-label={sidebarCollapsed ? `Open Demo Cart ${cartCount} items` : undefined}
            className={`w-full min-h-[44px] flex items-center ${
              sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
            } rounded-md text-sm text-[#D1D5DB] hover:text-[#F5F5F5] hover:bg-white/5 transition-colors`}
          >
            <span className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4 shrink-0 text-[#00D4FF]" aria-hidden="true" />
              {!sidebarCollapsed && <span><span className="sr-only">Open </span>Demo Cart</span>}
            </span>
            {!sidebarCollapsed && (
              <span data-count className="font-mono-meta text-xs text-[#00D4FF]">{cartCount}<span className="sr-only">{cartCount === 1 ? " item" : " items"}</span></span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('moodboard')}
            aria-current={activeNavId === 'moodboard' ? 'page' : undefined}
            aria-label={sidebarCollapsed ? 'Brand / About' : undefined}
            className={`w-full min-h-[44px] flex items-center ${
              sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } rounded-md text-sm transition-colors ${
              activeNavId === 'moodboard'
                ? 'bg-[#00D4FF]/10 text-[#00D4FF] font-semibold'
                : 'text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-white/5'
            }`}
          >
            <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>Brand / About</span>}
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Sticky Header (< 1024px) */}
      <header className="lg:contents sticky top-0 z-30 h-[56px] md:h-[60px] bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10 px-2 sm:px-4 md:px-6 flex items-center justify-between gap-1 sm:gap-3">
        <div className="flex lg:hidden items-center gap-2.5 min-w-0">
          {/* Tablet Drawer Trigger (768px-1023px) */}
          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className="hidden md:flex lg:hidden min-w-[44px] min-h-[44px] items-center justify-center rounded-md border border-white/15 text-[#F5F5F5] hover:bg-white/5"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-left min-h-[44px] flex flex-col justify-center"
          >
            <span className="font-wordmark text-lg font-bold tracking-tight text-[#F5F5F5] leading-none">
              NEONVOID
            </span>
            <span className="font-mono-meta text-[10px] text-[#9CA3AF] hidden sm:block mt-0.5">
              KREUZBERG • BERLIN
            </span>
          </button>
        </div>

        <ToastContainer />
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onOpenCartDrawer} data-cart-target
            aria-label={`Open Demo Cart (${cartCount} items)`}
            className="min-h-[44px] min-w-[44px] justify-center px-1 sm:px-3 rounded-md border border-white/15 bg-[#121316] text-xs font-mono-meta text-[#00D4FF] flex items-center gap-0.5 sm:gap-1.5 hover:border-[#00D4FF]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span data-count><span className="hidden sm:inline">CART </span>({cartCount})</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('moodboard')}
            aria-current={activeNavId === 'moodboard' ? 'page' : undefined}
            aria-label="Brand and About"
            className={`min-h-[44px] min-w-[44px] justify-center px-1 sm:px-3 rounded-md border text-xs font-mono-meta flex items-center gap-1.5 transition-colors ${
              activeNavId === 'moodboard'
                ? 'border-[#00D4FF] text-[#00D4FF] bg-[#00D4FF]/10'
                : 'border-white/15 text-[#D1D5DB] hover:border-white/30'
            }`}
          >
            <Palette className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">BRAND</span>
          </button>
        </div>
      </header>

      {/* Tablet Modal Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => {
              setDrawerOpen(false);
              drawerTriggerRef.current?.focus();
            }}
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] bg-[#121316] border-r border-white/15 h-full p-5 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-wordmark text-lg font-bold">NEONVOID</div>
                  <div className="font-mono-meta text-[10px] text-[#9CA3AF]">KREUZBERG • BERLIN</div>
                </div>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    drawerTriggerRef.current?.focus();
                  }}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-white/15 text-[#D1D5DB] hover:text-[#F5F5F5]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Tablet drawer navigation" className="space-y-1.5">
                {PRIMARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNavId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full min-h-[44px] flex items-center gap-3 px-3 rounded-md text-sm ${
                        isActive
                          ? 'bg-[#00D4FF]/10 text-[#00D4FF] border-l-2 border-[#00D4FF] font-semibold'
                          : 'text-[#D1D5DB] hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-white/10 pt-4 space-y-1.5">
              <button
                type="button"
                onClick={() => handleNavClick('moodboard')}
                className="w-full min-h-[44px] flex items-center gap-3 px-3 rounded-md text-sm text-[#D1D5DB] hover:bg-white/5"
              >
                <Palette className="w-4 h-4" aria-hidden="true" />
                <span>Brand / About</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`relative z-10 min-w-0 transition-[padding] duration-200 ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[248px]'
        }`}
      >
        <main
          id="main-content"
          tabIndex={-1}
          className="nv-main-pb max-w-[1440px] mx-auto px-3 sm:px-4 md:px-6 lg:px-10 pt-4 md:pt-7 outline-none"
        >
          {children}
        </main>
      </div>

      {/* Persistent Mini-Player Slot */}
      {miniPlayer}

      {/* Mobile 4-Tab Bottom Navigation (< 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-[45] bg-[#0A0A0A]/95 backdrop-blur-md border-t border-white/15 grid grid-cols-4 pb-[env(safe-area-inset-bottom)]"
        style={{ height: 'calc(64px + env(safe-area-inset-bottom))' }}
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                isActive ? 'text-[#00D4FF] font-semibold' : 'text-[#9CA3AF]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
