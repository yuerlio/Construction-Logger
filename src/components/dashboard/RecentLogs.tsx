import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { DailyLog } from '@/types/daily-log';
import { FileText, ChevronRight, Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RecentLogsProps {
  logs: DailyLog[];
  onViewLog: (log: DailyLog) => void;
  onViewAll: () => void;
}

const weatherIcons = {
  sunny: Sun,
  cloudy: Cloud,
  rainy: CloudRain,
  stormy: CloudLightning,
  snowy: Snowflake,
  windy: Wind,
};

const statusStyles = {
  draft: 'status-draft',
  submitted: 'status-submitted',
  approved: 'status-approved',
};

export function RecentLogs({ logs, onViewLog, onViewAll }: RecentLogsProps) {
  const recentLogs = logs.slice(0, 5);

  return (
    <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-semibold text-lg">最近日志</h3>
        <Button variant="ghost" size="sm" onClick={onViewAll} className="text-primary hover:text-primary/80">
          查看全部 <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
      
      <div className="space-y-3">
        {recentLogs.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground">暂无日志 — 开始记录吧！</p>
          </div>
        ) : (
          recentLogs.map((log, index) => {
            const WeatherIcon = weatherIcons[log.weather.condition];
            
            return (
              <button
                key={log.id}
                onClick={() => onViewLog(log)}
                className="w-full flex items-center gap-4 p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-all duration-200 group"
                style={{ animationDelay: `${400 + index * 50}ms` }}
              >
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <WeatherIcon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-foreground">
                      {format(log.date, 'yyyy年MM月dd日')}
                    </span>
                    <span className={cn("status-badge text-[10px]", statusStyles[log.status])}>
                      {log.status === 'draft' ? '草稿' : log.status === 'submitted' ? '已提交' : '已批准'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {log.progress.notes.substring(0, 50)}...
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{log.crew.count} 人</p>
                  <p className="text-xs text-muted-foreground">{log.photos.length} 张照片</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
