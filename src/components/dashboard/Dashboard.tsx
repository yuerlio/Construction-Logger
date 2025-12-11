import { useLogContext } from '@/context/LogContext';
import { StatCard } from './StatCard';
import { WeatherChart } from './WeatherChart';
import { RecentLogs } from './RecentLogs';
import { FileText, Camera, Users, AlertTriangle, Calendar, TrendingUp, Plus } from 'lucide-react';
import { DailyLog } from '@/types/daily-log';
import { Button } from '@/components/ui/button';

interface DashboardProps {
  onViewLog: (log: DailyLog) => void;
  onViewAllLogs: () => void;
  onCreateLog?: () => void;
}

export function Dashboard({ onViewLog, onViewAllLogs, onCreateLog }: DashboardProps) {
  const { logs, statistics } = useLogContext();

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-display text-4xl mb-2">仪表盘</h1>
          <p className="text-muted-foreground">施工现场活动概览</p>
        </div>
        {onCreateLog && (
          <Button className="btn-primary" onClick={onCreateLog}>
            <Plus className="w-4 h-4 mr-2" />
            添加日志
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="日志总数"
          value={statistics.totalLogs}
          subtitle="历史记录"
          icon={FileText}
          delay={0}
        />
        <StatCard
          title="本月"
          value={statistics.logsThisMonth}
          subtitle="月度记录"
          icon={Calendar}
          trend={{ value: 12, isPositive: true }}
          delay={50}
        />
        <StatCard
          title="本周"
          value={statistics.logsThisWeek}
          subtitle="周度记录"
          icon={TrendingUp}
          delay={100}
        />
        <StatCard
          title="照片总数"
          value={statistics.totalPhotos}
          subtitle="现场记录"
          icon={Camera}
          delay={150}
        />
        <StatCard
          title="平均人数"
          value={statistics.averageCrewSize}
          subtitle="每日工人数"
          icon={Users}
          delay={200}
        />
        <StatCard
          title="安全事故"
          value={statistics.incidentCount}
          subtitle="安全报告"
          icon={AlertTriangle}
          className={statistics.incidentCount > 0 ? "border-destructive/30" : ""}
          delay={250}
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeatherChart data={statistics.weatherBreakdown} />
        <RecentLogs logs={logs} onViewLog={onViewLog} onViewAll={onViewAllLogs} />
      </div>
    </div>
  );
}
