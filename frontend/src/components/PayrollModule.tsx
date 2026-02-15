import React from 'react';
import { useStore } from '../store/useStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { DollarSign, Wallet, TrendingUp, Download } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export function PayrollModule() {
  const { organization } = useStore();

  const { data: payrolls, isLoading } = useQuery({
    queryKey: ['payroll', organization?.id],
    queryFn: async () => {
      const res = await api.get('/payrolls');
      return res.data;
    },
    enabled: !!organization?.id
  });

  const chartData = [
    { name: 'Jan', amount: 45000 },
    { name: 'Feb', amount: 52000 },
    { name: 'Mar', amount: 48000 },
    { name: 'Apr', amount: 61000 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payroll Administration</h1>
          <p className="text-sm text-muted-foreground">Compensation logic derived from performance and time logs.</p>
        </div>
        <Button className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard title="Total Monthly Payout" value="$128,400" icon={<Wallet className="text-primary" />} trend="+12% from last month" />
        <StatCard title="Pending Approvals" value="4" icon={<DollarSign className="text-amber-500" />} trend="Requires Attention" />
        <StatCard title="Avg. Salary Growth" value="5.2%" icon={<TrendingUp className="text-emerald-500" />} trend="Within budget" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Financial Trajectory</CardTitle>
            <CardDescription>Aggregate monthly compensation flux.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}k`} />
                <Tooltip />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Audit Log</CardTitle>
            <CardDescription>Recent adjustments and bonuses.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
                  <div className="mt-1 h-2 w-2 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm font-bold">Performance Bonus</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Applied to Staff ID #829{i}</p>
                    <p className="text-xs font-mono mt-1 text-emerald-600">+$250.00</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Personnel</TableHead>
                <TableHead>Base Salary</TableHead>
                <TableHead>Adjustments</TableHead>
                <TableHead>Total Gross</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(payrolls || []).map((p: any) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-sm">{p.user?.first_name} {p.user?.last_name}</TableCell>
                  <TableCell className="text-sm">${Number(p.amount).toLocaleString()}</TableCell>
                  <TableCell className="text-xs text-emerald-600">+{p.bonuses?.length || 0} items</TableCell>
                  <TableCell className="font-bold text-sm">
                    ${(Number(p.amount) + (p.bonuses?.reduce((a:number, b:any) => a + Number(b.amount), 0) || 0)).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-widest">
                      {p.status || 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-xs">Adjust</Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!payrolls || payrolls.length === 0) && !isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                    Financial records for this cycle have not been finalized.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</p>
          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-3xl font-bold">{value}</h3>
          <p className="text-xs text-muted-foreground mt-1 font-medium">{trend}</p>
        </div>
      </CardContent>
    </Card>
  );
}
