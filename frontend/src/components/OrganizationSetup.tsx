import React, { useState } from 'react';
import { api } from '../lib/api';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Building2, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { toast } from 'sonner';

export function OrganizationSetup() {
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth, token } = useStore();

  const handleInitialize = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/organizations', { name: orgName });
      const org = response.data;
      
      // Fetch user again to get updated organization_id
      const userRes = await api.get('/auth/me');
      
      setAuth(token, userRes.data, org);
      toast.success("Workspace created successfully.");
    } catch (error) {
      console.error("Setup failed:", error);
      toast.error("Initialization failed: Check security protocols.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-muted/20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl border-none">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <Building2 className="h-10 w-10" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-3xl font-bold tracking-tight">Create Workspace</CardTitle>
              <CardDescription className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
                Set up your organization
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInitialize} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="orgName" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Organization Name
                </Label>
                <Input
                  id="orgName"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  className="h-14 text-base px-5 italic border-muted-foreground/20 focus:ring-1 focus:ring-primary"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-14 text-[10px] uppercase font-bold tracking-[0.2em] shadow-xl shadow-primary/10"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Create Workspace
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center border-t py-6">
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest leading-loose text-center">
              Initialization will configure initial <br />
              <b>HIRING & ONBOARDING</b> templates.
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
