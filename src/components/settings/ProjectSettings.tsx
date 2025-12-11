import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Building2, MapPin, User, Image, Save, X } from 'lucide-react';
import { ProjectConfig } from '@/types/daily-log';

interface ProjectSettingsProps {
  config: ProjectConfig;
  onSave: (config: ProjectConfig) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectSettings({ config, onSave, open, onOpenChange }: ProjectSettingsProps) {
  const [companyName, setCompanyName] = useState(config.companyName);
  const [projectName, setProjectName] = useState(config.projectName);
  const [projectAddress, setProjectAddress] = useState(config.projectAddress || '');
  const [projectManager, setProjectManager] = useState(config.projectManager || '');
  const [logo, setLogo] = useState(config.logo || '');

  const handleSave = () => {
    onSave({
      companyName,
      projectName,
      projectAddress: projectAddress || undefined,
      projectManager: projectManager || undefined,
      logo: logo || undefined,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            项目设置
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="companyName" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              公司名称 *
            </Label>
            <Input
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="例如：中建一局"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="projectName" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              项目名称 *
            </Label>
            <Input
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="例如：XX商业中心项目"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="projectAddress" className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              项目地址
            </Label>
            <Textarea
              id="projectAddress"
              value={projectAddress}
              onChange={(e) => setProjectAddress(e.target.value)}
              placeholder="例如：北京市朝阳区XX路XX号"
              className="mt-1.5"
              rows={2}
            />
          </div>
          
          <div>
            <Label htmlFor="projectManager" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              项目经理
            </Label>
            <Input
              id="projectManager"
              value={projectManager}
              onChange={(e) => setProjectManager(e.target.value)}
              placeholder="例如：张三"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="logo" className="flex items-center gap-2">
              <Image className="w-4 h-4" />
              公司 Logo URL
            </Label>
            <Input
              id="logo"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="https://example.com/logo.png"
              className="mt-1.5"
            />
            {logo && (
              <div className="mt-2 p-2 bg-muted/30 rounded-lg">
                <img src={logo} alt="Logo预览" className="h-12 object-contain" />
              </div>
            )}
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4 mr-2" />
            取消
          </Button>
          <Button className="btn-primary" onClick={handleSave} disabled={!companyName || !projectName}>
            <Save className="w-4 h-4 mr-2" />
            保存设置
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
