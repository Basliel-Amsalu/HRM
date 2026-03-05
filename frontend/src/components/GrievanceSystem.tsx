import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { 
  ShieldAlert, 
  Flag, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Search,
  Lock,
  Eye,
  MessageSquare,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

export function GrievanceSystem() {
  const { organization, user } = useStore();
  const queryClient = useQueryClient();
  const [isReporting, setIsReporting] = useState(false);

  const { data: reports, isLoading } = useQuery({
    queryKey: ['grievances', organization?.id],
    queryFn: async () => {
      const res = await api.get('/grievances');
      return res.data;
    },
    enabled: !!organization?.id
  });

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrity & Reporting</h1>
          <p className="text-sm text-muted-foreground mt-1">Submit or manage organizational grievances within the manifold.</p>
        </div>
        <Dialog open={isReporting} onOpenChange={setIsReporting}>
          <DialogTrigger render={
            <Button className="gap-2 h-11 px-8 shadow-lg shadow-rose-500/20 bg-rose-600 hover:bg-rose-700 font-bold uppercase tracking-widest text-[10px]">
              <Flag className="h-4 w-4" />
              Submit Grievance
            </Button>
          } />
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold tracking-tight">File Architectural Grievance</DialogTitle>
            </DialogHeader>
            <GrievanceForm onClose={() => setIsReporting(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <div className="space-y-6">
           <Card className="border-none shadow-sm bg-muted/30">
              <CardContent className="p-6 space-y-4">
                 <div className="h-10 w-10 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-600">
                    <ShieldAlert className="h-6 w-6" />
                 </div>
                 <h4 className="text-xs font-bold uppercase tracking-widest">Protocol Rules</h4>
                 <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                    "All filings are anonymous to the broader manifold. Only Architectural Leads with Security Clearence 'High' can decypher identity data."
                 </p>
                 <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-2 text-[9px] font-bold uppercase text-muted-foreground/80">
                       <Lock className="h-3 w-3" />
                       End-to-End Encryption
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-bold uppercase text-muted-foreground/80">
                       <CheckCircle2 className="h-3 w-3" />
                       Immutability Guard
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>

        <div className="lg:col-span-3">
          <Card className="border-muted/60 shadow-none bg-transparent">
             <CardHeader className="flex flex-row items-center justify-between border-b border-muted/40 pb-6">
                <div>
                   <CardTitle className="text-xs font-bold uppercase tracking-widest">Active Cases</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                   <div className="relative">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                      <Input placeholder="Search case ID..." className="h-8 text-[10px] pl-8 w-48" />
                   </div>
                </div>
             </CardHeader>
             <CardContent className="p-0">
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                     <thead className="bg-muted/30 border-b border-muted/20">
                       <tr>
                         <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">ID Reference</th>
                         <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Subject</th>
                         <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-center">Protocol Level</th>
                         <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Operational Status</th>
                         <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-right">Activity</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-muted/10">
                       {isLoading ? (
                         <tr><td colSpan={5} className="p-20 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Scanning Registry...</td></tr>
                       ) : reports?.length === 0 ? (
                         <tr><td colSpan={5} className="p-20 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground italic opacity-60">No grievance entities detected.</td></tr>
                       ) : reports?.map((report: any) => (
                         <tr key={report.id} className="hover:bg-muted/20 transition-colors cursor-pointer group">
                           <td className="px-6 py-5 whitespace-nowrap">
                              <span className="text-[10px] font-mono font-bold text-primary px-2 py-1 bg-primary/5 rounded border border-primary/20">
                                {report.id.slice(0, 8).toUpperCase()}
                              </span>
                           </td>
                           <td className="px-6 py-5">
                              <p className="text-xs font-bold tracking-tight">{report.subject}</p>
                              <p className="text-[9px] text-muted-foreground mt-0.5 truncate max-w-48">{report.description}</p>
                           </td>
                           <td className="px-6 py-5 text-center">
                              <Badge variant="outline" className={cn(
                                "text-[8px] font-bold uppercase tracking-widest",
                                report.severity === 'high' ? 'border-rose-500/30 text-rose-600 bg-rose-50' : 'border-amber-500/30 text-amber-600 bg-amber-50'
                              )}>
                                {report.severity}
                              </Badge>
                           </td>
                           <td className="px-6 py-5 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <div className={cn("h-1.5 w-1.5 rounded-full", report.status === 'resolved' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse')} />
                                <span className={cn("text-[10px] font-bold uppercase tracking-widest", report.status === 'resolved' ? 'text-emerald-600' : 'text-amber-600')}>
                                  {report.status}
                                </span>
                              </div>
                           </td>
                           <td className="px-6 py-5 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="outline" size="icon" className="h-8 w-8">
                                   <Eye className="h-3.5 w-3.5" />
                                </Button>
                                <Button variant="outline" size="icon" className="h-8 w-8">
                                   <MessageSquare className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function GrievanceForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    severity: 'medium',
    is_anonymous: true
  });

  const mutation = useMutation({
    mutationFn: async (newData: any) => {
      await api.post('/grievances', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      toast.success("Grievance report initialized and encrypted");
      onClose();
    }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-6 py-4">
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Subject of Incident</Label>
        <Input 
          required 
          value={formData.subject}
          onChange={e => setFormData({...formData, subject: e.target.value})}
          className="h-11 shadow-inner"
          placeholder="e.g. Protocol Breach in Sector 4"
        />
      </div>
      
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Severity Level</Label>
        <div className="grid grid-cols-3 gap-3">
          {['low', 'medium', 'high'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFormData({...formData, severity: level})}
              className={cn(
                "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all",
                formData.severity === level 
                  ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-[1.02]" 
                  : "bg-muted/30 hover:bg-muted text-muted-foreground"
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Detailed Description</Label>
        <Textarea 
          required 
          value={formData.description}
          onChange={e => setFormData({...formData, description: e.target.value})}
          className="min-h-[150px] border-muted/60 focus:ring-1 focus:ring-primary shadow-inner bg-background/50"
          placeholder="Declare the full architectural data points of the incident..."
        />
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl border bg-muted/10">
         <div className="space-y-0.5">
            <h4 className="text-xs font-bold tracking-tight">Identity Anonymization</h4>
            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">Encrypt reporter identity data</p>
         </div>
         <Button 
          type="button"
          onClick={() => setFormData({...formData, is_anonymous: !formData.is_anonymous})}
          className={cn(
            "h-10 px-6 rounded-lg text-[9px] font-bold uppercase tracking-widest border transition-all",
            formData.is_anonymous 
              ? "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600" 
              : "bg-muted text-muted-foreground border-muted-foreground/20"
          )}
         >
           {formData.is_anonymous ? "Active" : "Bypassed"}
         </Button>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="ghost" type="button" onClick={onClose} className="uppercase text-[10px] font-bold tracking-widest">
          Abort
        </Button>
        <Button type="submit" disabled={mutation.isPending} className="px-10 h-11 uppercase text-[10px] font-bold tracking-[0.2em] shadow-lg shadow-rose-500/20 bg-rose-600 hover:bg-rose-700">
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
          Lodge Filing
        </Button>
      </div>
    </form>
  );
}
