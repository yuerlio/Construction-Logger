import { useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { LogTemplate, CustomField } from '@/types/daily-log';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  Settings, Plus, Edit, Trash2, FileText, Star, 
  Type, Hash, List, Calendar as CalendarIcon, GripVertical, X
} from 'lucide-react';

const fieldTypeConfig = {
  text: { icon: Type, label: '文本' },
  number: { icon: Hash, label: '数字' },
  dropdown: { icon: List, label: '下拉选择' },
  date: { icon: CalendarIcon, label: '日期' },
};

export function TemplateManagement() {
  const { templates, currentUser, addTemplate, updateTemplate, deleteTemplate } = useLogContext();
  
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<LogTemplate | null>(null);
  
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [templateFields, setTemplateFields] = useState<Omit<CustomField, 'value'>[]>([]);
  const [isDefault, setIsDefault] = useState(false);

  const isAdmin = currentUser.role === 'admin';

  const resetForm = () => {
    setTemplateName('');
    setTemplateDescription('');
    setTemplateFields([]);
    setIsDefault(false);
  };

  const handleAddField = () => {
    setTemplateFields([...templateFields, {
      id: `field-${Date.now()}`,
      name: '',
      type: 'text',
      required: false,
    }]);
  };

  const handleUpdateField = (index: number, updates: Partial<Omit<CustomField, 'value'>>) => {
    setTemplateFields(templateFields.map((field, i) => 
      i === index ? { ...field, ...updates } : field
    ));
  };

  const handleRemoveField = (index: number) => {
    setTemplateFields(templateFields.filter((_, i) => i !== index));
  };

  const handleCreate = () => {
    if (!templateName) return;
    
    addTemplate({
      name: templateName,
      description: templateDescription || undefined,
      customFields: templateFields.filter(f => f.name),
      isDefault,
      createdBy: currentUser.id,
    });
    
    setShowCreateDialog(false);
    resetForm();
  };

  const handleEdit = () => {
    if (!selectedTemplate || !templateName) return;
    
    updateTemplate(selectedTemplate.id, {
      name: templateName,
      description: templateDescription || undefined,
      customFields: templateFields.filter(f => f.name),
      isDefault,
    });
    
    setShowEditDialog(false);
    setSelectedTemplate(null);
    resetForm();
  };

  const handleDelete = () => {
    if (!selectedTemplate) return;
    
    deleteTemplate(selectedTemplate.id);
    setShowDeleteDialog(false);
    setSelectedTemplate(null);
  };

  const openEditDialog = (template: LogTemplate) => {
    setSelectedTemplate(template);
    setTemplateName(template.name);
    setTemplateDescription(template.description || '');
    setTemplateFields(template.customFields);
    setIsDefault(template.isDefault || false);
    setShowEditDialog(true);
  };

  if (!isAdmin) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Settings className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <h2 className="font-display font-bold text-2xl mb-2">访问被拒绝</h2>
          <p className="text-muted-foreground">
            您需要管理员权限才能管理模板。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-display text-4xl mb-2">模板管理</h1>
          <p className="text-muted-foreground">创建和自定义日志模板</p>
        </div>
        <Button className="btn-primary" onClick={() => {
          resetForm();
          setShowCreateDialog(true);
        }}>
          <Plus className="w-4 h-4 mr-2" />
          创建模板
        </Button>
      </div>

      {/* Template List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template, index) => (
          <div
            key={template.id}
            className="card-industrial p-6 animate-slide-up hover:border-primary/30 transition-all"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              {template.isDefault && (
                <span className="flex items-center gap-1 text-xs text-yellow-500">
                  <Star className="w-3 h-3 fill-current" />
                  默认
                </span>
              )}
            </div>
            
            <h3 className="font-display font-semibold text-lg mb-1">{template.name}</h3>
            {template.description && (
              <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
            )}
            
            {/* Visual Field Preview */}
            <div className="mb-4 space-y-1">
              <div className="text-xs text-muted-foreground mb-2">包含字段：</div>
              <div className="flex flex-wrap gap-1">
                <span className="text-xs px-2 py-0.5 bg-muted/30 rounded">天气</span>
                <span className="text-xs px-2 py-0.5 bg-muted/30 rounded">人员</span>
                <span className="text-xs px-2 py-0.5 bg-muted/30 rounded">设备</span>
                <span className="text-xs px-2 py-0.5 bg-muted/30 rounded">进度</span>
                <span className="text-xs px-2 py-0.5 bg-muted/30 rounded">安全</span>
                <span className="text-xs px-2 py-0.5 bg-muted/30 rounded">照片</span>
                {template.customFields.map(field => (
                  <span key={field.id} className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded">
                    {field.name}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="text-xs text-muted-foreground mb-4">
              创建于 {format(template.createdAt, 'yyyy年MM月dd日')}
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditDialog(template)}>
                <Edit className="w-4 h-4 mr-1" />
                编辑
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setSelectedTemplate(template);
                  setShowDeleteDialog(true);
                }}
                className="text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {/* Empty State / Add New Card */}
        <button
          onClick={() => {
            resetForm();
            setShowCreateDialog(true);
          }}
          className="card-industrial p-6 border-dashed hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center min-h-[250px] animate-slide-up"
          style={{ animationDelay: `${templates.length * 50}ms` }}
        >
          <Plus className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="font-medium text-muted-foreground">创建新模板</p>
        </button>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showCreateDialog || showEditDialog} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setShowEditDialog(false);
          setSelectedTemplate(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {showEditDialog ? '编辑模板' : '创建新模板'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="templateName">模板名称 *</Label>
                <Input
                  id="templateName"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="例如：标准日报模板"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="templateDescription">描述</Label>
                <Textarea
                  id="templateDescription"
                  value={templateDescription}
                  onChange={(e) => setTemplateDescription(e.target.value)}
                  placeholder="简要描述此模板..."
                  className="mt-1.5"
                  rows={2}
                />
              </div>
              <div className="flex items-center justify-between py-3 border-t border-border">
                <div>
                  <p className="text-sm font-medium">设为默认</p>
                  <p className="text-xs text-muted-foreground">新日志使用此模板</p>
                </div>
                <Switch checked={isDefault} onCheckedChange={setIsDefault} />
              </div>
            </div>

            {/* Custom Fields */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <Label>自定义字段</Label>
                <Button type="button" variant="outline" size="sm" onClick={handleAddField}>
                  <Plus className="w-4 h-4 mr-1" />
                  添加字段
                </Button>
              </div>
              
              {templateFields.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6 bg-muted/20 rounded-lg">
                  暂未添加自定义字段
                </p>
              ) : (
                <div className="space-y-3">
                  {templateFields.map((field, index) => {
                    const TypeIcon = fieldTypeConfig[field.type].icon;
                    
                    return (
                      <div key={field.id} className="p-4 bg-muted/20 rounded-lg border border-border">
                        <div className="flex items-start gap-3">
                          <div className="mt-2 cursor-grab">
                            <GripVertical className="w-4 h-4 text-muted-foreground" />
                          </div>
                          
                          <div className="flex-1 grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs">字段名称</Label>
                              <Input
                                value={field.name}
                                onChange={(e) => handleUpdateField(index, { name: e.target.value })}
                                placeholder="例如：混凝土浇筑量"
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">字段类型</Label>
                              <Select
                                value={field.type}
                                onValueChange={(v) => handleUpdateField(index, { type: v as CustomField['type'] })}
                              >
                                <SelectTrigger className="mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(fieldTypeConfig).map(([type, config]) => (
                                    <SelectItem key={type} value={type}>
                                      <span className="flex items-center gap-2">
                                        <config.icon className="w-4 h-4" />
                                        {config.label}
                                      </span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            
                            {field.type === 'dropdown' && (
                              <div className="col-span-2">
                                <Label className="text-xs">选项（逗号分隔）</Label>
                                <Input
                                  value={field.options?.join(', ') || ''}
                                  onChange={(e) => handleUpdateField(index, { 
                                    options: e.target.value.split(',').map(o => o.trim()).filter(Boolean)
                                  })}
                                  placeholder="选项1, 选项2, 选项3"
                                  className="mt-1"
                                />
                              </div>
                            )}
                            
                            <div className="col-span-2 flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`required-${field.id}`}
                                checked={field.required || false}
                                onChange={(e) => handleUpdateField(index, { required: e.target.checked })}
                                className="rounded border-border"
                              />
                              <label htmlFor={`required-${field.id}`} className="text-xs text-muted-foreground">
                                必填字段
                              </label>
                            </div>
                          </div>
                          
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveField(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowCreateDialog(false);
              setShowEditDialog(false);
              setSelectedTemplate(null);
              resetForm();
            }}>
              取消
            </Button>
            <Button 
              className="btn-primary" 
              onClick={showEditDialog ? handleEdit : handleCreate}
              disabled={!templateName}
            >
              {showEditDialog ? '保存更改' : '创建模板'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除模板</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            确定要删除 <strong>{selectedTemplate?.name}</strong> 吗？此操作无法撤销。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除模板
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
