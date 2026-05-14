import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { echo } from '../lib/echo';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Megaphone, Info, ShieldAlert, Clock, Loader2, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function NoticeBoard() {
  const { organization, user } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const queryClient = useQueryClient();

  const { data: notices, isLoading } = useQuery({
    queryKey: ['notices', organization?.id],
    queryFn: async () => {
      const res = await api.get('/notices');
      return res.data;
    },
    enabled: !!organization?.id
  });

  const isAdmin = user?.roles?.some((r: any) => r.name === 'admin' || r.name === 'manager');

  useEffect(() => {
    if (!organization?.id) return;

    const channel = echo.private(`organization.${organization.id}`)
      .listen('.NoticeCreated', () => {
        queryClient.invalidateQueries({ queryKey: ['notices', organization.id] });
      });

    return () => {
      echo.leave(`organization.${organization.id}`);
    };
  }, [organization?.id, queryClient]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notice Board</h1>
          <p className="text-sm text-muted-foreground mt-1">Internal communications for specific roles or the whole company.</p>
        </div>
        {isAdmin && (
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger render={
              <Button className="gap-2 h-11 px-6 font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20">
                <Megaphone className="h-4 w-4" />
                Broadcast Notice
              </Button>
            } />
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold tracking-tight">Create Announcement</DialogTitle>
              </DialogHeader>
              <AddNoticeForm onClose={() => setIsAdding(false)} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-6">
        {(notices || []).map((notice: any) => (
          <Card key={notice.id} className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4 py-6">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                {notice.priority === 'high' ? <ShieldAlert className="h-6 w-6 text-rose-500" /> : <Megaphone className="h-6 w-6" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold">{notice.title}</CardTitle>
                  <Badge variant={notice.priority === 'high' ? 'destructive' : 'secondary'} className="text-[8px] uppercase tracking-widest font-bold">
                    {notice.priority}
                  </Badge>
                </div>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(notice.created_at), 'PPP p')}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pb-6">
              <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {notice.content}
              </p>
            </CardContent>
          </Card>
        ))}

        {(!notices || notices.length === 0) && !isLoading && (
          <div className="rounded-2xl border-2 border-dashed py-24 text-center bg-muted/20">
            <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
               <Info className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Board Empty</p>
            <p className="text-xs text-muted-foreground mt-2 italic">Create your first company announcement.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AddNoticeForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'medium'
  });

  const mutation = useMutation({
    mutationFn: async (newData: any) => {
      await api.post('/notices', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      toast.success("Notice posted");
      onClose();
    }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-6 py-4">
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Title</Label>
        <Input 
          required 
          value={formData.title}
          onChange={e => setFormData({...formData, title: e.target.value})}
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Priority Tier</Label>
        <Select 
          value={formData.priority} 
          onValueChange={v => v && setFormData({...formData, priority: v})}
        >
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="high">High Priority / Urgent</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Content</Label>
        <Textarea 
          required 
          value={formData.content}
          onChange={e => setFormData({...formData, content: e.target.value})}
          className="min-h-[120px]"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="ghost" type="button" onClick={onClose} className="uppercase text-[10px] font-bold tracking-widest">
          Abort
        </Button>
        <Button type="submit" disabled={mutation.isPending} className="px-8 h-11 uppercase text-[10px] font-bold tracking-[0.2em] shadow-lg shadow-primary/20">
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
          Broadcast Notice
        </Button>
      </div>
    </form>
  );
}
