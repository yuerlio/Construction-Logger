import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { DailyLog, WeatherCondition } from '@/types/daily-log';
import { useLogContext } from '@/context/LogContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind,
  ArrowLeft, Edit, Download, Trash2, CheckCircle, Clock, FileText,
  Users, Wrench, AlertTriangle, Camera, Thermometer, Droplets, Printer
} from 'lucide-react';
import { useState, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface LogDetailViewProps {
  log: DailyLog;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onExport: () => void;
}

const weatherIcons: Record<WeatherCondition, typeof Sun> = {
  sunny: Sun,
  cloudy: Cloud,
  rainy: CloudRain,
  stormy: CloudLightning,
  snowy: Snowflake,
  windy: Wind,
};

const weatherLabels: Record<WeatherCondition, string> = {
  sunny: '晴天',
  cloudy: '多云',
  rainy: '雨天',
  stormy: '暴风雨',
  snowy: '雪天',
  windy: '大风',
};

const statusConfig = {
  draft: { icon: Clock, label: '草稿', class: 'status-draft' },
  submitted: { icon: FileText, label: '已提交', class: 'status-submitted' },
  approved: { icon: CheckCircle, label: '已批准', class: 'status-approved' },
};

export function LogDetailView({ log, onBack, onEdit, onDelete, onExport }: LogDetailViewProps) {
  const { currentUser, updateLog, projectConfig } = useLogContext();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const WeatherIcon = weatherIcons[log.weather.condition];
  const StatusIcon = statusConfig[log.status].icon;
  const canEdit = currentUser.role === 'admin' || currentUser.id === log.author.id;
  const canApprove = currentUser.role === 'admin' && log.status === 'submitted';

  const handleApprove = () => {
    updateLog(log.id, { status: 'approved' });
  };

  const handleDelete = () => {
    onDelete();
    setShowDeleteConfirm(false);
  };

  const handleDirectExport = async () => {
    setIsExporting(true);
    
    try {
      // Create a hidden container for PDF content
      const container = document.createElement('div');
      container.style.cssText = `
        position: absolute;
        left: -9999px;
        top: 0;
        width: 794px;
        padding: 40px;
        background: white;
        font-family: 'Manrope', 'Microsoft YaHei', 'SimHei', sans-serif;
      `;
      
      // Build HTML content
      container.innerHTML = `
        <div style="color: #ff6b35; font-size: 24px; font-weight: bold; margin-bottom: 8px;">
          ${projectConfig.companyName}
        </div>
        <div style="color: #666; font-size: 18px; margin-bottom: 16px;">
          ${projectConfig.projectName}
        </div>
        <div style="font-size: 32px; font-weight: bold; margin-bottom: 24px;">
          施工日志
        </div>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        
        <div style="margin-bottom: 8px; font-size: 16px;">
          <strong>日期：</strong>${format(log.date, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
        </div>
        <div style="margin-bottom: 8px; font-size: 16px;">
          <strong>状态：</strong>${statusConfig[log.status].label}
        </div>
        <div style="margin-bottom: 16px; font-size: 16px;">
          <strong>作者：</strong>${log.author.name}
        </div>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        
        <div style="color: #ff6b35; font-size: 18px; font-weight: bold; margin-bottom: 12px;">
          天气状况
        </div>
        <div style="margin-bottom: 8px; font-size: 14px;">
          <strong>天气：</strong>${weatherLabels[log.weather.condition]}
        </div>
        ${log.weather.temperature !== undefined ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>温度：</strong>${log.weather.temperature}°C</div>` : ''}
        ${log.weather.humidity !== undefined ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>湿度：</strong>${log.weather.humidity}%</div>` : ''}
        ${log.weather.notes ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>备注：</strong>${log.weather.notes}</div>` : ''}
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        
        <div style="color: #ff6b35; font-size: 18px; font-weight: bold; margin-bottom: 12px;">
          人员信息
        </div>
        <div style="margin-bottom: 8px; font-size: 14px;">
          <strong>人数：</strong>${log.crew.count} 人
        </div>
        ${log.crew.details ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>详情：</strong>${log.crew.details}</div>` : ''}
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        
        <div style="color: #ff6b35; font-size: 18px; font-weight: bold; margin-bottom: 12px;">
          设备信息
        </div>
        <div style="margin-bottom: 8px; font-size: 14px;">
          <strong>设备：</strong>${log.equipment.items.join('、') || '无'}
        </div>
        ${log.equipment.notes ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>备注：</strong>${log.equipment.notes}</div>` : ''}
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        
        <div style="color: #ff6b35; font-size: 18px; font-weight: bold; margin-bottom: 12px;">
          进度记录
        </div>
        ${log.progress.percentComplete !== undefined ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>完成度：</strong>${log.progress.percentComplete}%</div>` : ''}
        ${log.progress.phase ? `<div style="margin-bottom: 8px; font-size: 14px;"><strong>阶段：</strong>${log.progress.phase}</div>` : ''}
        <div style="margin-bottom: 8px; font-size: 14px;">
          <strong>备注：</strong>${log.progress.notes}
        </div>
        
        ${log.safetyIncidents.length > 0 ? `
          <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
          <div style="color: #dc2626; font-size: 18px; font-weight: bold; margin-bottom: 12px;">
            安全事故 (${log.safetyIncidents.length})
          </div>
          ${log.safetyIncidents.map((incident, index) => {
            const severityLabel = incident.severity === 'high' ? '高' : incident.severity === 'medium' ? '中' : '低';
            return `<div style="margin-bottom: 8px; font-size: 14px;">${index + 1}. [${severityLabel}级] ${incident.description}${incident.resolved ? ' (已解决)' : ''}</div>`;
          }).join('')}
        ` : ''}
        
        <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
        <div style="color: #999; font-size: 12px; margin-bottom: 4px;">
          照片数量：${log.photos.length} 张
        </div>
        <div style="color: #999; font-size: 12px;">
          创建时间：${format(log.createdAt, 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
        </div>
      `;
      
      document.body.appendChild(container);
      
      // Convert to canvas
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      document.body.removeChild(container);
      
      // Create PDF from canvas
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pageWidth = 210;
      const pageHeight = 297;
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 10;
      
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 20;
      
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight - 20;
      }
      
      // Save PDF
      pdf.save(`施工日志_${format(log.date, 'yyyy-MM-dd')}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
    }
    
    setIsExporting(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          返回
        </Button>
        <div className="flex items-center gap-2">
          {canApprove && (
            <Button variant="outline" onClick={handleApprove} className="text-green-500 border-green-500/30 hover:bg-green-500/10">
              <CheckCircle className="w-4 h-4 mr-2" />
              批准
            </Button>
          )}
          <Button variant="outline" onClick={handleDirectExport} disabled={isExporting}>
            <Printer className="w-4 h-4 mr-2" />
            {isExporting ? '导出中...' : '直接导出'}
          </Button>
          <Button variant="outline" onClick={onExport}>
            <Download className="w-4 h-4 mr-2" />
            导出中心
          </Button>
          {canEdit && (
            <>
              <Button variant="outline" onClick={onEdit}>
                <Edit className="w-4 h-4 mr-2" />
                编辑
              </Button>
              <Button variant="outline" onClick={() => setShowDeleteConfirm(true)} className="text-destructive border-destructive/30 hover:bg-destructive/10">
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Title Card */}
        <div className="card-industrial p-6 animate-slide-up">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={cn("status-badge", statusConfig[log.status].class)}>
                  <StatusIcon className="w-3 h-3" />
                  {statusConfig[log.status].label}
                </span>
                {log.progress.phase && (
                  <span className="text-sm font-mono text-muted-foreground">
                    阶段：{log.progress.phase}
                  </span>
                )}
              </div>
              <h1 className="font-display font-bold text-3xl mb-1">
                {format(log.date, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
              </h1>
              <p className="text-muted-foreground text-sm">
                创建于 {format(log.createdAt, 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
                {log.updatedAt > log.createdAt && (
                  <> · 更新于 {format(log.updatedAt, 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}</>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10 border-2 border-border">
                <AvatarImage src={log.author.avatar} />
                <AvatarFallback>{log.author.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="text-right">
                <p className="text-sm font-medium">{log.author.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{log.author.role === 'admin' ? '管理员' : log.author.role === 'supervisor' ? '监理' : '工人'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Card */}
        <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '50ms' }}>
          <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
            <WeatherIcon className="w-5 h-5 text-primary" />
            天气状况
          </h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-muted/30 rounded-lg p-4 text-center">
              <WeatherIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm font-medium">{weatherLabels[log.weather.condition]}</p>
            </div>
            {log.weather.temperature !== undefined && (
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <Thermometer className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">{log.weather.temperature}°C</p>
              </div>
            )}
            {log.weather.humidity !== undefined && (
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <Droplets className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">{log.weather.humidity}%</p>
              </div>
            )}
          </div>
          {log.weather.notes && (
            <p className="text-sm text-muted-foreground mt-4">{log.weather.notes}</p>
          )}
        </div>

        {/* Crew & Equipment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              人员信息
            </h2>
            <div className="text-metric text-4xl mb-2">{log.crew.count}</div>
            <p className="text-sm text-muted-foreground">现场工人数</p>
            {log.crew.details && (
              <p className="text-sm mt-4 p-3 bg-muted/30 rounded-lg">{log.crew.details}</p>
            )}
          </div>

          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '150ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-primary" />
              设备信息
            </h2>
            {log.equipment.items.length > 0 ? (
              <div className="flex flex-wrap gap-2 mb-4">
                {log.equipment.items.map((item, i) => (
                  <span key={i} className="px-3 py-1 bg-muted/50 rounded-full text-sm">
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">暂无设备记录</p>
            )}
            {log.equipment.notes && (
              <p className="text-sm p-3 bg-muted/30 rounded-lg">{log.equipment.notes}</p>
            )}
          </div>
        </div>

        {/* Progress Notes */}
        <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <h2 className="font-display font-semibold text-lg mb-4">进度记录</h2>
          {log.progress.percentComplete !== undefined && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">完成度</span>
                <span className="font-mono text-lg">{log.progress.percentComplete}%</span>
              </div>
              <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${log.progress.percentComplete}%` }}
                />
              </div>
            </div>
          )}
          <p className="text-foreground whitespace-pre-wrap">{log.progress.notes}</p>
        </div>

        {/* Safety Incidents */}
        {log.safetyIncidents.length > 0 && (
          <div className="card-industrial p-6 border-destructive/30 animate-slide-up" style={{ animationDelay: '250ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              安全事故 ({log.safetyIncidents.length})
            </h2>
            <div className="space-y-3">
              {log.safetyIncidents.map((incident) => (
                <div key={incident.id} className="p-4 bg-muted/20 rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn(
                      "status-badge",
                      incident.severity === 'high' && "bg-red-500/20 text-red-400 border-red-500/50",
                      incident.severity === 'medium' && "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
                      incident.severity === 'low' && "bg-blue-500/20 text-blue-400 border-blue-500/50"
                    )}>
                      {incident.severity === 'high' ? '高' : incident.severity === 'medium' ? '中' : '低'}级
                    </span>
                    {incident.resolved && (
                      <span className="text-xs text-green-400 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        已解决
                      </span>
                    )}
                  </div>
                  <p className="text-sm">{incident.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">报告人：{incident.reportedBy}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Photos */}
        {log.photos.length > 0 && (
          <div className="card-industrial p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5 text-primary" />
              照片记录 ({log.photos.length})
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {log.photos.map((photo, index) => (
                <button
                  key={photo.id}
                  onClick={() => {
                    setLightboxIndex(index);
                    setLightboxOpen(true);
                  }}
                  className="aspect-square rounded-lg overflow-hidden bg-muted group"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || `照片 ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl bg-black/95 border-none">
          <DialogHeader>
            <DialogTitle className="text-white">
              {log.photos[lightboxIndex]?.caption || `照片 ${lightboxIndex + 1}`}
            </DialogTitle>
          </DialogHeader>
          {log.photos[lightboxIndex] && (
            <img
              src={log.photos[lightboxIndex].url.replace('w=400', 'w=1200')}
              alt=""
              className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除日志</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            确定要删除这条日志吗？此操作无法撤销。
          </p>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
