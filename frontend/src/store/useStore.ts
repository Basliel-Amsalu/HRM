import { create } from 'zustand';

interface Personnel {
  id: string;
  organization_id: string;
  first_name: string;
  last_name: string;
  email: string;
  roles: any[];
  status: string;
  custom_data: Record<string, any>;
}

interface Organization {
  id: string;
  name: string;
  settings: {
    customEmployeeFields: any[];
    workflowTemplates: any[];
    attendancePolicy: {
      type: 'fixed' | 'flexible' | 'hourly';
      requiredHours?: number;
      checkInWindow?: string;
      gracePeriod?: number;
    };
    theme: 'light' | 'dark' | 'system';
  };
}

interface AuthState {
  token: string | null;
  user: Personnel | null;
  organization: Organization | null;
  loading: boolean;
  theme: 'light' | 'dark';
  setAuth: (token: string | null, user: Personnel | null, org: Organization | null) => void;
  setLoading: (loading: boolean) => void;
  toggleTheme: () => void;
  logout: () => void;
}

export const useStore = create<AuthState>((set) => ({
  token: localStorage.getItem('auth_token'),
  user: null,
  organization: null,
  loading: true,
  theme: 'dark',
  setAuth: (token, user, org) => {
    if (token) localStorage.setItem('auth_token', token);
    else localStorage.removeItem('auth_token');
    set({ token, user, organization: org, loading: false });
  },
  setLoading: (loading) => set({ loading }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  logout: () => {
    localStorage.removeItem('auth_token');
    set({ token: null, user: null, organization: null, loading: false });
  }
}));
