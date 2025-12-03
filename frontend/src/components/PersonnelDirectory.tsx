import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
  useQuery, 
  useMutation, 
  useQueryClient 
} from '@tanstack/react-query';
import { api } from '../lib/api';
import { echo } from '../lib/echo';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Search, 
  UserPlus, 
  MoreHorizontal, 
  Mail, 
  GraduationCap, 
  UserSquare2,
  Briefcase,
  Loader2,
  ChevronRight
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from './ui/sheet';
import { Separator } from './ui/separator';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export function PersonnelDirectory() {
  const { organization } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'staff' | 'intern' | 'applicant'>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [activeAction, setActiveAction] = useState<'dossier' | 'cycle' | null>(null);
  const queryClient = useQueryClient();

  const { data: personnel, isLoading } = useQuery({
    queryKey: ['personnel', organization?.id, filterType],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data;
    },
    enabled: !!organization?.id
  });

  useEffect(() => {
    if (!organization?.id) return;
    const channel = echo.private(`organization.${organization.id}`)
      .listen('UserUpdated', () => {
        queryClient.invalidateQueries({ queryKey: ['personnel', organization.id] });
      });

    return () => {
      echo.leave(`organization.${organization.id}`);
    };
  }, [organization?.id, queryClient]);

  const filteredPersonnel = (personnel || []).filter((p: any) => {
    const matchesSearch = 
      `${p.first_name} ${p.last_name} ${p.email}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'all') return matchesSearch;
    return matchesSearch && p.roles?.some((r: any) => r.name === filterType);
  });

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Personnel Manifold</h1>
          <p className="text-sm text-muted-foreground mt-1">Registry of all active and potential identities within the organization.</p>
        </div>
        <Button onClick={() => setIsAdding(true)} className="gap-2 h-11 px-6 shadow-lg shadow-primary/20">
          <UserPlus className="h-4 w-4" />
          Onboard Entity
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search by identity prefix or data point..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11 rounded-xl border-muted/60 focus:ring-1 focus:ring-primary shadow-sm"
          />
        </div>
        <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-xl border overflow-x-auto max-w-full">
          {(['all', 'staff', 'intern', 'applicant'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={cn(
                "px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                filterType === type 
                  ? "bg-background shadow-sm text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
             Array.from({ length: 6 }).map((_, i) => (
               <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted/40 border-2 border-dashed" />
             ))
          ) : (
            <>
              {filteredPersonnel.map((person: any) => (
                <PersonnelCard 
                  key={person.id} 
                  person={person} 
                  setSelectedPerson={setSelectedPerson} 
                  setActiveAction={setActiveAction} 
                />
              ))}
              {filteredPersonnel.length === 0 && (
                <div className="col-span-full py-24 text-center border-2 border-dashed rounded-3xl opacity-40">
                   <p className="text-[10px] font-bold uppercase tracking-[0.2em] italic">No entities match the current manifold filter.</p>
                </div>
              )}
            </>
          )}
        </div>

      <Dialog open={isAdding} onOpenChange={setIsAdding}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold tracking-tight">Personnel Architectural Entry</DialogTitle>
          </DialogHeader>
          <AddPersonnelForm onClose={() => setIsAdding(false)} />
        </DialogContent>
      </Dialog>

      <PersonnelDossier 
        person={selectedPerson} 
        open={activeAction === 'dossier'} 
        onClose={() => setActiveAction(null)} 
      />

      <CycleAssignment 
        person={selectedPerson} 
        open={activeAction === 'cycle'} 
        onClose={() => setActiveAction(null)} 
      />
    </div>
  );
}

function PersonnelCard({ 
  person, 
  setSelectedPerson, 
  setActiveAction 
}: { 
  person: any, 
  setSelectedPerson: (p: any) => void, 
  setActiveAction: (a: 'dossier' | 'cycle' | null) => void 
}) {
  const role = person.roles?.[0]?.name || 'staff';
  const getIcon = () => {
    switch (role) {
      case 'intern': return <GraduationCap className="h-4 w-4" />;
      case 'applicant': return <UserSquare2 className="h-4 w-4" />;
      default: return <Briefcase className="h-4 w-4" />;
    }
  };

  return (
    <Card className="group relative overflow-hidden shadow-sm hover:shadow-md transition-all border-muted/60 bg-card/60 backdrop-blur-sm">
      <div className={cn("absolute left-0 top-0 h-full w-1", 
        role === 'staff' ? 'bg-primary' : 
        role === 'intern' ? 'bg-sky-500' : 
        role === 'manager' ? 'bg-rose-500' : 'bg-amber-500'
      )} />
      
      <CardHeader className="p-8">
        <div className="flex items-start justify-between">
          <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center font-bold text-lg text-primary shadow-inner">
            {person.first_name?.charAt(0)}{person.last_name?.charAt(0)}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            } />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => { setSelectedPerson(person); setActiveAction('dossier'); }}>View Dossier</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSelectedPerson(person); setActiveAction('cycle'); }}>Assign Cycle</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">Purge Identity</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h4 className="text-lg font-bold truncate leading-none">
              {person.first_name} {person.last_name}
            </h4>
          </div>
          <p className="text-[10px] font-bold uppercase mt-2 text-muted-foreground flex items-center gap-1 leading-none">
            {getIcon()}
            {role} Identity
          </p>
        </div>
      </CardHeader>

      <CardContent className="px-8 pb-8 space-y-6 pt-0 border-t border-muted/40 mt-4">
        <div className="pt-6 space-y-4">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
             <Mail className="h-3.5 w-3.5 text-primary/60" />
             <span className="truncate underline underline-offset-4 decoration-primary/20">{person.email}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             {Object.entries(person.custom_data || {}).slice(0, 2).map(([key, val]) => (
               <div key={key}>
                 <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{key}</p>
                 <p className="text-xs font-semibold truncate mt-0.5">{val as string}</p>
               </div>
             ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
           <Badge variant="outline" className="text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 border-emerald-500/30 text-emerald-600 bg-emerald-50 shadow-sm">
             {person.status || 'Active'}
           </Badge>
           <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => { setSelectedPerson(person); setActiveAction('dossier'); }}
            className="h-8 px-3 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/5"
           >
             Manage
           </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AddPersonnelForm({ onClose }: { onClose: () => void }) {
  const { organization } = useStore();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: 'staff',
    custom_data: {} as Record<string, string>
  });

  const mutation = useMutation({
    mutationFn: async (newData: any) => {
      await api.post('/users', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personnel'] });
      toast.success("Personnel appended to organizational core");
      onClose();
    }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-6 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">First Name</Label>
          <Input 
            required 
            value={formData.first_name}
            onChange={e => setFormData({...formData, first_name: e.target.value})}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Last Name</Label>
          <Input 
            required 
            value={formData.last_name}
            onChange={e => setFormData({...formData, last_name: e.target.value})}
            className="h-11"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Operational Email</Label>
        <Input 
          required type="email"
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})}
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Organizational Role</Label>
        <Select 
          value={formData.role} 
          onValueChange={v => v && setFormData({...formData, role: v})}
        >
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="staff">Staff Member</SelectItem>
            <SelectItem value="intern">Intern</SelectItem>
            <SelectItem value="applicant">Applicant</SelectItem>
            <SelectItem value="manager">Manager</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {(organization?.settings?.customEmployeeFields?.length ?? 0) > 0 && (
        <div className="space-y-4 pt-4 border-t">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary">Custom Schema Appendages</h4>
          <div className="grid grid-cols-2 gap-4">
            {organization!.settings.customEmployeeFields.map((f: any) => (
              <div key={f.id} className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{f.label}</Label>
                <Input 
                   value={formData.custom_data[f.id] || ''}
                   onChange={e => setFormData({
                     ...formData, 
                     custom_data: { ...formData.custom_data, [f.id]: e.target.value }
                   })}
                   className="h-11"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="ghost" type="button" onClick={onClose} className="uppercase text-[10px] font-bold tracking-widest">
          Abort
        </Button>
        <Button type="submit" disabled={mutation.isPending} className="px-8 h-11 uppercase text-[10px] font-bold tracking-[0.2em] shadow-lg shadow-primary/20">
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
          Append Record
        </Button>
      </div>
    </form>
  );
}

function PersonnelDossier({ person, open, onClose }: { person: any, open: boolean, onClose: () => void }) {
  if (!person) return null;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-xl">
        <SheetHeader className="p-8 border-b">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
            <UserSquare2 className="h-8 w-8" />
          </div>
          <SheetTitle className="text-2xl font-bold tracking-tight">
            {person.first_name} {person.last_name}
          </SheetTitle>
          <SheetDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Dossier Entry: {person.id.slice(0, 8)} • {person.roles?.[0]?.name || 'Staff'}
          </SheetDescription>
        </SheetHeader>

        <div className="p-8 space-y-8 overflow-y-auto h-[calc(100vh-200px)]">
          <section className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary">Identity Schema</h4>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Legal Name</Label>
                <p className="text-sm font-semibold">{person.first_name} {person.last_name}</p>
              </div>
              <div>
                <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Operational Email</Label>
                <p className="text-sm font-semibold truncate">{person.email}</p>
              </div>
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary">Custom Architectural Data</h4>
            <div className="grid grid-cols-2 gap-6">
              {Object.entries(person.custom_data || {}).map(([key, val]) => (
                <div key={key}>
                  <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{key}</Label>
                  <p className="text-sm font-semibold">{val as string}</p>
                </div>
              ))}
              {Object.keys(person.custom_data || {}).length === 0 && (
                <p className="col-span-full text-xs italic text-muted-foreground">No custom metadata associated with this entity.</p>
              )}
            </div>
          </section>

          <Separator />

          <section className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary">Recent Evaluations</h4>
            <div className="rounded-xl border bg-muted/20 p-4 text-center">
              <p className="text-xs text-muted-foreground">Historical performance logs synchronized from the AI Evaluation tool.</p>
              <Button variant="outline" size="sm" className="mt-4 h-8 text-[9px] uppercase font-bold tracking-widest">Open Evaluation Port</Button>
            </div>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CycleAssignment({ person, open, onClose }: { person: any, open: boolean, onClose: () => void }) {
  const { organization } = useStore();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      await api.post('/workflows', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success("Cycle handshaking complete. Node active.");
      onClose();
    }
  });

  if (!person || !organization) return null;

  const templates = organization.settings?.workflowTemplates || [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">Cycle Assignment</DialogTitle>
        </DialogHeader>
        <div className="py-6 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Personnel Target</Label>
            <div className="p-4 rounded-xl border bg-muted/20 font-bold text-sm">
              {person.first_name} {person.last_name}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select Blueprint</Label>
            <Select value={selectedTemplate} onValueChange={(v: any) => v && setSelectedTemplate(v)}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Select architectural template..." />
              </SelectTrigger>
              <SelectContent>
                {templates.map((t: any) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={() => {
              const template = templates.find((t: any) => t.id === selectedTemplate);
              mutation.mutate({
                template_id: selectedTemplate,
                current_stage: template.stages[0].id,
                type: 'standard',
                data: { targetName: `${person.first_name} ${person.last_name}`, userId: person.id }
              });
            }}
            disabled={!selectedTemplate || mutation.isPending}
            className="w-full h-12 text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg shadow-primary/20"
          >
            Initialize Cycle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
