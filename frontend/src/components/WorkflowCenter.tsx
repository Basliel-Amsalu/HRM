import React, { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { echo } from '../lib/echo';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { GitBranch, Plus, Clock, ChevronRight, Loader2, Play } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export function WorkflowCenter() {
  const { organization, user } = useStore();
  const queryClient = useQueryClient();

  const { data: workflows, isLoading } = useQuery({
    queryKey: ['workflows', organization?.id],
    queryFn: async () => {
      const response = await api.get('/workflows');
      return response.data;
    },
    enabled: !!organization?.id
  });

  useEffect(() => {
    if (!organization?.id) return;

    const channel = echo.private(`organization.${organization.id}`)
      .listen('WorkflowUpdated', () => {
        queryClient.invalidateQueries({ queryKey: ['workflows', organization.id] });
      });

    return () => {
      echo.leave(`organization.${organization.id}`);
    };
  }, [organization?.id, queryClient]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Workflow Center</h1>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Orchestrate organizational architecture and state transitions
          </p>
        </div>
        <Button className="gap-3 h-12 px-8 text-[10px] uppercase font-bold tracking-widest shadow-xl shadow-primary/10">
          <Plus className="h-4 w-4" />
          Deploy Cycle
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground border-none px-1">
            Active Architectural Cycles
          </h3>
          <div className="grid gap-6">
            {isLoading ? (
              <div className="flex justify-center p-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
              </div>
            ) : workflows?.length === 0 ? (
              <div className="rounded-xl border border-dashed p-16 text-center bg-muted/20">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Buffer Empty. No Active Cycles Detected.
                </p>
              </div>
            ) : (
              workflows?.map((wf: any) => <WorkflowInstanceCard key={wf.id} instance={wf} />)
            )}
          </div>
        </div>

        <div className="space-y-6">
           <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground border-none px-1">
            System Blueprints
          </h3>
          <div className="space-y-4">
            {organization?.settings.workflowTemplates.map((template: any) => (
              <Card key={template.id} className="border-l-2 border-l-primary/30 hover:border-l-primary transition-all bg-card">
                <CardHeader className="p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-muted border text-primary shadow-sm">
                    <GitBranch className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">{template.name}</CardTitle>
                  <CardDescription className="text-[10px] uppercase font-bold tracking-widest leading-relaxed mt-2">
                    {template.stages.length} Logic Gates Defined
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-6 pb-6 flex flex-wrap gap-2">
                  {template.stages.map((s: any) => (
                    <Badge key={s.id} variant="secondary" className="text-[8px] uppercase tracking-widest border font-bold">
                      {s.name}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkflowInstanceCard({ instance, key }: { instance: any, key?: React.Key }) {
  const { organization, user } = useStore();
  const queryClient = useQueryClient();
  const template = organization?.settings.workflowTemplates.find((t: any) => t.id === instance.template_id);
  const currentStage = template?.stages.find((s: any) => s.id === instance.current_stage);
  const nextStageIdx = template?.stages.findIndex((s: any) => s.id === instance.current_stage) + 1;
  const nextStage = template?.stages[nextStageIdx];

  const mutation = useMutation({
    mutationFn: async () => {
      if (!nextStage) return;
      await api.put(`/workflows/${instance.id}`, {
        current_stage: nextStage.id,
        note: `Promoted to ${nextStage.name}`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success(`Cycle promoted to ${nextStage?.name}`);
    }
  });

  return (
    <Card className="shadow-lg border-none bg-card group">
      <CardContent className="p-8">
        <div className="flex items-start justify-between">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted border text-muted-foreground group-hover:text-primary transition-colors">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-lg font-bold leading-none">{template?.name}</h4>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic truncate">
                Target Identity: {instance.data?.targetName || 'Personnel Unit'}
              </p>
            </div>
          </div>
          <Badge className={cn("px-4 py-2 text-[10px] font-bold uppercase tracking-widest shadow-md text-white", currentStage?.color || 'bg-muted')}>
            {currentStage?.name}
          </Badge>
        </div>

        <div className="mt-8 grid gap-8 border-t pt-8 sm:grid-cols-2">
          {Object.entries(instance.data || {}).map(([key, val]) => (
            <div key={key}>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-2">{key}</p>
              <p className="text-sm font-medium italic opacity-80 underline underline-offset-4 decoration-primary/20">"{val as string}"</p>
            </div>
          ))}
        </div>

        {(user?.roles.some((r: any) => r.name === 'admin' || r.name === 'manager')) && nextStage && (
          <div className="mt-8 flex justify-end gap-3 border-t pt-8">
            <Button 
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate()}
              className="gap-3 h-11 px-8 text-[10px] font-bold uppercase tracking-[0.2em] border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all"
            >
              {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-3 w-3" />}
              Promote to {nextStage.name}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
