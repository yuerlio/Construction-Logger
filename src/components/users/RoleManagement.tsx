import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  Shield, Plus, Edit, Trash2, X, Save, ShieldCheck, ShieldAlert
} from 'lucide-react';
import { RoleConfig } from '@/types/daily-log';

interface RoleManagementProps {
  roles: RoleConfig[];
  onRolesChange: (roles: RoleConfig[]) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const defaultColors = [
  'text-primary',
  'text-secondary',
  'text-muted-foreground',
  'text-green-500',
  'text-blue-500',
  'text-purple-500',
  'text-yellow-500',
  'text-red-500',
];

const permissionOptions = [
  { id: 'create_log', label: '创建日志' },
  { id: 'edit_log', label: '编辑日志' },
  { id: 'delete_log', label: '删除日志' },
  { id: 'approve_log', label: '审批日志' },
  { id: 'export_log', label: '导出日志' },
  { id: 'manage_users', label: '管理用户' },
  { id: 'manage_templates', label: '管理模板' },
  { id: 'manage_settings', label: '管理设置' },
];

export function RoleManagement({ roles, onRolesChange, open, onOpenChange }: RoleManagementProps) {
  const [editingRole, setEditingRole] = useState<RoleConfig | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleConfig | null>(null);

  const [roleName, setRoleName] = useState('');
  const [roleLabel, setRoleLabel] = useState('');
  const [roleColor, setRoleColor] = useState('text-muted-foreground');
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);

  const resetForm = () => {
    setRoleName('');
    setRoleLabel('');
    setRoleColor('text-muted-foreground');
    setRolePermissions([]);
    setEditingRole(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setShowEditDialog(true);
  };

  const openEditDialog = (role: RoleConfig) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleLabel(role.label);
    setRoleColor(role.color);
    setRolePermissions(role.permissions);
    setShowEditDialog(true);
  };

  const handleSave = () => {
    if (!roleName || !roleLabel) return;

    if (editingRole) {
      // Update existing role
      onRolesChange(roles.map(r => 
        r.id === editingRole.id 
          ? { ...r, name: roleName, label: roleLabel, color: roleColor, permissions: rolePermissions }
          : r
      ));
    } else {
      // Create new role
      const newRole: RoleConfig = {
        id: `role-${Date.now()}`,
        name: roleName.toLowerCase().replace(/\s+/g, '_'),
        label: roleLabel,
        color: roleColor,
        permissions: rolePermissions,
      };
      onRolesChange([...roles, newRole]);
    }

    setShowEditDialog(false);
    resetForm();
  };

  const handleDelete = () => {
    if (!roleToDelete) return;
    onRolesChange(roles.filter(r => r.id !== roleToDelete.id));
    setShowDeleteConfirm(false);
    setRoleToDelete(null);
  };

  const togglePermission = (permId: string) => {
    setRolePermissions(prev => 
      prev.includes(permId) 
        ? prev.filter(p => p !== permId)
        : [...prev, permId]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            角色管理
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Role List */}
          <div className="space-y-2">
            {roles.map((role) => (
              <div 
                key={role.id}
                className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className={cn("w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center", role.color)}>
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium">{role.label}</p>
                    <p className="text-xs text-muted-foreground font-mono">{role.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {role.permissions.length} 项权限
                  </span>
                  <Button variant="ghost" size="icon" onClick={() => openEditDialog(role)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  {!['admin', 'supervisor', 'worker'].includes(role.name) && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => {
                        setRoleToDelete(role);
                        setShowDeleteConfirm(true);
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add Role Button */}
          <Button variant="outline" className="w-full" onClick={openCreateDialog}>
            <Plus className="w-4 h-4 mr-2" />
            添加角色
          </Button>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            关闭
          </Button>
        </DialogFooter>

        {/* Edit/Create Role Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingRole ? '编辑角色' : '创建角色'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="roleLabel">角色名称 *</Label>
                <Input
                  id="roleLabel"
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  placeholder="例如：质检员"
                  className="mt-1.5"
                />
              </div>
              
              <div>
                <Label htmlFor="roleName">角色标识 *</Label>
                <Input
                  id="roleName"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="例如：quality_inspector"
                  className="mt-1.5 font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1">用于系统识别，建议使用英文小写和下划线</p>
              </div>
              
              <div>
                <Label>颜色</Label>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {defaultColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setRoleColor(color)}
                      className={cn(
                        "w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all",
                        roleColor === color ? "border-primary" : "border-transparent"
                      )}
                    >
                      <Shield className={cn("w-4 h-4", color)} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <Label>权限</Label>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  {permissionOptions.map((perm) => (
                    <label 
                      key={perm.id}
                      className={cn(
                        "flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all",
                        rolePermissions.includes(perm.id) 
                          ? "border-primary bg-primary/10" 
                          : "border-border hover:border-muted-foreground"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={rolePermissions.includes(perm.id)}
                        onChange={() => togglePermission(perm.id)}
                        className="rounded border-border"
                      />
                      <span className="text-sm">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                取消
              </Button>
              <Button className="btn-primary" onClick={handleSave} disabled={!roleName || !roleLabel}>
                <Save className="w-4 h-4 mr-2" />
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>删除角色</DialogTitle>
            </DialogHeader>
            <p className="text-muted-foreground">
              确定要删除角色 <strong>{roleToDelete?.label}</strong> 吗？此操作无法撤销。
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                取消
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                删除
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
