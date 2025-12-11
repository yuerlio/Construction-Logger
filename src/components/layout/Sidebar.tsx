import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Users, 
  Download, 
  Settings,
  HardHat,
  ChevronLeft,
  ChevronRight,
  Plus,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLogContext } from '@/context/LogContext';
import { useState } from 'react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onOpenSettings?: () => void;
  onCreateLog?: () => void;
}

const navItems = [
  { id: 'dashboard', label: '仪表盘', icon: LayoutDashboard },
  { id: 'calendar', label: '日历', icon: Calendar },
  { id: 'timeline', label: '日志时间线', icon: FileText },
  { id: 'users', label: '用户管理', icon: Users },
  { id: 'export', label: '导出中心', icon: Download },
  { id: 'templates', label: '模板管理', icon: Settings },
];

export function Sidebar({ activeView, onViewChange, onOpenSettings, onCreateLog }: SidebarProps) {
  const { currentUser, projectConfig, roles } = useLogContext();
  const [collapsed, setCollapsed] = useState(false);

  // Build roleLabels from roles
  const roleLabelsMap: Record<string, string> = {};
  roles.forEach(r => {
    roleLabelsMap[r.name] = r.label;
  });

  return (
    <aside className={cn(
      "h-screen bg-[#14171c] border-r border-border flex flex-col transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Logo */}
      <div className="p-4 border-b border-border flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
          <HardHat className="w-6 h-6 text-primary" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in overflow-hidden">
            <h1 className="font-display font-bold text-lg text-foreground truncate">{projectConfig.companyName}</h1>
            <p className="text-xs text-muted-foreground font-mono truncate">{projectConfig.projectName}</p>
          </div>
        )}
      </div>

      {/* Quick Add Button */}
      {onCreateLog && (
        <div className="p-3 border-b border-border">
          <Button
            className={cn("btn-primary", collapsed ? "w-full p-2" : "w-full")}
            onClick={onCreateLog}
          >
            <Plus className="w-4 h-4" />
            {!collapsed && <span className="ml-2">添加日志</span>}
          </Button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                "hover:bg-muted/50 group",
                isActive && "bg-primary/10 text-primary border border-primary/20"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 flex-shrink-0 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )} />
              {!collapsed && (
                <span className={cn(
                  "text-sm font-medium transition-colors animate-fade-in",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Settings Button */}
      {onOpenSettings && (
        <div className="p-3 border-t border-border">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 hover:bg-muted/50 group"
          >
            <Building2 className="w-5 h-5 flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
            {!collapsed && (
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors animate-fade-in">
                项目设置
              </span>
            )}
          </button>
        </div>
      )}

      {/* Collapse Toggle */}
      <div className="p-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full justify-center"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* User Profile */}
      <div className={cn(
        "p-4 border-t border-border",
        collapsed ? "flex justify-center" : ""
      )}>
        <div className={cn(
          "flex items-center gap-3",
          collapsed && "justify-center"
        )}>
          <Avatar className="w-9 h-9 border-2 border-primary/30">
            <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
            <AvatarFallback className="bg-primary/20 text-primary text-sm">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="animate-fade-in overflow-hidden">
              <p className="text-sm font-medium text-foreground truncate">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground">{roleLabelsMap[currentUser.role] || currentUser.role}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

