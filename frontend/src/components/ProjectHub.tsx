import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { FolderKanban, Users, Play, Plus, Loader2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { cn } from '../lib/utils';

export function ProjectHub() {
  const { organization, user } = useStore();
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'proposal'>('active');

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', organization?.id],
    queryFn: async () => {
      const res = await api.get('/projects');
      return res.data;
    },
    enabled: !!organization?.id
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/projects/${id}`, { status: 'active' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success("Project proposal approved and activated");
    }
  });

  const filteredProjects = (projects || []).filter((p: any) => p.status === activeTab);
  const isAdmin = user?.roles?.some((r: any) => r.name === 'admin' || r.name === 'manager');

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Project Collaboration</h1>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Monitor architectural execution and team synergy
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Tabs value={activeTab} onValueChange={(v: any) => v && setActiveTab(v)} className="bg-muted p-1 rounded-xl h-12">
            <TabsList className="bg-transparent border-none">
                <TabsTrigger value="active" className="px-6 text-[10px] font-bold uppercase tracking-widest">Active Hub</TabsTrigger>
                <TabsTrigger value="proposal" className="px-6 text-[10px] font-bold uppercase tracking-widest">Proposals</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger render={
              <Button className="gap-3 h-12 px-8 text-[10px] uppercase font-bold tracking-widest shadow-xl shadow-primary/10">
                <Plus className="h-4 w-4" />
                {isAdmin ? 'New Project' : 'Propose Project'}
              </Button>
            } />
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold tracking-tight">Initiate New Collaboration</DialogTitle>
              </DialogHeader>
              <AddProjectForm onClose={() => setIsAdding(false)} isAdmin={!!isAdmin} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((proj: any) => (
          <Card key={proj.id} className="border border-muted/60 shadow-sm bg-card group hover:shadow-md transition-all">
            <CardHeader className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-muted border text-muted-foreground group-hover:text-primary transition-all shadow-inner">
                  <FolderKanban className="h-6 w-6" />
                </div>
                <Badge variant="outline" className={cn(
                  "text-[8px] font-bold uppercase tracking-widest px-3 py-1 border-primary/20 bg-primary/5",
                  proj.status === 'proposal' ? "text-amber-500 border-amber-500/20 bg-amber-500/5" : "text-primary"
                )}>
                  {proj.status}
                </Badge>
              </div>
              <CardTitle className="text-xl font-bold mb-2">{proj.name}</CardTitle>
              <CardDescription className="text-sm italic leading-relaxed line-clamp-2">
                {proj.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
              <div className="flex items-center gap-3 py-4 border-y border-muted-foreground/10">
                 <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                    {proj.lead_name?.charAt(0) || 'L'}
                 </div>
                 <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-none mb-1">Project Leader</p>
                    <p className="text-xs font-semibold truncate uppercase">{proj.lead_name || 'Lead Ref'}</p>
                 </div>
              </div>
            </CardContent>
            <CardFooter className="px-8 pb-8 flex items-center gap-3">
               {proj.status === 'proposal' && isAdmin ? (
                 <Button 
                  onClick={() => approveMutation.mutate(proj.id)}
                  disabled={approveMutation.isPending}
                  className="flex-1 h-11 text-[10px] uppercase font-bold tracking-widest bg-emerald-600 hover:bg-emerald-700"
                 >
                    Approve Proposal
                 </Button>
               ) : (
                 <Button className="flex-1 h-11 text-[10px] uppercase font-bold tracking-widest">
                    Access Hub
                 </Button>
               )}
               <Button variant="outline" size="icon" className="h-11 w-11 hover:bg-primary hover:text-primary-foreground group">
                  <Play className="h-4 w-4 group-hover:scale-110 transition-transform" />
               </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredProjects.length === 0 && !isLoading && (
          <div className="col-span-full py-24 text-center rounded-2xl border-2 border-dashed bg-muted/20 opacity-40">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] italic">
              No {activeTab} projects detected in the manifold.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function AddProjectForm({ onClose, isAdmin }: { onClose: () => void, isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    lead_name: '',
    status: isAdmin ? 'active' : 'proposal'
  });

  const mutation = useMutation({
    mutationFn: async (newData: any) => {
      await api.post('/projects', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success("Project proposal initialized");
      onClose();
    }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-6 py-4">
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Project Name</Label>
        <Input 
          required 
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Architectural Lead</Label>
        <Input 
          required 
          value={formData.lead_name}
          onChange={e => setFormData({...formData, lead_name: e.target.value})}
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Operational Description</Label>
        <Textarea 
          required 
          value={formData.description}
          onChange={e => setFormData({...formData, description: e.target.value})}
          className="min-h-[100px] border-muted-foreground/20 focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="ghost" type="button" onClick={onClose} className="uppercase text-[10px] font-bold tracking-widest">
          Abort
        </Button>
        <Button type="submit" disabled={mutation.isPending} className="px-8 h-11 uppercase text-[10px] font-bold tracking-[0.2em] shadow-lg shadow-primary/20">
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
          Propagate Project
        </Button>
      </div>
    </form>
  );
}
