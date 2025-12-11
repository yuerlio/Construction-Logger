import { useState } from 'react';
import { CalendarNavigator } from './CalendarNavigator';
import { LogEntryForm } from '@/components/log-form/LogEntryForm';
import { LogDetailView } from '@/components/log-detail/LogDetailView';
import { useLogContext } from '@/context/LogContext';
import { DailyLog } from '@/types/daily-log';

interface CalendarViewProps {
  onNavigateToTimeline: () => void;
  onNavigateToExport: () => void;
}

type ViewMode = 'calendar' | 'create' | 'edit' | 'view';

export function CalendarView({ onNavigateToTimeline, onNavigateToExport }: CalendarViewProps) {
  const { selectedDate, deleteLog } = useLogContext();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [selectedLog, setSelectedLog] = useState<DailyLog | null>(null);
  const [formDate, setFormDate] = useState<Date>(new Date());

  const handleDateSelect = (date: Date) => {
    setFormDate(date);
  };

  const handleCreateLog = (date: Date) => {
    setFormDate(date);
    setSelectedLog(null);
    setViewMode('create');
  };

  const handleViewLog = (log: DailyLog) => {
    setSelectedLog(log);
    setViewMode('view');
  };

  const handleEditLog = () => {
    if (selectedLog) {
      setFormDate(selectedLog.date);
      setViewMode('edit');
    }
  };

  const handleDeleteLog = () => {
    if (selectedLog) {
      deleteLog(selectedLog.id);
      setSelectedLog(null);
      setViewMode('calendar');
    }
  };

  const handleSave = () => {
    setViewMode('calendar');
    setSelectedLog(null);
  };

  const handleCancel = () => {
    if (viewMode === 'edit' && selectedLog) {
      setViewMode('view');
    } else {
      setViewMode('calendar');
      setSelectedLog(null);
    }
  };

  const handleBack = () => {
    setViewMode('calendar');
    setSelectedLog(null);
  };

  if (viewMode === 'view' && selectedLog) {
    return (
      <LogDetailView
        log={selectedLog}
        onBack={handleBack}
        onEdit={handleEditLog}
        onDelete={handleDeleteLog}
        onExport={onNavigateToExport}
      />
    );
  }

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <div className="p-8">
        <LogEntryForm
          date={formDate}
          existingLog={viewMode === 'edit' ? selectedLog || undefined : undefined}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-display text-4xl mb-2">日历</h1>
        <p className="text-muted-foreground">选择日期查看或创建施工日志</p>
      </div>

      {/* Calendar */}
      <CalendarNavigator
        onDateSelect={handleDateSelect}
        onCreateLog={handleCreateLog}
        onViewLog={handleViewLog}
      />
    </div>
  );
}
