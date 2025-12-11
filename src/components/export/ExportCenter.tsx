import { useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-picker-with-range';
import { Progress } from '@/components/ui/progress';
import { 
  Download, FileText, Calendar, CheckCircle, Loader2, 
  Image, Building2, Archive
} from 'lucide-react';
import { DateRange } from 'react-day-picker';

type ExportType = 'single' | 'range' | 'batch';

export function ExportCenter() {
  const { logs, templates } = useLogContext();
  
  const [exportType, setExportType] = useState<ExportType>('range');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]?.id || '');
  const [includePhotos, setIncludePhotos] = useState(true);
  const [includeBranding, setIncludeBranding] = useState(true);
  
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportComplete, setExportComplete] = useState(false);

  const logsInRange = logs.filter(log => {
    if (exportType === 'range' && dateRange?.from && dateRange?.to) {
      return log.date >= dateRange.from && log.date <= dateRange.to;
    }
    return false;
  });

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);
    setExportComplete(false);

    // Simulate export progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setExportProgress(i);
    }

    setIsExporting(false);
    setExportComplete(true);

    // Reset after showing success
    setTimeout(() => {
      setExportComplete(false);
    }, 3000);
  };

  const canExport = exportType === 'range' 
    ? dateRange?.from && dateRange?.to && logsInRange.length > 0
    : selectedDates.length > 0;

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-display text-4xl mb-2">导出中心</h1>
        <p className="text-muted-foreground">从施工日志生成 PDF 报告</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Export Options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Export Type Selection */}
          <div className="card-industrial p-6 animate-slide-up">
            <h2 className="font-display font-semibold text-lg mb-4">导出类型</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'single', label: '单日', icon: FileText, desc: '导出单条日志' },
                { id: 'range', label: '日期范围', icon: Calendar, desc: '导出一段时间' },
                { id: 'batch', label: '批量导出', icon: Archive, desc: '选择多个日期' },
              ].map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setExportType(type.id as ExportType)}
                    className={cn(
                      "p-4 rounded-lg border text-left transition-all",
                      exportType === type.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-muted-foreground"
                    )}
                  >
                    <Icon className={cn(
                      "w-6 h-6 mb-2",
                      exportType === type.id ? "text-primary" : "text-muted-foreground"
                    )} />
                    <p className="font-medium text-sm">{type.label}</p>
                    <p className="text-xs text-muted-foreground">{type.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Selection */}
          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '50ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4">选择日期</h2>
            
            {exportType === 'range' && (
              <div>
                <Label className="mb-2 block">日期范围</Label>
                <DatePickerWithRange date={dateRange} setDate={setDateRange} />
                {dateRange?.from && dateRange?.to && (
                  <p className="text-sm text-muted-foreground mt-3">
                    在选定范围内找到 <span className="font-mono text-foreground">{logsInRange.length}</span> 条日志
                  </p>
                )}
              </div>
            )}

            {exportType === 'single' && (
              <div>
                <Label className="mb-2 block">选择日期</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="选择有日志的日期" />
                  </SelectTrigger>
                  <SelectContent>
                    {logs.slice(0, 10).map(log => (
                      <SelectItem key={log.id} value={log.id}>
                        {format(log.date, 'yyyy年MM月dd日')} - {log.status === 'draft' ? '草稿' : log.status === 'submitted' ? '已提交' : '已批准'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {exportType === 'batch' && (
              <div>
                <Label className="mb-2 block">选择多个日期</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-1">
                  {logs.slice(0, 20).map(log => (
                    <button
                      key={log.id}
                      onClick={() => {
                        setSelectedDates(prev => 
                          prev.includes(log.date)
                            ? prev.filter(d => d !== log.date)
                            : [...prev, log.date]
                        );
                      }}
                      className={cn(
                        "p-2 rounded-lg border text-left text-sm transition-all",
                        selectedDates.includes(log.date)
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-muted-foreground"
                      )}
                    >
                      <p className="font-mono text-xs">{format(log.date, 'yyyy年MM月dd日')}</p>
                      <p className="text-xs text-muted-foreground capitalize">{log.status === 'draft' ? '草稿' : log.status === 'submitted' ? '已提交' : '已批准'}</p>
                    </button>
                  ))}
                </div>
                {selectedDates.length > 0 && (
                  <p className="text-sm text-muted-foreground mt-3">
                    已选择 <span className="font-mono text-foreground">{selectedDates.length}</span> 个日期
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Export Options */}
          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4">导出选项</h2>
            
            <div className="space-y-4">
              <div>
                <Label className="mb-2 block">PDF 模板</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择模板" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map(template => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-border">
                <div className="flex items-center gap-3">
                  <Image className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">包含照片</p>
                    <p className="text-xs text-muted-foreground">在 PDF 中嵌入上传的照片</p>
                  </div>
                </div>
                <Switch checked={includePhotos} onCheckedChange={setIncludePhotos} />
              </div>

              <div className="flex items-center justify-between py-3 border-t border-border">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">包含品牌</p>
                    <p className="text-xs text-muted-foreground">添加公司 Logo 和页眉</p>
                  </div>
                </div>
                <Switch checked={includeBranding} onCheckedChange={setIncludeBranding} />
              </div>
            </div>
          </div>
        </div>

        {/* Export Preview & Action */}
        <div className="space-y-6">
          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '150ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4">导出摘要</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">导出类型</span>
                <span className="font-medium">{exportType === 'single' ? '单日' : exportType === 'range' ? '日期范围' : '批量'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">导出日志数</span>
                <span className="font-mono">{exportType === 'range' ? logsInRange.length : selectedDates.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">包含照片</span>
                <span>{includePhotos ? '是' : '否'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">包含品牌</span>
                <span>{includeBranding ? '是' : '否'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">输出格式</span>
                <span>{exportType === 'batch' || (exportType === 'range' && logsInRange.length > 1) ? 'ZIP 压缩包' : 'PDF'}</span>
              </div>
            </div>

            {/* Export Progress */}
            {isExporting && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">生成中...</span>
                  <span className="font-mono text-sm">{exportProgress}%</span>
                </div>
                <Progress value={exportProgress} className="h-2" />
              </div>
            )}

            {/* Export Complete */}
            {exportComplete && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3 animate-scale-in">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-green-500">导出完成！</p>
                  <p className="text-xs text-green-500/70">下载应该会自动开始</p>
                </div>
              </div>
            )}

            <Button 
              className="w-full btn-primary" 
              onClick={handleExport}
              disabled={!canExport || isExporting}
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  生成导出
                </>
              )}
            </Button>
          </div>

          {/* Recent Exports */}
          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4">最近导出</h2>
            <div className="space-y-3">
              {[
                { date: '2024年1月15-20日', type: '范围', size: '2.4 MB' },
                { date: '2024年1月10日', type: '单日', size: '856 KB' },
                { date: '2024年1月1-7日', type: '批量', size: '5.1 MB' },
              ].map((export_, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{export_.date}</p>
                    <p className="text-xs text-muted-foreground">{export_.type} • {export_.size}</p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
