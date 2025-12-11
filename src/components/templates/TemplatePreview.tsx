import { cn } from '@/lib/utils';
import { LogTemplate, CustomField } from '@/types/daily-log';
import { 
  FileText, Type, Hash, List, Calendar as CalendarIcon, 
  Sun, Users, Wrench, AlertTriangle, Camera, CheckCircle
} from 'lucide-react';

interface TemplatePreviewProps {
  template: LogTemplate;
  className?: string;
}

const fieldTypeIcons = {
  text: Type,
  number: Hash,
  dropdown: List,
  date: CalendarIcon,
};

export function TemplatePreview({ template, className }: TemplatePreviewProps) {
  return (
    <div className={cn("card-industrial p-6", className)}>
      <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
        <FileText className="w-5 h-5 text-primary" />
        模板预览：{template.name}
      </h3>
      
      {/* Standard Fields */}
      <div className="space-y-4 mb-6">
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">标准字段</div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Sun className="w-4 h-4" />
              天气状况
            </div>
            <div className="h-8 bg-muted/30 rounded animate-pulse" />
          </div>
          
          <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Users className="w-4 h-4" />
              人员信息
            </div>
            <div className="h-8 bg-muted/30 rounded animate-pulse" />
          </div>
          
          <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Wrench className="w-4 h-4" />
              设备信息
            </div>
            <div className="h-8 bg-muted/30 rounded animate-pulse" />
          </div>
          
          <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <CheckCircle className="w-4 h-4" />
              进度记录
            </div>
            <div className="h-8 bg-muted/30 rounded animate-pulse" />
          </div>
          
          <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <AlertTriangle className="w-4 h-4" />
              安全检查
            </div>
            <div className="h-8 bg-muted/30 rounded animate-pulse" />
          </div>
          
          <div className="p-3 bg-muted/20 rounded-lg border border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Camera className="w-4 h-4" />
              照片记录
            </div>
            <div className="h-8 bg-muted/30 rounded animate-pulse" />
          </div>
        </div>
      </div>
      
      {/* Custom Fields */}
      {template.customFields.length > 0 && (
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
            自定义字段 ({template.customFields.length})
          </div>
          <div className="space-y-2">
            {template.customFields.map((field) => {
              const Icon = fieldTypeIcons[field.type];
              return (
                <div 
                  key={field.id} 
                  className="p-3 bg-primary/5 rounded-lg border border-primary/20 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{field.name}</span>
                    {field.required && (
                      <span className="text-xs text-destructive">*</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted/50 rounded">
                    {field.type === 'text' ? '文本' : 
                     field.type === 'number' ? '数字' : 
                     field.type === 'dropdown' ? '下拉选择' : '日期'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {template.customFields.length === 0 && (
        <div className="text-center py-4 text-muted-foreground text-sm">
          此模板没有自定义字段
        </div>
      )}
    </div>
  );
}
