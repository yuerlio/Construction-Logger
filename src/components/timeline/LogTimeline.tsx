import { useState, useMemo } from 'react';
import { format, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { DailyLog, WeatherCondition } from '@/types/daily-log';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-picker-with-range';
import { 
  Search, Filter, Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind,
  ChevronRight, Camera, Users, AlertTriangle, X, Plus
} from 'lucide-react';
import { DateRange } from 'react-day-picker';

interface LogTimelineProps {
  onViewLog: (log: DailyLog) => void;
  onEditLog: (log: DailyLog) => void;
  onCreateLog?: () => void;
}

const weatherIcons: Record<WeatherCondition, typeof Sun> = {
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

export function LogTimeline({ onViewLog, onEditLog, onCreateLog }: LogTimelineProps) {
  const { logs, users } = useLogContext();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [authorFilter, setAuthorFilter] = useState<string>('all');
  const [weatherFilter, setWeatherFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          log.progress.notes.toLowerCase().includes(query) ||
          log.author.name.toLowerCase().includes(query) ||
          log.progress.phase?.toLowerCase().includes(query) ||
          format(log.date, 'MMMM d, yyyy').toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Date range
      if (dateRange?.from && dateRange?.to) {
        const logDate = startOfDay(log.date);
        if (!isWithinInterval(logDate, { 
          start: startOfDay(dateRange.from), 
          end: endOfDay(dateRange.to) 
        })) {
          return false;
        }
      }

      // Author filter
      if (authorFilter !== 'all' && log.author.id !== authorFilter) {
        return false;
      }

      // Weather filter
      if (weatherFilter !== 'all' && log.weather.condition !== weatherFilter) {
        return false;
      }

      // Status filter
      if (statusFilter !== 'all' && log.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [logs, searchQuery, dateRange, authorFilter, weatherFilter, statusFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setDateRange(undefined);
    setAuthorFilter('all');
    setWeatherFilter('all');
    setStatusFilter('all');
  };

  const hasActiveFilters = searchQuery || dateRange || authorFilter !== 'all' || weatherFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-display text-4xl mb-2">日志时间线</h1>
          <p className="text-muted-foreground">浏览和搜索所有施工日志</p>
        </div>
        {onCreateLog && (
          <Button className="btn-primary" onClick={onCreateLog}>
            <Plus className="w-4 h-4 mr-2" />
            添加日志
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="card-industrial p-4 animate-slide-up">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="按内容、作者、阶段搜索日志..."
              className="pl-10"
            />
          </div>
          
          {/* Filter Toggle */}
          <Button
            variant={showFilters ? "secondary" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4 mr-2" />
            筛选
            {hasActiveFilters && (
              <span className="ml-2 w-2 h-2 rounded-full bg-primary" />
            )}
          </Button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-border grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in">
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">日期范围</label>
              <DatePickerWithRange date={dateRange} setDate={setDateRange} />
            </div>
            
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">作者</label>
              <Select value={authorFilter} onValueChange={setAuthorFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="所有作者" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">所有作者</SelectItem>
                  {users.map(user => (
                    <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">天气</label>
              <Select value={weatherFilter} onValueChange={setWeatherFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="所有天气" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">所有天气</SelectItem>
                  <SelectItem value="sunny">晴天</SelectItem>
                  <SelectItem value="cloudy">多云</SelectItem>
                  <SelectItem value="rainy">雨天</SelectItem>
                  <SelectItem value="stormy">暴风雨</SelectItem>
                  <SelectItem value="windy">大风</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">状态</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="所有状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">所有状态</SelectItem>
                  <SelectItem value="draft">草稿</SelectItem>
                  <SelectItem value="submitted">已提交</SelectItem>
                  <SelectItem value="approved">已批准</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters && (
              <div className="md:col-span-4 flex justify-end">
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  清除筛选
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          显示 <span className="font-mono text-foreground">{filteredLogs.length}</span> / {' '}
          <span className="font-mono text-foreground">{logs.length}</span> 条日志
        </p>
      </div>

      {/* Log List */}
      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="card-industrial p-12 text-center">
            <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">未找到日志</h3>
            <p className="text-muted-foreground">
              {hasActiveFilters 
                ? '请尝试调整筛选条件或搜索关键词'
                : '开始创建您的第一条施工日志'}
            </p>
          </div>
        ) : (
          filteredLogs.map((log, index) => {
            const WeatherIcon = weatherIcons[log.weather.condition];
            
            return (
              <div
                key={log.id}
                className="card-industrial p-4 hover:border-primary/30 transition-all duration-200 cursor-pointer group animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => onViewLog(log)}
              >
                <div className="flex items-start gap-4">
                  {/* Date Column */}
                  <div className="w-20 flex-shrink-0 text-center">
                    <p className="font-mono text-2xl font-bold text-foreground">
                      {format(log.date, 'd')}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase">
                      {format(log.date, 'yyyy年MM月')}
                    </p>
                  </div>

                  {/* Weather Icon */}
                  <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0">
                    <WeatherIcon className="w-5 h-5 text-muted-foreground" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn("status-badge", statusStyles[log.status])}>
                        {log.status === 'draft' ? '草稿' : log.status === 'submitted' ? '已提交' : '已批准'}
                      </span>
                      {log.progress.phase && (
                        <span className="text-xs text-muted-foreground font-mono">
                          {log.progress.phase}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-foreground line-clamp-2 mb-2">
                      {log.progress.notes}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {log.crew.count} 人
                      </span>
                      <span className="flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        {log.photos.length} 张照片
                      </span>
                      {log.safetyIncidents.length > 0 && (
                        <span className="flex items-center gap-1 text-destructive">
                          <AlertTriangle className="w-3 h-3" />
                          {log.safetyIncidents.length} 起事故
                        </span>
                      )}
                      <span>作者：{log.author.name}</span>
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
