import { DailyLog, User, LogTemplate, Statistics, WeatherCondition } from '@/types/daily-log';

export const mockUsers: User[] = [
  {
    id: '1',
    name: '陈建国',
    email: 'chen.jianguo@construction.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    name: '李明华',
    email: 'li.minghua@construction.com',
    role: 'supervisor',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '3',
    name: '王大伟',
    email: 'wang.dawei@construction.com',
    role: 'worker',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    createdAt: new Date('2024-02-01'),
  },
];

export const currentUser = mockUsers[0];

const generateMockLogs = (): DailyLog[] => {
  const logs: DailyLog[] = [];
  const weatherConditions: WeatherCondition[] = ['sunny', 'cloudy', 'rainy', 'stormy', 'windy'];
  const phases = ['基础工程', '框架结构', '屋顶工程', '电气工程', '管道工程', '装修收尾'];
  
  // Generate logs for the past 30 days
  for (let i = 0; i < 25; i++) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    const hasIncident = Math.random() > 0.8;
    
    logs.push({
      id: `log-${i + 1}`,
      date: date,
      status: ['draft', 'submitted', 'approved'][Math.floor(Math.random() * 3)] as DailyLog['status'],
      weather: {
        condition: weatherConditions[Math.floor(Math.random() * weatherConditions.length)],
        temperature: Math.floor(Math.random() * 30) + 10,
        humidity: Math.floor(Math.random() * 50) + 30,
        notes: Math.random() > 0.5 ? '预计全天晴朗' : undefined,
      },
      crew: {
        count: Math.floor(Math.random() * 20) + 5,
        details: `${Math.floor(Math.random() * 5) + 2}名电工，${Math.floor(Math.random() * 5) + 2}名木工，${Math.floor(Math.random() * 3) + 1}名监理`,
      },
      equipment: {
        items: ['挖掘机', '起重机', '混凝土搅拌机', '脚手架'].slice(0, Math.floor(Math.random() * 4) + 1),
        notes: '所有设备运行正常',
      },
      progress: {
        notes: `完成${['基础施工', 'A区框架', '二层电气布线', '管道安装'][Math.floor(Math.random() * 4)]}。工程按计划进行。`,
        percentComplete: Math.floor(Math.random() * 100),
        phase: phases[Math.floor(Math.random() * phases.length)],
      },
      safetyIncidents: hasIncident ? [{
        id: `incident-${i}`,
        description: '在装卸区发现轻微滑倒隐患',
        severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
        resolved: Math.random() > 0.3,
        reportedBy: mockUsers[Math.floor(Math.random() * mockUsers.length)].name,
      }] : [],
      customFields: [],
      photos: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, j) => ({
        id: `photo-${i}-${j}`,
        url: `https://images.unsplash.com/photo-${[
          '1504307651254-35680f356dfd',
          '1541888946425-d81bb19240f5',
          '1503387762-592deb58ef4e',
          '1486406146926-c627a92ad1ab',
          '1517581177684-1a54e4e6e6f3',
        ][j % 5]}?w=400&q=80`,
        caption: ['基础进度', '钢结构框架', '混凝土浇筑', '现场概览', '设备布置'][j % 5],
        order: j,
      })),
      author: mockUsers[Math.floor(Math.random() * mockUsers.length)],
      createdAt: date,
      updatedAt: date,
    });
  }
  
  return logs.sort((a, b) => b.date.getTime() - a.date.getTime());
};

export const mockLogs = generateMockLogs();

export const mockTemplates: LogTemplate[] = [
  {
    id: 'template-1',
    name: '标准日报模板',
    description: '施工日志默认模板',
    customFields: [
      { id: 'cf-1', name: '混凝土浇筑量 (m³)', type: 'number', required: false },
      { id: 'cf-2', name: '钢材安装量 (吨)', type: 'number', required: false },
    ],
    isDefault: true,
    createdBy: '1',
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 'template-2',
    name: '安全重点报告',
    description: '增强安全追踪的模板',
    customFields: [
      { id: 'cf-3', name: '是否进行安全交底', type: 'dropdown', options: ['是', '否'], required: true },
      { id: 'cf-4', name: 'PPE合规率 (%)', type: 'number', required: true },
    ],
    isDefault: false,
    createdBy: '1',
    createdAt: new Date('2024-02-01'),
  },
];

export const calculateStatistics = (logs: DailyLog[]): Statistics => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());

  const weatherBreakdown: Record<WeatherCondition, number> = {
    sunny: 0,
    cloudy: 0,
    rainy: 0,
    stormy: 0,
    snowy: 0,
    windy: 0,
  };

  let totalPhotos = 0;
  let totalIncidents = 0;
  let totalCrew = 0;
  let logsThisMonth = 0;
  let logsThisWeek = 0;

  logs.forEach(log => {
    weatherBreakdown[log.weather.condition]++;
    totalPhotos += log.photos.length;
    totalIncidents += log.safetyIncidents.length;
    totalCrew += log.crew.count;
    
    if (log.date >= startOfMonth) logsThisMonth++;
    if (log.date >= startOfWeek) logsThisWeek++;
  });

  return {
    totalLogs: logs.length,
    totalPhotos,
    weatherBreakdown,
    incidentCount: totalIncidents,
    averageCrewSize: logs.length > 0 ? Math.round(totalCrew / logs.length) : 0,
    logsThisMonth,
    logsThisWeek,
  };
};
