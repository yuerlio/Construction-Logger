import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DailyLog } from '@/types/daily-log';

interface CalendarNavigatorProps {
  onDateSelect: (date: Date) => void;
  onCreateLog: (date: Date) => void;
  onViewLog: (log: DailyLog) => void;
}

const statusColors = {
  draft: 'bg-yellow-500',
  submitted: 'bg-blue-500',
  approved: 'bg-green-500',
};

export function CalendarNavigator({ onDateSelect, onCreateLog, onViewLog }: CalendarNavigatorProps) {
  const { logs, selectedDate, setSelectedDate } = useLogContext();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get the day of week for the first day (0 = Sunday)
  const startDay = monthStart.getDay();
  const paddingDays = Array(startDay).fill(null);

  const getLogForDate = (date: Date) => {
    return logs.find(log => isSameDay(log.date, date));
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateSelect(date);
    
    const existingLog = getLogForDate(date);
    if (existingLog) {
      onViewLog(existingLog);
    }
  };

  return (
    <div className="card-industrial p-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-2xl">
            {format(currentMonth, 'yyyy年MM月', { locale: zhCN })}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            选择日期查看或创建日志
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(new Date())}
          >
            今天
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['日', '一', '二', '三', '四', '五', '六'].map(day => (
          <div key={day} className="text-center text-xs font-mono text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Padding for days before month starts */}
        {paddingDays.map((_, index) => (
          <div key={`padding-${index}`} className="aspect-square" />
        ))}
        
        {/* Actual days */}
        {days.map((day, index) => {
          const log = getLogForDate(day);
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentDay = isToday(day);
          
          return (
            <button
              key={day.toISOString()}
              onClick={() => handleDateClick(day)}
              className={cn(
                "aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all duration-200",
                "hover:bg-muted/50 group",
                isSelected && "bg-primary/20 border-2 border-primary",
                isCurrentDay && !isSelected && "border border-primary/50",
                !isSameMonth(day, currentMonth) && "opacity-30"
              )}
              style={{ animationDelay: `${index * 10}ms` }}
            >
              <span className={cn(
                "font-mono text-sm",
                isSelected ? "text-primary font-bold" : "text-foreground",
                isCurrentDay && "text-primary"
              )}>
                {format(day, 'd')}
              </span>
              
              {/* Log indicator */}
              {log && (
                <div className={cn(
                  "w-2 h-2 rounded-full mt-1",
                  statusColors[log.status]
                )} />
              )}
              
              {/* Hover action for empty days */}
              {!log && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <span className="text-xs text-muted-foreground">草稿</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-xs text-muted-foreground">已提交</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-xs text-muted-foreground">已批准</span>
        </div>
      </div>

      {/* Selected Date Actions */}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">选中日期</p>
            <p className="font-mono text-lg">{format(selectedDate, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}</p>
          </div>
          {!getLogForDate(selectedDate) ? (
            <Button onClick={() => onCreateLog(selectedDate)} className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              创建日志
            </Button>
          ) : (
            <Button variant="outline" onClick={() => onViewLog(getLogForDate(selectedDate)!)}>
              查看日志
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
