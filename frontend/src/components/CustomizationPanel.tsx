import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Plus, 
  Trash2, 
  Database, 
  GitMerge,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export function CustomizationPanel() {
  const [activeTab, setActiveTab] = useState('fields');

  return (
    <div className="space-y-10 max-w-5xl">
       <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Customization</h1>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Tailor the architectural schema of your organizational manifold
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v: any) => v && setActiveTab(v)} className="space-y-8">
        <TabsList className="bg-muted p-1 h-14 rounded-xl border">
          <TabsTrigger value="fields" className="rounded-lg px-8 py-2.5 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-background shadow-none">
            Personnel Schema
          </TabsTrigger>
          <TabsTrigger value="workflows" className="rounded-lg px-8 py-2.5 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-background shadow-none">
            Architectural Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fields" className="space-y-6">
          <FieldEditor />
        </TabsContent>

        <TabsContent value="workflows" className="space-y-6">
          <TemplateEditor />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function FieldEditor() {
  const { organization } = useStore();
  const queryClient = useQueryClient();
  const [newField, setNewField] = useState({ label: '', type: 'text' });

  const mutation = useMutation({
    mutationFn: async (updatedFields: any[]) => {
      await api.put(`/organizations/${organization?.id}`, {
        settings: {
          ...organization?.settings,
          customEmployeeFields: updatedFields
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success("Personnel schema updated with new attribute");
    }
  });

  const addField = () => {
    if (!newField.label || !organization) return;
    const fieldId = newField.label.toLowerCase().replace(/\s+/g, '_');
    const updatedFields = [...(organization.settings?.customEmployeeFields || []), { ...newField, id: fieldId }];
    mutation.mutate(updatedFields);
    setNewField({ label: '', type: 'text' });
  };

  const removeField = (id: string) => {
    if (!organization) return;
    const updatedFields = organization.settings?.customEmployeeFields?.filter((f: any) => f.id !== id) || [];
    mutation.mutate(updatedFields);
    toast.info("Attribute purged from organizational manifold");
  };

  if (!organization) return null;

  return (
    <Card className="shadow-xl border-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Personnel Data Attributes
        </CardTitle>
        <CardDescription className="text-xs font-bold uppercase tracking-widest mt-2">
          Append dynamic data points to every personnel record
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8 pt-6">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {(organization.settings?.customEmployeeFields || []).map((field: any) => (
            <div key={field.id} className="group relative rounded-xl border bg-muted/20 p-5 hover:border-primary/30 transition-all shadow-sm">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{field.type}</p>
              <h4 className="text-sm font-bold truncate leading-tight uppercase tracking-tight">{field.label}</h4>
              <button 
                onClick={() => removeField(field.id)}
                className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {(!organization.settings?.customEmployeeFields || organization.settings.customEmployeeFields.length === 0) && (
            <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl bg-muted/10 opacity-50 italic">
              No custom attributes declared.
            </div>
          )}
        </div>

        <div className="border-t pt-8 space-y-6">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
             <Plus className="h-3 w-3" />
             Append Attribute
          </h4>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[240px] space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Field Label</Label>
              <Input 
                value={newField.label}
                onChange={e => setNewField({...newField, label: e.target.value})}
                placeholder="e.g. Portfolio URL, LinkedIn ID..."
                className="h-12"
              />
            </div>
            <div className="min-w-[140px] space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Type Selection</Label>
              <select 
                value={newField.type}
                onChange={e => setNewField({...newField, type: e.target.value})}
                className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
              >
                <option value="text">Textual</option>
                <option value="number">Numeric</option>
                <option value="date">Temporal</option>
                <option value="select">Categorical</option>
              </select>
            </div>
            <div className="mt-7">
              <Button onClick={addField} disabled={mutation.isPending} className="h-12 px-10 text-[10px] font-bold uppercase tracking-widest">
                Append
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TemplateEditor() {
  const { organization } = useStore();
  const queryClient = useQueryClient();
  const [newTemplate, setNewTemplate] = useState({ name: '', stages: [] as any[] });
  const [newStage, setNewStage] = useState({ name: '', color: 'bg-primary text-primary-foreground' });

  const mutation = useMutation({
    mutationFn: async (updatedTemplates: any[]) => {
      await api.put(`/organizations/${organization?.id}`, {
        settings: {
          ...organization?.settings,
          workflowTemplates: updatedTemplates
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success("Architectural templates synchronized");
    }
  });

  const addTemplate = () => {
    if (!newTemplate.name || newTemplate.stages.length === 0 || !organization) return;
    const templateId = newTemplate.name.toLowerCase().replace(/\s+/g, '-');
    const updatedTemplates = [...(organization.settings?.workflowTemplates || []), { ...newTemplate, id: templateId }];
    mutation.mutate(updatedTemplates);
    setNewTemplate({ name: '', stages: [] });
  };

  const deleteTemplate = (id: string) => {
    if (!organization) return;
    const updatedTemplates = organization.settings?.workflowTemplates?.filter((t: any) => t.id !== id) || [];
    mutation.mutate(updatedTemplates);
  };

  const addStageToNewTemplate = () => {
    if (!newStage.name) return;
    const stageId = newStage.name.toLowerCase().replace(/\s+/g, '-');
    setNewTemplate({
      ...newTemplate,
      stages: [...newTemplate.stages, { ...newStage, id: stageId }]
    });
    setNewStage({ name: '', color: 'bg-primary text-primary-foreground' });
  };

  if (!organization) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-xl border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitMerge className="h-5 w-5 text-primary" />
              Organizational Cycles
            </CardTitle>
            <CardDescription className="text-xs font-bold uppercase tracking-widest mt-2">
              Active blueprints defining the sequence of HR gated logic
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {(organization.settings?.workflowTemplates || []).map((template: any) => (
              <div key={template.id} className="rounded-xl border bg-muted/20 p-8 space-y-6 group hover:border-primary/30 transition-all">
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold tracking-tight">{template.name}</h4>
                  <button 
                    onClick={() => deleteTemplate(template.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-destructive hover:bg-destructive/10 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                  {template.stages.map((stage: any, idx: number) => (
                    <React.Fragment key={stage.id}>
                      <div className="flex flex-col items-center gap-2">
                        <div className={cn("px-4 py-2 rounded-lg text-[8px] font-bold uppercase tracking-[0.2em] shadow-sm border whitespace-nowrap", stage.color)}>
                          {stage.name}
                        </div>
                      </div>
                      {idx < template.stages.length - 1 && <ChevronRight className="h-3 w-3 text-muted-foreground/30" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
            {(organization.settings?.workflowTemplates?.length === 0) && (
              <div className="py-20 text-center border-2 border-dashed rounded-xl opacity-40 italic">
                No blueprints deployed. Define a new sequence below.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex gap-4">
          <ShieldCheck className="h-6 w-6 text-primary flex-shrink-0" />
          <p className="text-xs text-muted-foreground italic leading-relaxed">
             <span className="font-bold uppercase tracking-widest text-primary not-italic inline-block mb-1">Architectural Consistency Policy</span><br />
             Changes to templates will not affect active cycles. New deployments will utilize the updated blueprint logic synchronously.
          </p>
        </div>
      </div>

      <div className="lg:col-span-1">
        <Card className="shadow-xl border-primary/10 sticky top-8">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest">New Blueprint</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Blueprint Name</Label>
              <Input 
                value={newTemplate.name}
                onChange={e => setNewTemplate({...newTemplate, name: e.target.value})}
                placeholder="e.g. Senior Staff Hiring"
                className="h-11"
              />
            </div>

            <div className="space-y-4 pt-4 border-t">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-primary">Stage Construction</Label>
              <div className="space-y-3">
                {newTemplate.stages.map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/40 border">
                    <span className="text-[10px] font-bold uppercase tracking-wider">{s.name}</span>
                    <button onClick={() => setNewTemplate({...newTemplate, stages: newTemplate.stages.filter((_, idx) => idx !== i)})} className="text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input 
                  value={newStage.name}
                  onChange={e => setNewStage({...newStage, name: e.target.value})}
                  placeholder="Stage Name"
                  className="h-10 text-xs"
                />
                <Button onClick={addStageToNewTemplate} variant="outline" size="icon" className="h-10 w-10 shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Button 
              onClick={addTemplate}
              disabled={!newTemplate.name || newTemplate.stages.length === 0 || mutation.isPending}
              className="w-full h-12 text-[10px] font-bold uppercase tracking-widest mt-4"
            >
              Deploy Blueprint
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
