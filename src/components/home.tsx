import { useState } from 'react';
import { LogProvider, useLogContext } from '@/context/LogContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { CalendarView } from '@/components/calendar/CalendarView';
import { LogTimeline } from '@/components/timeline/LogTimeline';
import { LogDetailView } from '@/components/log-detail/LogDetailView';
import { LogEntryForm } from '@/components/log-form/LogEntryForm';
import { QuickLogEntry } from '@/components/log-form/QuickLogEntry';
import { UserManagement } from '@/components/users/UserManagement';
import { ExportCenter } from '@/components/export/ExportCenter';
import { TemplateManagement } from '@/components/templates/TemplateManagement';
import { ProjectSettings } from '@/components/settings/ProjectSettings';
import { DailyLog } from '@/types/daily-log';
import { ScrollArea } from '@/components/ui/scroll-area';

type ViewType = 'dashboard' | 'calendar' | 'timeline' | 'users' | 'export' | 'templates' | 'log-detail' | 'log-edit' | 'log-create' | 'settings';

function HomeContent() {
  const { deleteLog, projectConfig, setProjectConfig } = useLogContext();
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [selectedLog, setSelectedLog] = useState<DailyLog | null>(null);
  const [editDate, setEditDate] = useState<Date>(new Date());
  const [showSettings, setShowSettings] = useState(false);

  const handleViewLog = (log: DailyLog) => {
    setSelectedLog(log);
    setActiveView('log-detail');
  };

  const handleEditLog = (log: DailyLog) => {
    setSelectedLog(log);
    setEditDate(log.date);
    setActiveView('log-edit');
  };

  const handleDeleteLog = () => {
    if (selectedLog) {
      deleteLog(selectedLog.id);
      setSelectedLog(null);
      setActiveView('timeline');
    }
  };

  const handleBack = () => {
    setSelectedLog(null);
    setActiveView('timeline');
  };

  const handleSaveEdit = () => {
    setSelectedLog(null);
    setActiveView('timeline');
  };

  const handleCreateLog = () => {
    setSelectedLog(null);
    setActiveView('log-create');
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard 
            onViewLog={handleViewLog}
            onViewAllLogs={() => setActiveView('timeline')}
            onCreateLog={handleCreateLog}
          />
        );
      
      case 'calendar':
        return (
          <CalendarView 
            onNavigateToTimeline={() => setActiveView('timeline')}
            onNavigateToExport={() => setActiveView('export')}
          />
        );
      
      case 'timeline':
        return (
          <LogTimeline 
            onViewLog={handleViewLog}
            onEditLog={handleEditLog}
            onCreateLog={handleCreateLog}
          />
        );
      
      case 'users':
        return <UserManagement />;
      
      case 'export':
        return <ExportCenter />;
      
      case 'templates':
        return <TemplateManagement />;
      
      case 'log-detail':
        if (!selectedLog) {
          setActiveView('timeline');
          return null;
        }
        return (
          <LogDetailView
            log={selectedLog}
            onBack={handleBack}
            onEdit={() => handleEditLog(selectedLog)}
            onDelete={handleDeleteLog}
            onExport={() => setActiveView('export')}
          />
        );
      
      case 'log-edit':
        return (
          <div className="p-8">
            <LogEntryForm
              date={editDate}
              existingLog={selectedLog || undefined}
              onSave={handleSaveEdit}
              onCancel={() => {
                if (selectedLog) {
                  setActiveView('log-detail');
                } else {
                  setActiveView('timeline');
                }
              }}
            />
          </div>
        );
      
      case 'log-create':
        return (
          <QuickLogEntry
            onSave={() => setActiveView('timeline')}
            onCancel={() => setActiveView('timeline')}
          />
        );
      
      default:
        return <Dashboard onViewLog={handleViewLog} onViewAllLogs={() => setActiveView('timeline')} onCreateLog={handleCreateLog} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar 
        activeView={activeView === 'log-detail' || activeView === 'log-edit' || activeView === 'log-create' ? 'timeline' : activeView} 
        onViewChange={(view) => {
          setSelectedLog(null);
          setActiveView(view as ViewType);
        }}
        onOpenSettings={() => setShowSettings(true)}
        onCreateLog={handleCreateLog}
      />
      <main className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {renderContent()}
        </ScrollArea>
      </main>
      
      <ProjectSettings
        config={projectConfig}
        onSave={setProjectConfig}
        open={showSettings}
        onOpenChange={setShowSettings}
      />
    </div>
  );
}

function Home() {
  return (
    <LogProvider>
      <HomeContent />
    </LogProvider>
  );
}

export default Home
