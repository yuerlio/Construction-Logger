import React, { createContext, useContext, useState, useCallback } from 'react';
import { DailyLog, User, LogTemplate, Statistics, ProjectConfig, UserRole, RoleConfig } from '@/types/daily-log';
import { mockLogs, mockUsers, mockTemplates, currentUser, calculateStatistics } from '@/lib/mock-data';

const defaultProjectConfig: ProjectConfig = {
  companyName: '中建一局',
  projectName: 'XX商业中心项目',
  projectAddress: '北京市朝阳区XX路XX号',
  projectManager: '陈建国',
};

const defaultRoles: RoleConfig[] = [
  { id: 'role-admin', name: 'admin', label: '管理员', color: 'text-primary', permissions: ['create_log', 'edit_log', 'delete_log', 'approve_log', 'export_log', 'manage_users', 'manage_templates', 'manage_settings'] },
  { id: 'role-supervisor', name: 'supervisor', label: '监理', color: 'text-secondary', permissions: ['create_log', 'edit_log', 'approve_log', 'export_log'] },
  { id: 'role-worker', name: 'worker', label: '工人', color: 'text-muted-foreground', permissions: ['create_log', 'edit_log'] },
  { id: 'role-safety', name: 'safety_officer', label: '安全员', color: 'text-green-500', permissions: ['create_log', 'edit_log', 'export_log'] },
  { id: 'role-engineer', name: 'engineer', label: '工程师', color: 'text-blue-500', permissions: ['create_log', 'edit_log', 'export_log'] },
];

interface LogContextType {
  logs: DailyLog[];
  users: User[];
  templates: LogTemplate[];
  currentUser: User;
  statistics: Statistics;
  selectedDate: Date;
  projectConfig: ProjectConfig;
  roles: RoleConfig[];
  setSelectedDate: (date: Date) => void;
  setProjectConfig: (config: ProjectConfig) => void;
  setRoles: (roles: RoleConfig[]) => void;
  addLog: (log: Omit<DailyLog, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateLog: (id: string, updates: Partial<DailyLog>) => void;
  deleteLog: (id: string) => void;
  getLogByDate: (date: Date) => DailyLog | undefined;
  getLogById: (id: string) => DailyLog | undefined;
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  registerUser: (user: { name: string; email: string; role: UserRole }) => void;
  addTemplate: (template: Omit<LogTemplate, 'id' | 'createdAt'>) => void;
  updateTemplate: (id: string, updates: Partial<LogTemplate>) => void;
  deleteTemplate: (id: string) => void;
}

const LogContext = createContext<LogContextType | undefined>(undefined);

export function LogProvider({ children }: { children: React.ReactNode }) {
  const [logs, setLogs] = useState<DailyLog[]>(mockLogs);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [templates, setTemplates] = useState<LogTemplate[]>(mockTemplates);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [projectConfig, setProjectConfig] = useState<ProjectConfig>(defaultProjectConfig);
  const [roles, setRoles] = useState<RoleConfig[]>(defaultRoles);

  const statistics = calculateStatistics(logs);

  const addLog = useCallback((log: Omit<DailyLog, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLog: DailyLog = {
      ...log,
      id: `log-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setLogs(prev => [newLog, ...prev].sort((a, b) => b.date.getTime() - a.date.getTime()));
  }, []);

  const updateLog = useCallback((id: string, updates: Partial<DailyLog>) => {
    setLogs(prev => prev.map(log => 
      log.id === id ? { ...log, ...updates, updatedAt: new Date() } : log
    ));
  }, []);

  const deleteLog = useCallback((id: string) => {
    setLogs(prev => prev.filter(log => log.id !== id));
  }, []);

  const getLogByDate = useCallback((date: Date) => {
    return logs.find(log => 
      log.date.toDateString() === date.toDateString()
    );
  }, [logs]);

  const getLogById = useCallback((id: string) => {
    return logs.find(log => log.id === id);
  }, [logs]);

  const addUser = useCallback((user: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date(),
    };
    setUsers(prev => [...prev, newUser]);
  }, []);

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(user => 
      user.id === id ? { ...user, ...updates } : user
    ));
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(user => user.id !== id));
  }, []);

  const registerUser = useCallback((user: { name: string; email: string; role: UserRole }) => {
    const newUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date(),
    };
    setUsers(prev => [...prev, newUser]);
  }, []);

  const addTemplate = useCallback((template: Omit<LogTemplate, 'id' | 'createdAt'>) => {
    const newTemplate: LogTemplate = {
      ...template,
      id: `template-${Date.now()}`,
      createdAt: new Date(),
    };
    setTemplates(prev => [...prev, newTemplate]);
  }, []);

  const updateTemplate = useCallback((id: string, updates: Partial<LogTemplate>) => {
    setTemplates(prev => prev.map(template => 
      template.id === id ? { ...template, ...updates } : template
    ));
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(template => template.id !== id));
  }, []);

  return (
    <LogContext.Provider value={{
      logs,
      users,
      templates,
      currentUser,
      statistics,
      selectedDate,
      projectConfig,
      roles,
      setSelectedDate,
      setProjectConfig,
      setRoles,
      addLog,
      updateLog,
      deleteLog,
      getLogByDate,
      getLogById,
      addUser,
      updateUser,
      deleteUser,
      registerUser,
      addTemplate,
      updateTemplate,
      deleteTemplate,
    }}>
      {children}
    </LogContext.Provider>
  );
}

export function useLogContext() {
  const context = useContext(LogContext);
  if (context === undefined) {
    throw new Error('useLogContext must be used within a LogProvider');
  }
  return context;
}
