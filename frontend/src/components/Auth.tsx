import React, { useState } from 'react';
import { api } from '../lib/api';
import { useStore } from '../store/useStore';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { ShieldCheck, Zap, Users, Layout, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export function Login() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;
      
      localStorage.setItem('auth_token', access_token);
      
      const userRes = await api.get('/auth/me');
      let org = null;
      if (userRes.data.organization_id) {
         try {
           const orgRes = await api.get(`/organizations/${userRes.data.organization_id}`);
           org = orgRes.data;
         } catch (e) { console.error(e) }
      }

      setAuth(access_token, userRes.data, org);
    } catch (error) {
      console.error("Login failed:", error);
      alert('Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <div className="grid w-full max-w-5xl gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-12"
        >
          <div>
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="text-6xl font-bold tracking-tight text-foreground">
              FlexHR <span className="text-primary">OS.</span>
            </h1>
            <p className="mt-6 text-xl text-muted-foreground leading-relaxed font-light max-w-md">
              The HRM architecture that <span className="text-foreground font-medium italic">conforms</span> to your unique organizational DNA.
            </p>
          </div>

          <div className="grid gap-6">
            <FeatureItem 
              icon={<Zap className="h-5 w-5 text-primary" />}
              title="Fluid Workflows"
              description="Architect processes that mirror your team's real-world flow."
            />
            <FeatureItem 
              icon={<Users className="h-5 w-5 text-primary" />}
              title="Custom Personnel Schema"
              description="Append dynamic attributes to your records instantly."
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="border-none shadow-2xl bg-card">
            <CardHeader className="space-y-2 text-center pb-8 border-b">
              <CardTitle className="text-3xl font-bold">Access Portal</CardTitle>
              <CardDescription className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Authenticated Entry Required
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-10">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                <div className="space-y-2">
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                <Button 
                  type="submit"
                  disabled={loading}
                  size="lg" 
                  className="w-full h-14 text-sm font-bold uppercase tracking-[0.1em] transition-all mt-4"
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Access System
                </Button>
              </form>
            </CardContent>
            <CardFooter className="pb-8 justify-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Layout className="h-3 w-3" />
                SECURE INFRASTRUCTURE • END-TO-END ENCRYPTED
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors">
      <div className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-lg bg-background border shadow-sm">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
