import { useState } from 'react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { DailyLog, WeatherCondition, Photo, SafetyIncident, LogTemplate, CustomField } from '@/types/daily-log';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { PhotoUploadZone } from './PhotoUploadZone';
import { 
  Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind,
  Save, Send, Plus, Trash2, AlertTriangle, Calendar as CalendarIcon,
  FileText, ChevronRight, ChevronLeft
} from 'lucide-react';

interface QuickLogEntryProps {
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

type Step = 'date' | 'template' | 'weather' | 'crew' | 'progress' | 'safety' | 'photos' | 'review';

const steps: { id: Step; label: string }[] = [
  { id: 'date', label: '选择日期' },
  { id: 'template', label: '选择模板' },
  { id: 'weather', label: '天气状况' },
  { id: 'crew', label: '人员设备' },
  { id: 'progress', label: '进度记录' },
  { id: 'safety', label: '安全检查' },
  { id: 'photos', label: '照片记录' },
  { id: 'review', label: '确认提交' },
];

export function QuickLogEntry({ onSave, onCancel }: QuickLogEntryProps) {
  const { addLog, currentUser, templates } = useLogContext();
  
  const [currentStep, setCurrentStep] = useState<Step>('date');
  const [date, setDate] = useState<Date>(new Date());
  const [selectedTemplate, setSelectedTemplate] = useState<LogTemplate | null>(templates.find(t => t.isDefault) || null);
  
  const [weather, setWeather] = useState<WeatherCondition>('sunny');
  const [temperature, setTemperature] = useState('');
  const [humidity, setHumidity] = useState('');
  const [weatherNotes, setWeatherNotes] = useState('');
  
  const [crewCount, setCrewCount] = useState('');
  const [crewDetails, setCrewDetails] = useState('');
  const [equipment, setEquipment] = useState('');
  const [equipmentNotes, setEquipmentNotes] = useState('');
  const [phase, setPhase] = useState('');
  
  const [progressNotes, setProgressNotes] = useState('');
  const [percentComplete, setPercentComplete] = useState('');
  
  const [incidents, setIncidents] = useState<SafetyIncident[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string | number>>({});
  
  const [isSaving, setIsSaving] = useState(false);

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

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

  const handleNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex].id);
    }
  };

  const handlePrev = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex].id);
    }
  };

  const handleSubmit = async (status: 'draft' | 'submitted') => {
    setIsSaving(true);
    
    const customFields: CustomField[] = selectedTemplate?.customFields.map(field => ({
      ...field,
      value: customFieldValues[field.id] || (field.type === 'number' ? 0 : ''),
    })) || [];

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
      customFields,
      photos,
      author: currentUser,
    };

    await new Promise(resolve => setTimeout(resolve, 500));
    addLog(logData);
    setIsSaving(false);
    onSave();
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'date': return true;
      case 'template': return true;
      case 'weather': return true;
      case 'crew': return crewCount !== '';
      case 'progress': return progressNotes !== '';
      case 'safety': return true;
      case 'photos': return true;
      case 'review': return true;
      default: return true;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'date':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              选择日志日期
            </h3>
            <div className="flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                className="rounded-lg border"
              />
            </div>
            <p className="text-center text-muted-foreground">
              已选择：<span className="font-mono text-foreground">{format(date, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}</span>
            </p>
          </div>
        );

      case 'template':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              选择日志模板
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {templates.map(template => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={cn(
                    "p-4 rounded-lg border text-left transition-all",
                    selectedTemplate?.id === template.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-muted-foreground"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{template.name}</span>
                    {template.isDefault && (
                      <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-full">默认</span>
                    )}
                  </div>
                  {template.description && (
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {template.customFields.length} 个自定义字段
                  </p>
                </button>
              ))}
            </div>
          </div>
        );

      case 'weather':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg flex items-center gap-2">
              <Sun className="w-5 h-5 text-primary" />
              天气状况
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {weatherOptions.map(option => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setWeather(option.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-lg border transition-all",
                      weather === option.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-muted-foreground"
                    )}
                  >
                    <Icon className="w-8 h-8" />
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
            <div>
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
          </div>
        );

      case 'crew':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg">人员与设备</h3>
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
                    <SelectItem value="基础工程">基础工程</SelectItem>
                    <SelectItem value="框架结构">框架结构</SelectItem>
                    <SelectItem value="屋顶工程">屋顶工程</SelectItem>
                    <SelectItem value="电气工程">电气工程</SelectItem>
                    <SelectItem value="管道工程">管道工程</SelectItem>
                    <SelectItem value="装修收尾">装修收尾</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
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
            <div>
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
          </div>
        );

      case 'progress':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg">进度记录</h3>
            <div>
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
                rows={6}
                required
              />
            </div>
            
            {/* Custom Fields from Template */}
            {selectedTemplate && selectedTemplate.customFields.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-border">
                <h4 className="font-medium text-sm text-muted-foreground">自定义字段</h4>
                {selectedTemplate.customFields.map(field => (
                  <div key={field.id}>
                    <Label htmlFor={field.id}>
                      {field.name} {field.required && '*'}
                    </Label>
                    {field.type === 'text' && (
                      <Input
                        id={field.id}
                        value={customFieldValues[field.id] as string || ''}
                        onChange={(e) => setCustomFieldValues(prev => ({ ...prev, [field.id]: e.target.value }))}
                        className="mt-1.5"
                      />
                    )}
                    {field.type === 'number' && (
                      <Input
                        id={field.id}
                        type="number"
                        value={customFieldValues[field.id] as number || ''}
                        onChange={(e) => setCustomFieldValues(prev => ({ ...prev, [field.id]: parseFloat(e.target.value) }))}
                        className="mt-1.5"
                      />
                    )}
                    {field.type === 'dropdown' && field.options && (
                      <Select 
                        value={customFieldValues[field.id] as string || ''} 
                        onValueChange={(v) => setCustomFieldValues(prev => ({ ...prev, [field.id]: v }))}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'safety':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                安全检查
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddIncident}>
                <Plus className="w-4 h-4 mr-1" />
                添加事故
              </Button>
            </div>
            
            {incidents.length === 0 ? (
              <div className="text-center py-8 bg-muted/20 rounded-lg">
                <AlertTriangle className="w-12 h-12 text-green-500/50 mx-auto mb-3" />
                <p className="text-muted-foreground">暂无安全事故报告</p>
                <p className="text-sm text-muted-foreground mt-1">如有安全问题，请点击上方按钮添加</p>
              </div>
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
          </div>
        );

      case 'photos':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg">照片记录</h3>
            <PhotoUploadZone photos={photos} onPhotosChange={setPhotos} />
          </div>
        );

      case 'review':
        return (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-lg">确认提交</h3>
            <div className="space-y-3 p-4 bg-muted/20 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">日期</span>
                <span className="font-mono">{format(date, 'yyyy年MM月dd日')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">模板</span>
                <span>{selectedTemplate?.name || '无'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">天气</span>
                <span>{weatherOptions.find(w => w.value === weather)?.label}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">人员数量</span>
                <span className="font-mono">{crewCount || 0} 人</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">项目阶段</span>
                <span>{phase || '未设置'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">完成度</span>
                <span className="font-mono">{percentComplete || 0}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">安全事故</span>
                <span className={incidents.length > 0 ? 'text-destructive' : 'text-green-500'}>
                  {incidents.length} 起
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">照片数量</span>
                <span className="font-mono">{photos.length} 张</span>
              </div>
            </div>
            <div className="pt-4 border-t border-border">
              <Label className="text-muted-foreground">进度备注</Label>
              <p className="mt-1 text-sm">{progressNotes || '无'}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => setCurrentStep(step.id)}
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-mono transition-all",
                  index < currentStepIndex && "bg-primary text-primary-foreground",
                  index === currentStepIndex && "bg-primary text-primary-foreground ring-4 ring-primary/30",
                  index > currentStepIndex && "bg-muted text-muted-foreground"
                )}
              >
                {index + 1}
              </button>
              {index < steps.length - 1 && (
                <div className={cn(
                  "w-8 h-0.5 mx-1",
                  index < currentStepIndex ? "bg-primary" : "bg-muted"
                )} />
              )}
            </div>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground">
          步骤 {currentStepIndex + 1} / {steps.length}：{steps[currentStepIndex].label}
        </p>
      </div>

      {/* Step Content */}
      <div className="card-industrial p-6 mb-6 animate-fade-in">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={currentStepIndex === 0 ? onCancel : handlePrev}>
          {currentStepIndex === 0 ? '取消' : (
            <>
              <ChevronLeft className="w-4 h-4 mr-1" />
              上一步
            </>
          )}
        </Button>
        
        {currentStep === 'review' ? (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => handleSubmit('draft')}
              disabled={isSaving}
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
        ) : (
          <Button onClick={handleNext} disabled={!canProceed()}>
            下一步
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
