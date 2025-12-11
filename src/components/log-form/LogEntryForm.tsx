import { useState } from 'react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { DailyLog, WeatherCondition, Photo, SafetyIncident } from '@/types/daily-log';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PhotoUploadZone } from './PhotoUploadZone';
import { 
  Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind,
  Save, Send, X, Plus, Trash2, AlertTriangle
} from 'lucide-react';

interface LogEntryFormProps {
  date: Date;
  existingLog?: DailyLog;
  onSave: () => void;
  onCancel: () => void;
}

const weatherOptions: { value: WeatherCondition; label: string; icon: typeof Sun }[] = [
  { value: 'sunny', label: '晴天', icon: Sun },
  { value: 'cloudy', label: '多云', icon: Cloud },
  { value: 'rainy', label: '雨天', icon: CloudRain },
  { value: 'stormy', label: '暴风雨', icon: CloudLightning },
  { value: 'snowy', label: '雪天', icon: Snowflake },
  { value: 'windy', label: '大风', icon: Wind },
];

export function LogEntryForm({ date, existingLog, onSave, onCancel }: LogEntryFormProps) {
  const { addLog, updateLog, currentUser } = useLogContext();
  
  const [weather, setWeather] = useState<WeatherCondition>(existingLog?.weather.condition || 'sunny');
  const [temperature, setTemperature] = useState(existingLog?.weather.temperature?.toString() || '');
  const [humidity, setHumidity] = useState(existingLog?.weather.humidity?.toString() || '');
  const [weatherNotes, setWeatherNotes] = useState(existingLog?.weather.notes || '');
  
  const [crewCount, setCrewCount] = useState(existingLog?.crew.count.toString() || '');
  const [crewDetails, setCrewDetails] = useState(existingLog?.crew.details || '');
  
  const [equipment, setEquipment] = useState(existingLog?.equipment.items.join(', ') || '');
  const [equipmentNotes, setEquipmentNotes] = useState(existingLog?.equipment.notes || '');
  
  const [progressNotes, setProgressNotes] = useState(existingLog?.progress.notes || '');
  const [percentComplete, setPercentComplete] = useState(existingLog?.progress.percentComplete?.toString() || '');
  const [phase, setPhase] = useState(existingLog?.progress.phase || '');
  
  const [incidents, setIncidents] = useState<SafetyIncident[]>(existingLog?.safetyIncidents || []);
  const [photos, setPhotos] = useState<Photo[]>(existingLog?.photos || []);
  
  const [isSaving, setIsSaving] = useState(false);

  const handleAddIncident = () => {
    setIncidents([...incidents, {
      id: `incident-${Date.now()}`,
      description: '',
      severity: 'low',
      resolved: false,
      reportedBy: currentUser.name,
    }]);
  };

  const handleUpdateIncident = (index: number, updates: Partial<SafetyIncident>) => {
    setIncidents(incidents.map((inc, i) => i === index ? { ...inc, ...updates } : inc));
  };

  const handleRemoveIncident = (index: number) => {
    setIncidents(incidents.filter((_, i) => i !== index));
  };

  const handleSubmit = async (status: 'draft' | 'submitted') => {
    setIsSaving(true);
    
    const logData = {
      date,
      status,
      weather: {
        condition: weather,
        temperature: temperature ? parseInt(temperature) : undefined,
        humidity: humidity ? parseInt(humidity) : undefined,
        notes: weatherNotes || undefined,
      },
      crew: {
        count: parseInt(crewCount) || 0,
        details: crewDetails || undefined,
      },
      equipment: {
        items: equipment.split(',').map(e => e.trim()).filter(Boolean),
        notes: equipmentNotes || undefined,
      },
      progress: {
        notes: progressNotes,
        percentComplete: percentComplete ? parseInt(percentComplete) : undefined,
        phase: phase || undefined,
      },
      safetyIncidents: incidents.filter(i => i.description),
      customFields: [],
      photos,
      author: currentUser,
    };

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (existingLog) {
      updateLog(existingLog.id, logData);
    } else {
      addLog(logData);
    }

    setIsSaving(false);
    onSave();
  };

  return (
    <div className="card-industrial p-6 animate-slide-up max-h-[calc(100vh-200px)] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border sticky top-0 bg-card z-10">
        <div>
          <h2 className="font-display font-bold text-2xl">
            {existingLog ? '编辑日志' : '新建日志'}
          </h2>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            {format(date, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="space-y-8">
        {/* Weather Section */}
        <section>
          <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
            <Sun className="w-5 h-5 text-primary" />
            天气状况
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            {weatherOptions.map(option => {
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setWeather(option.value)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all",
                    weather === option.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-muted-foreground"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{option.label}</span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="temperature">温度 (°C)</Label>
              <Input
                id="temperature"
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder="25"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="humidity">湿度 (%)</Label>
              <Input
                id="humidity"
                type="number"
                value={humidity}
                onChange={(e) => setHumidity(e.target.value)}
                placeholder="60"
                className="mt-1.5"
              />
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="weatherNotes">天气备注</Label>
            <Textarea
              id="weatherNotes"
              value={weatherNotes}
              onChange={(e) => setWeatherNotes(e.target.value)}
              placeholder="其他天气观察记录..."
              className="mt-1.5"
              rows={2}
            />
          </div>
        </section>

        {/* Crew Section */}
        <section>
          <h3 className="font-display font-semibold text-lg mb-4">人员信息</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="crewCount">人员数量 *</Label>
              <Input
                id="crewCount"
                type="number"
                value={crewCount}
                onChange={(e) => setCrewCount(e.target.value)}
                placeholder="15"
                className="mt-1.5"
                required
              />
            </div>
            <div>
              <Label htmlFor="phase">项目阶段</Label>
              <Select value={phase} onValueChange={setPhase}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="选择阶段" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Foundation">基础工程</SelectItem>
                  <SelectItem value="Framing">框架结构</SelectItem>
                  <SelectItem value="Roofing">屋顶工程</SelectItem>
                  <SelectItem value="Electrical">电气工程</SelectItem>
                  <SelectItem value="Plumbing">管道工程</SelectItem>
                  <SelectItem value="Finishing">装修收尾</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="crewDetails">人员详情</Label>
            <Textarea
              id="crewDetails"
              value={crewDetails}
              onChange={(e) => setCrewDetails(e.target.value)}
              placeholder="例如：5名电工，3名木工，2名监理..."
              className="mt-1.5"
              rows={2}
            />
          </div>
        </section>

        {/* Equipment Section */}
        <section>
          <h3 className="font-display font-semibold text-lg mb-4">设备信息</h3>
          <div>
            <Label htmlFor="equipment">使用设备（逗号分隔）</Label>
            <Input
              id="equipment"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="挖掘机、起重机、混凝土搅拌机..."
              className="mt-1.5"
            />
          </div>
          <div className="mt-4">
            <Label htmlFor="equipmentNotes">设备备注</Label>
            <Textarea
              id="equipmentNotes"
              value={equipmentNotes}
              onChange={(e) => setEquipmentNotes(e.target.value)}
              placeholder="设备状态、问题、维护情况..."
              className="mt-1.5"
              rows={2}
            />
          </div>
        </section>

        {/* Progress Section */}
        <section>
          <h3 className="font-display font-semibold text-lg mb-4">进度记录</h3>
          <div className="mb-4">
            <Label htmlFor="percentComplete">完成度 (%)</Label>
            <Input
              id="percentComplete"
              type="number"
              min="0"
              max="100"
              value={percentComplete}
              onChange={(e) => setPercentComplete(e.target.value)}
              placeholder="45"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="progressNotes">进度备注 *</Label>
            <Textarea
              id="progressNotes"
              value={progressNotes}
              onChange={(e) => setProgressNotes(e.target.value)}
              placeholder="描述今日进度、已完成任务及遇到的问题..."
              className="mt-1.5"
              rows={4}
              required
            />
          </div>
        </section>

        {/* Safety Incidents Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              安全事故
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={handleAddIncident}>
              <Plus className="w-4 h-4 mr-1" />
              添加事故
            </Button>
          </div>
          
          {incidents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4 bg-muted/20 rounded-lg">
              暂无安全事故报告
            </p>
          ) : (
            <div className="space-y-4">
              {incidents.map((incident, index) => (
                <div key={incident.id} className="p-4 bg-muted/20 rounded-lg border border-border">
                  <div className="flex items-start justify-between mb-3">
                    <Select
                      value={incident.severity}
                      onValueChange={(value) => handleUpdateIncident(index, { severity: value as SafetyIncident['severity'] })}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">低</SelectItem>
                        <SelectItem value="medium">中</SelectItem>
                        <SelectItem value="high">高</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveIncident(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <Textarea
                    value={incident.description}
                    onChange={(e) => handleUpdateIncident(index, { description: e.target.value })}
                    placeholder="描述事故情况..."
                    rows={2}
                  />
                  <label className="flex items-center gap-2 mt-3 text-sm">
                    <input
                      type="checkbox"
                      checked={incident.resolved}
                      onChange={(e) => handleUpdateIncident(index, { resolved: e.target.checked })}
                      className="rounded border-border"
                    />
                    <span className="text-muted-foreground">已解决</span>
                  </label>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Photo Upload Section */}
        <section>
          <h3 className="font-display font-semibold text-lg mb-4">照片记录</h3>
          <PhotoUploadZone photos={photos} onPhotosChange={setPhotos} />
        </section>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-border sticky bottom-0 bg-card">
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>
          取消
        </Button>
        <Button
          variant="secondary"
          onClick={() => handleSubmit('draft')}
          disabled={isSaving || !progressNotes}
        >
          <Save className="w-4 h-4 mr-2" />
          保存草稿
        </Button>
        <Button
          className="btn-primary"
          onClick={() => handleSubmit('submitted')}
          disabled={isSaving || !progressNotes || !crewCount}
        >
          <Send className="w-4 h-4 mr-2" />
          {isSaving ? '保存中...' : '提交日志'}
        </Button>
      </div>
    </div>
  );
}
