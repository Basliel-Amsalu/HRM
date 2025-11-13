import React from 'react';
import { PersonnelProvider } from './components/providers/PersonnelProvider';
import { useStore } from './store/useStore';
import { Login } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { OrganizationSetup } from './components/OrganizationSetup';
import { Toaster } from './components/ui/sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function AppContent() {
  const { user, organization } = useStore();

  if (!user) {
    return <Login />;
  }

  if (!organization) {
    return <OrganizationSetup />;
  }

  return <Dashboard />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PersonnelProvider>
        <div className="min-h-screen bg-background font-sans text-foreground transition-colors duration-300">
          <AppContent />
          <Toaster position="top-center" richColors />
        </div>
      </PersonnelProvider>
    </QueryClientProvider>
  );
}
