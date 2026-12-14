import React, { useEffect } from 'react';
import {
  LayoutDashboard,
  BookHeart,
  Wallet,
  Sprout,
  MessageCircleHeart,
  ShieldAlert,
  MoonStar,
  CalendarDays,
  BellRing,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Lock,
  X,
} from 'lucide-react';
import { SectionId } from '../../types';
import { useApp } from '../../context/AppContext';

export interface NavItem {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'journal', label: 'My Daily Journal', icon: BookHeart },
  { id: 'money', label: 'Money Tracker', icon: Wallet },
  { id: 'improvement', label: 'My Self Improvement', icon: Sprout },
  { id: 'people', label: 'People & Their Words', icon: MessageCircleHeart },
  { id: 'lessons', label: 'Things I Will Never Repeat', icon: ShieldAlert },
  { id: 'reflection', label: 'Daily Reflection', icon: MoonStar },
  { id: 'calendar', label: 'Calendar & History', icon: CalendarDays },
  { id: 'reminders', label: 'My Reminders', icon: BellRing },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { data, activeSection, setActiveSection, toggleTheme, lockNow } = useApp();

  useEffect(() => {
    if (!mobileOpen || typeof document === 'undefined' || !document.body) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const handleSelect = (id: SectionId) => {
    setActiveSection(id);
    onCloseMobile();
  };

  const sidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div
        className={`h-full flex flex-col border-r transition-all duration-200 ${
          isMobile ? 'safe-pt safe-pb' : ''
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-soft)',
        }}
      >
        {/* Brand Header */}
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          } py-4 border-b`}
          style={{ borderColor: 'var(--border-soft)' }}
        >
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => handleSelect('dashboard')}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              {data.settings.profilePhoto ? (
                <img
                  src={data.settings.profilePhoto}
                  alt="Profile"
                  className="w-8 h-8 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-lavender-soft)',
                    color: 'var(--accent-lavender-strong)',
                  }}
                >
                  {(data.settings.profileName || 'I').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="leading-tight truncate">
                <div className="font-serif-display text-xl font-semibold tracking-tight">
                  It&apos;s me
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {data.settings.profileName || 'Personal Journal'}
                </div>
              </div>
            </button>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg cursor-pointer transition-colors hover:opacity-80"
              style={{ color: 'var(--text-muted)' }}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'px-3'
                } py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer`}
                style={{
                  backgroundColor: active ? 'var(--bg-lavender-soft)' : 'transparent',
                  color: active ? 'var(--accent-lavender-strong)' : 'var(--text-secondary)',
                }}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isCollapsed ? '' : 'mr-3'}`} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer Controls */}
        <div
          className="p-3 border-t"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className={`flex items-center ${isCollapsed ? 'flex-col gap-2' : 'gap-2'}`}>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                color: 'var(--text-secondary)',
              }}
              title={
                data.settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
              }
            >
              {data.settings.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  {!isCollapsed && <span>Light</span>}
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  {!isCollapsed && <span>Dark</span>}
                </>
              )}
            </button>

            {data.settings.pinHash && (
              <button
                type="button"
                onClick={lockNow}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--bg-pink-soft)',
                  color: 'var(--accent-pink-strong)',
                }}
                title="Lock Diary"
              >
                <Lock className="w-3.5 h-3.5" />
                {!isCollapsed && <span>Lock</span>}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-200 ${
          collapsed ? 'w-[70px]' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      <div
        className={`fixed inset-0 z-40 lg:hidden flex transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="fixed inset-0"
          style={{ backgroundColor: 'rgba(20, 15, 22, 0.45)' }}
          onClick={onCloseMobile}
        />
        <aside
          className={`relative z-10 w-72 max-w-[85vw] h-full transition-transform duration-200 ease-out will-change-transform ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent(true)}
        </aside>
      </div>
    </>
  );
};
