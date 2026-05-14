import React, { useEffect } from 'react';
import { api } from '../../lib/api';
import { useStore } from '../../store/useStore';
import { Loader2 } from 'lucide-react';

export function PersonnelProvider({ children }: { children: React.ReactNode }) {
  const { setAuth, setLoading, loading, theme, token } = useStore();

  useEffect(() => {
    const initAuth = async () => {
      if (!token) {
        setAuth(null, null, null);
        return;
      }
      
      try {
        const userRes = await api.get('/auth/me');
        let org = null;
        if (userRes.data.organization_id) {
           const orgRes = await api.get(`/organizations/${userRes.data.organization_id}`);
           org = orgRes.data;
        }
        setAuth(token, userRes.data, org);
      } catch (err) {
        console.error("Auth init error:", err);
        setAuth(null, null, null);
      }
    };

    initAuth();
  }, [token, setAuth]);



  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
