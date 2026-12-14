import React, { useState } from 'react';
import {
  Menu,
  LayoutDashboard,
  BookHeart,
  Wallet,
  MoonStar,
  Sun,
  Moon,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar, NAV_ITEMS } from './components/layout/Sidebar';
import { LockScreen } from './components/common/LockScreen';
import { Toast } from './components/common/Toast';
import { UpdateBanner } from './components/common/UpdateBanner';
import { DashboardSection } from './components/dashboard/DashboardSection';
import { JournalSection } from './components/journal/JournalSection';
import { MoneySection } from './components/money/MoneySection';
import { ImprovementSection } from './components/improvement/ImprovementSection';
import { PeopleSection } from './components/people/PeopleSection';
import { LessonsSection } from './components/lessons/LessonsSection';
import { ReflectionSection } from './components/reflection/ReflectionSection';
import { CalendarSection } from './components/calendar/CalendarSection';
import { RemindersSection } from './components/reminders/RemindersSection';
import { SettingsSection } from './components/settings/SettingsSection';
import { SectionId } from './types';

const MOBILE_BOTTOM_TABS: {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'journal', label: 'Journal', icon: BookHeart },
  { id: 'money', label: 'Money', icon: Wallet },
  { id: 'reflection', label: 'Reflect', icon: MoonStar },
];

const AppShell: React.FC = () => {
  const { data, activeSection, setActiveSection, isLocked, toggleTheme } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLocked) {
    return <LockScreen />;
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection);
  const isMoreSection = !MOBILE_BOTTOM_TABS.some((tab) => tab.id === activeSection);

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardSection />;
      case 'journal':
        return <JournalSection />;
      case 'money':
        return <MoneySection />;
      case 'improvement':
        return <ImprovementSection />;
      case 'people':
        return <PeopleSection />;
      case 'lessons':
        return <LessonsSection />;
      case 'reflection':
        return <ReflectionSection />;
      case 'calendar':
        return <CalendarSection />;
      case 'reminders':
        return <RemindersSection />;
      case 'settings':
        return <SettingsSection />;
      default:
        return <DashboardSection />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-clip">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar with safe-area support */}
        <header
          className="lg:hidden sticky top-0 z-30 border-b safe-pt"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-soft)',
          }}
        >
          <div className="px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('dashboard')}
                className="text-left leading-tight min-w-0 cursor-pointer"
              >
                <div className="font-serif-display text-xl font-semibold truncate">
                  It&apos;s me
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {currentNav?.label || 'Dashboard'}
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                color: 'var(--text-secondary)',
              }}
              aria-label={
                data.settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
              }
            >
              {data.settings.theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5" />
              ) : (
                <Moon className="w-4.5 h-4.5" />
              )}
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-24 sm:pt-7 lg:py-9 safe-pb">
          <UpdateBanner />
          {renderSection()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t safe-pb"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-soft)',
        }}
        aria-label="Quick navigation"
      >
        <div className="grid grid-cols-5 px-1 py-1.5">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveSection(tab.id);
                }}
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[11px] font-medium cursor-pointer active:scale-95 transition-transform"
                style={{
                  backgroundColor: active ? 'var(--bg-lavender-soft)' : 'transparent',
                  color: active ? 'var(--accent-lavender-strong)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[11px] font-medium cursor-pointer active:scale-95 transition-transform"
            style={{
              backgroundColor:
                mobileMenuOpen || isMoreSection ? 'var(--bg-lavender-soft)' : 'transparent',
              color:
                mobileMenuOpen || isMoreSection
                  ? 'var(--accent-lavender-strong)'
                  : 'var(--text-secondary)',
            }}
          >
            <Menu className="w-4.5 h-4.5 shrink-0" />
            <span>More</span>
          </button>
        </div>
      </nav>

      <Toast />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
