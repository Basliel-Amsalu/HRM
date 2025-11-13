export type UserRole = 'admin' | 'manager' | 'employee';

export interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  options?: string[];
}

export interface WorkflowStage {
  id: string;
  name: string;
  color: string;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  stages: WorkflowStage[];
}

export interface OrganizationSettings {
  customEmployeeFields: CustomField[];
  workflowTemplates: WorkflowTemplate[];
  attendancePolicy?: {
    type: 'fixed' | 'flexible' | 'hourly';
    requiredHours?: number;
    checkInWindow?: string;
    gracePeriod?: number;
  };
  theme?: 'light' | 'dark' | 'system';
}

export interface Organization {
  id: string;
  name: string;
  owner_id: string;
  settings: OrganizationSettings;
  created_at: string;
}

export interface Employee {
  id: string;
  organization_id: string;
  first_name: string;
  last_name: string;
  email: string;
  status: 'active' | 'onboarding' | 'inactive';
  custom_data: Record<string, any>;
  created_at: string;
  roles?: any[];
}

export interface WorkflowInstance {
  id: string;
  organization_id: string;
  initiator_id: string;
  template_id: string;
  current_stage: string;
  data: Record<string, any>;
  history: Array<{
    stage_id: string;
    changed_by: string;
    timestamp: string;
    note?: string;
  }>;
  created_at: string;
}
