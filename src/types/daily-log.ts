export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'windy';

export type LogStatus = 'draft' | 'submitted' | 'approved';

export type UserRole = 'admin' | 'supervisor' | 'worker' | 'safety_officer' | 'engineer' | string;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

export interface ProjectConfig {
  companyName: string;
  projectName: string;
  projectAddress?: string;
  projectManager?: string;
  logo?: string;
}

export interface RoleConfig {
  id: string;
  name: string;
  label: string;
  color: string;
  permissions: string[];
}

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  metadata?: {
    takenAt?: Date;
    location?: string;
    size?: number;
  };
  order: number;
}

export interface SafetyIncident {
  id: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  resolved: boolean;
  reportedBy: string;
}

export interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'dropdown' | 'date';
  value: string | number | Date;
  options?: string[]; // For dropdown type
  required?: boolean;
}

export interface DailyLog {
  id: string;
  date: Date;
  status: LogStatus;
  weather: {
    condition: WeatherCondition;
    temperature?: number;
    humidity?: number;
    notes?: string;
  };
  crew: {
    count: number;
    details?: string;
  };
  equipment: {
    items: string[];
    notes?: string;
  };
  progress: {
    notes: string;
    percentComplete?: number;
    phase?: string;
  };
  safetyIncidents: SafetyIncident[];
  customFields: CustomField[];
  photos: Photo[];
  author: User;
  lastModifiedBy?: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface LogTemplate {
  id: string;
  name: string;
  description?: string;
  customFields: Omit<CustomField, 'value'>[];
  isDefault?: boolean;
  createdBy: string;
  createdAt: Date;
}

export interface ExportOptions {
  dateRange?: {
    start: Date;
    end: Date;
  };
  selectedDates?: Date[];
  template: string;
  includeBranding: boolean;
  includePhotos: boolean;
}

export interface Statistics {
  totalLogs: number;
  totalPhotos: number;
  weatherBreakdown: Record<WeatherCondition, number>;
  incidentCount: number;
  averageCrewSize: number;
  logsThisMonth: number;
  logsThisWeek: number;
}
