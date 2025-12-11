import { useState } from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useLogContext } from '@/context/LogContext';
import { User, UserRole, RoleConfig } from '@/types/daily-log';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, Plus, Edit, Trash2, Mail, Shield, ShieldCheck, ShieldAlert,
  Search, MoreVertical, Settings, UserPlus, Save, Lock, User as UserIcon
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Role Management Dialog Component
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

interface RoleManagementDialogProps {
  roles: RoleConfig[];
  onRolesChange: (roles: RoleConfig[]) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function RoleManagementDialog({ roles, onRolesChange, open, onOpenChange }: RoleManagementDialogProps) {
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

  const openEditRoleDialog = (role: RoleConfig) => {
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
      onRolesChange(roles.map(r => 
        r.id === editingRole.id 
          ? { ...r, name: roleName, label: roleLabel, color: roleColor, permissions: rolePermissions }
          : r
      ));
    } else {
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

  const handleDeleteRole = () => {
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
                  <Button variant="ghost" size="icon" onClick={() => openEditRoleDialog(role)}>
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
              <Button variant="destructive" onClick={handleDeleteRole}>
                删除
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

// Register Form Dialog Component
interface RegisterFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRegister: (user: { name: string; email: string; role: UserRole }) => void;
  roles: RoleConfig[];
}

function RegisterFormDialog({ open, onOpenChange, onRegister, roles }: RegisterFormDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<string>('worker');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    
    if (!name || !email || !password) {
      setError('请填写所有必填字段');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    
    if (password.length < 6) {
      setError('密码长度至少为6位');
      return;
    }
    
    setIsSubmitting(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onRegister({
      name,
      email,
      role: role as UserRole,
    });
    
    setIsSubmitting(false);
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setRole('worker');
    setError('');
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      if (!open) resetForm();
      onOpenChange(open);
    }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" />
            用户注册
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-sm text-destructive">
              {error}
            </div>
          )}
          
          <div>
            <Label htmlFor="regName" className="flex items-center gap-2">
              <UserIcon className="w-4 h-4" />
              姓名 *
            </Label>
            <Input
              id="regName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入姓名"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="regEmail" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              邮箱 *
            </Label>
            <Input
              id="regEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="请输入邮箱"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="regPassword" className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              密码 *
            </Label>
            <Input
              id="regPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码（至少6位）"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="regConfirmPassword" className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              确认密码 *
            </Label>
            <Input
              id="regConfirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              className="mt-1.5"
            />
          </div>
          
          <div>
            <Label htmlFor="regRole" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              角色
            </Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="选择角色" />
              </SelectTrigger>
              <SelectContent>
                {roles.map(r => (
                  <SelectItem key={r.id} value={r.name}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button 
            className="btn-primary" 
            onClick={handleSubmit} 
            disabled={isSubmitting || !name || !email || !password}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            {isSubmitting ? '注册中...' : '注册'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UserManagement() {
  const { users, currentUser, addUser, updateUser, deleteUser, registerUser, roles, setRoles } = useLogContext();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showRoleManagement, setShowRoleManagement] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('worker');

  const isAdmin = currentUser.role === 'admin';

  // Build roleConfig from roles state
  const roleConfig: Record<string, { icon: typeof Shield; label: string; color: string }> = {};
  roles.forEach(role => {
    roleConfig[role.name] = {
      icon: role.name === 'admin' ? ShieldAlert : role.name === 'supervisor' ? ShieldCheck : Shield,
      label: role.label,
      color: role.color,
    };
  });

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInvite = () => {
    if (!inviteEmail || !inviteName) return;
    
    addUser({
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
    });
    
    setShowInviteDialog(false);
    setInviteEmail('');
    setInviteName('');
    setInviteRole('worker');
  };

  const handleEdit = () => {
    if (!selectedUser) return;
    
    updateUser(selectedUser.id, {
      name: selectedUser.name,
      email: selectedUser.email,
      role: selectedUser.role,
    });
    
    setShowEditDialog(false);
    setSelectedUser(null);
  };

  const handleDelete = () => {
    if (!selectedUser) return;
    
    deleteUser(selectedUser.id);
    setShowDeleteDialog(false);
    setSelectedUser(null);
  };

  if (!isAdmin) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <ShieldAlert className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <h2 className="font-display font-bold text-2xl mb-2">访问被拒绝</h2>
          <p className="text-muted-foreground">
            您需要管理员权限才能访问用户管理。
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
          <h1 className="text-display text-4xl mb-2">用户管理</h1>
          <p className="text-muted-foreground">管理团队成员及其访问权限</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowRoleManagement(true)}>
            <Settings className="w-4 h-4 mr-2" />
            角色配置
          </Button>
          <Button variant="outline" onClick={() => setShowRegisterForm(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            用户注册
          </Button>
          <Button className="btn-primary" onClick={() => setShowInviteDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            邀请用户
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="card-industrial p-4 animate-slide-up">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="按姓名或邮箱搜索用户..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 animate-slide-up" style={{ animationDelay: '50ms' }}>
        {roles.map((role) => {
          const config = roleConfig[role.name];
          if (!config) return null;
          const Icon = config.icon;
          const count = users.filter(u => u.role === role.name).length;
          
          return (
            <div key={role.id} className="card-industrial p-4">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center", config.color)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-mono font-bold">{count}</p>
                  <p className="text-xs text-muted-foreground">{config.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* User List */}
      <div className="card-industrial divide-y divide-border animate-slide-up" style={{ animationDelay: '100ms' }}>
        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">未找到用户</h3>
            <p className="text-muted-foreground">
              {searchQuery ? '请尝试其他搜索词' : '邀请您的第一位团队成员'}
            </p>
          </div>
        ) : (
          filteredUsers.map((user, index) => {
            const config = roleConfig[user.role];
            const RoleIcon = config.icon;
            const isCurrentUser = user.id === currentUser.id;
            
            return (
              <div
                key={user.id}
                className="p-4 flex items-center gap-4 hover:bg-muted/20 transition-colors"
                style={{ animationDelay: `${150 + index * 30}ms` }}
              >
                <Avatar className="w-12 h-12 border-2 border-border">
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback className="bg-muted">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{user.name}</p>
                    {isCurrentUser && (
                      <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full">您</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {user.email}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={cn("status-badge", config.color, "border-current/30 bg-current/10")}>
                    <RoleIcon className="w-3 h-3" />
                    {config.label}
                  </span>
                </div>
                
                <div className="text-right text-xs text-muted-foreground">
                  <p>加入时间</p>
                  <p className="font-mono">{format(user.createdAt, 'yyyy年MM月dd日')}</p>
                </div>
                
                {!isCurrentUser && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => {
                        setSelectedUser(user);
                        setShowEditDialog(true);
                      }}>
                        <Edit className="w-4 h-4 mr-2" />
                        编辑
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => {
                          setSelectedUser(user);
                          setShowDeleteDialog(true);
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        移除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Invite Dialog */}
      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>邀请团队成员</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="inviteName">姓名</Label>
              <Input
                id="inviteName"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="张三"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="inviteEmail">邮箱地址</Label>
              <Input
                id="inviteEmail"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="zhangsan@example.com"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="inviteRole">角色</Label>
              <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as UserRole)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map(r => (
                    <SelectItem key={r.id} value={r.name}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
              取消
            </Button>
            <Button className="btn-primary" onClick={handleInvite} disabled={!inviteEmail || !inviteName}>
              发送邀请
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑用户</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="editName">姓名</Label>
                <Input
                  id="editName"
                  value={selectedUser.name}
                  onChange={(e) => setSelectedUser({ ...selectedUser, name: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="editEmail">邮箱地址</Label>
                <Input
                  id="editEmail"
                  type="email"
                  value={selectedUser.email}
                  onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="editRole">角色</Label>
                <Select 
                  value={selectedUser.role} 
                  onValueChange={(v) => setSelectedUser({ ...selectedUser, role: v as UserRole })}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(r => (
                      <SelectItem key={r.id} value={r.name}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              取消
            </Button>
            <Button onClick={handleEdit}>
              保存更改
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>移除用户</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            确定要将 <strong>{selectedUser?.name}</strong> 从团队中移除吗？此操作无法撤销。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              移除用户
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Management Dialog */}
      <RoleManagementDialog
        roles={roles}
        onRolesChange={setRoles}
        open={showRoleManagement}
        onOpenChange={setShowRoleManagement}
      />

      {/* Register Form Dialog */}
      <RegisterFormDialog
        open={showRegisterForm}
        onOpenChange={setShowRegisterForm}
        onRegister={(user) => registerUser(user)}
        roles={roles}
      />
    </div>
  );
}
