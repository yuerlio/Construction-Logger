import { cn } from '@/lib/utils';
import { WeatherCondition } from '@/types/daily-log';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind } from 'lucide-react';

interface WeatherChartProps {
  data: Record<WeatherCondition, number>;
}

const weatherConfig: Record<WeatherCondition, { icon: typeof Sun; color: string; label: string }> = {
  sunny: { icon: Sun, color: 'text-yellow-400', label: '晴天' },
  cloudy: { icon: Cloud, color: 'text-gray-400', label: '多云' },
  rainy: { icon: CloudRain, color: 'text-blue-400', label: '雨天' },
  stormy: { icon: CloudLightning, color: 'text-purple-400', label: '暴风雨' },
  snowy: { icon: Snowflake, color: 'text-cyan-300', label: '雪天' },
  windy: { icon: Wind, color: 'text-teal-400', label: '大风' },
};

export function WeatherChart({ data }: WeatherChartProps) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  const maxValue = Math.max(...Object.values(data));

  return (
    <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
      <h3 className="font-display font-semibold text-lg mb-6">天气分布</h3>
      <div className="space-y-4">
        {(Object.entries(data) as [WeatherCondition, number][]).map(([condition, count]) => {
          const config = weatherConfig[condition];
          const Icon = config.icon;
          const percentage = total > 0 ? (count / total) * 100 : 0;
          const barWidth = maxValue > 0 ? (count / maxValue) * 100 : 0;

          return (
            <div key={condition} className="flex items-center gap-3">
              <div className={cn("w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center", config.color)}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">{config.label}</span>
                  <span className="text-sm font-mono text-foreground">{count} 天</span>
                </div>
                <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full rounded-full transition-all duration-500", 
                      condition === 'sunny' && "bg-yellow-400",
                      condition === 'cloudy' && "bg-gray-400",
                      condition === 'rainy' && "bg-blue-400",
                      condition === 'stormy' && "bg-purple-400",
                      condition === 'snowy' && "bg-cyan-300",
                      condition === 'windy' && "bg-teal-400"
                    )}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
