import React, { useState } from 'react';
import { Menu } from 'lucide-react';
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

const AppShell: React.FC = () => {
  const { activeSection, isLocked } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLocked) {
    return <LockScreen />;
  }

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection);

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
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header
          className="lg:hidden sticky top-0 z-30 px-4 py-3 border-b flex items-center justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-soft)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-soft)' }}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="leading-tight">
              <div className="font-serif-display text-xl font-semibold">It&apos;s me</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {currentNav?.label || 'Dashboard'}
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-9">
          <UpdateBanner />
          {renderSection()}
        </main>
      </div>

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
