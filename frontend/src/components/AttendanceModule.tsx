import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Clock, Calendar as CalendarIcon, CheckCircle2, AlertCircle, Users, Loader2, Play } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export function AttendanceModule() {
  const { organization, user } = useStore();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const { data: records, isLoading } = useQuery({
    queryKey: ['attendance', organization?.id, format(selectedDate, 'yyyy-MM-dd')],
    queryFn: async () => {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const res = await api.get('/attendance', { params: { date: dateStr } });
      return res.data;
    },
    enabled: !!organization?.id
  });

  const updatePolicy = useMutation({
    mutationFn: async (type: string) => {
      await api.post('/attendance/policy', { type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      toast.success("Attendance policy updated");
    }
  });

  const clockInMutation = useMutation({
    mutationFn: async () => {
      await api.post('/attendance/clock-in');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success("Identity synchronized: Clock-In successful");
    }
  });

  const clockOutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/attendance/clock-out');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success("Cycle terminated: Clock-Out successful");
    }
  });

  const todayRecord = (records || []).find((r: any) => r.user_id === user?.id && !r.check_out);
  const policy = organization?.settings?.attendancePolicy || { type: 'fixed' };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance Tracking</h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor time logs and enforce organizational policies.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            onClick={() => todayRecord ? clockOutMutation.mutate() : clockInMutation.mutate()}
            disabled={clockInMutation.isPending || clockOutMutation.isPending}
            className={cn(
              "gap-3 h-12 px-10 text-[10px] uppercase font-bold tracking-[0.2em] shadow-xl",
              todayRecord ? "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20" : "bg-primary shadow-primary/20"
            )}
          >
            {clockInMutation.isPending || clockOutMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : todayRecord ? <Clock className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {todayRecord ? "Terminate Session (Clock Out)" : "Initialize Session (Clock In)"}
          </Button>

          {user?.roles?.some((r: any) => r.name === 'admin' || r.name === 'manager') && (
            <div className="flex items-center gap-2 bg-muted p-1 rounded-xl border">
              <Badge variant="outline" className="border-none bg-transparent text-xs uppercase font-bold tracking-wider px-3">Policy:</Badge>
              <Select 
                value={policy.type} 
                onValueChange={(v) => v && updatePolicy.mutate(v)}
              >
                <SelectTrigger className="w-[140px] h-9 text-xs border-none shadow-none focus:ring-0 bg-background rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">Fixed (9-5)</SelectItem>
                  <SelectItem value="flexible">Flexible Days</SelectItem>
                  <SelectItem value="hourly">Hourly Log</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Calendar View
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="rounded-md border shadow-sm"
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatSmall label="Expected" value="42" icon={<Users className="h-4 w-4" />} />
            <StatSmall label="Checked In" value={records?.length.toString() || '0'} icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} />
            <StatSmall label="Late/Absent" value="5" icon={<AlertCircle className="h-4 w-4 text-rose-500" />} />
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Staff Utilization - {format(selectedDate, 'PPP')}</CardTitle>
                <CardDescription className="text-xs">Based on {policy.type} policy parameters.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                 {(records || []).map((record: any) => (
                   <div key={record.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/20">
                     <div className="flex items-center gap-4">
                       <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold">
                          {record.user?.first_name?.charAt(0).toUpperCase()}
                       </div>
                       <div>
                         <p className="text-sm font-bold">{record.user?.first_name} {record.user?.last_name}</p>
                         <p className="text-xs text-muted-foreground flex items-center gap-1">
                           <Clock className="h-3 w-3" />
                           {record.check_in} — {record.check_out || 'Active'}
                         </p>
                       </div>
                     </div>
                     <div className="text-right">
                       <Badge variant="outline">{record.total_hours} hrs</Badge>
                       <p className="text-[10px] font-bold uppercase mt-1 text-emerald-500">{record.status}</p>
                     </div>
                   </div>
                 ))}
                 {(!records || records.length === 0) && !isLoading && (
                   <div className="py-20 text-center text-muted-foreground italic text-sm">
                     No biometric or manual logs detected for this cycle.
                   </div>
                 )}
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatSmall({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="p-4 rounded-xl border bg-card flex items-center justify-between shadow-sm">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
      </div>
      <div className="p-2 rounded-lg bg-muted">
        {icon}
      </div>
    </div>
  );
}
