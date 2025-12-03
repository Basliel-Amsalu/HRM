import React, { useState, useEffect } from 'react';
import { Organization, Employee } from '../types';
import { api } from '../lib/api';
import { echo } from '../lib/echo';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  UserPlus,
  Users,
  X,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export function EmployeeDirectory({ org }: { org: Organization }) {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data: employees, isLoading } = useQuery<Employee[]>({
    queryKey: ['employees', org.id],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data;
    }
  });

  useEffect(() => {
    const channel = echo.private(`organization.${org.id}`)
      .listen('UserUpdated', () => {
        queryClient.invalidateQueries({ queryKey: ['employees', org.id] });
      });

    return () => {
      echo.leave(`organization.${org.id}`);
    };
  }, [org.id, queryClient]);

  const filteredEmployees = employees?.filter(e => 
    `${e.first_name} ${e.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-serif italic text-white border-none">Personnel Directory</h1>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">Manage your team and their architectural attributes.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-3 rounded-lg bg-[#c5a059] px-8 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-black transition-all hover:bg-[#b8944d] active:scale-95 shadow-xl shadow-brand/10"
        >
          <UserPlus className="h-4 w-4" />
          Add Personnel
        </button>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-[#2a2a2a] bg-[#111] p-2 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border-none bg-[#0a0a0a] py-3 pl-12 pr-4 text-xs text-gray-300 focus:ring-1 focus:ring-brand/40"
          />
        </div>
        <button className="flex items-center gap-2 rounded-lg border border-[#2a2a2a] bg-[#111] px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white transition-all">
          <Filter className="h-3 w-3" />
          Filter
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#111] shadow-2xl overflow-x-auto">
        {isLoading ? (
           <div className="flex justify-center p-20">
             <Loader2 className="h-8 w-8 animate-spin text-primary" />
           </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-[#0a0a0a] border-b border-[#2a2a2a]">
              <tr>
                <th className="px-6 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Employee</th>
                <th className="px-6 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                {org.settings.customEmployeeFields.map(field => (
                  <th key={field.id} className="px-6 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    {field.label}
                  </th>
                ))}
                <th className="px-6 py-5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1a1a]">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="group hover:bg-[#111] transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-[#c5a059] font-serif font-bold group-hover:border-brand/40 transition-all">
                        {emp.first_name.charAt(0)}{emp.last_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-serif italic text-white text-base leading-none">{emp.first_name} {emp.last_name}</p>
                        <p className="mt-1.5 text-[10px] text-gray-500 font-bold uppercase tracking-tighter">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={cn(
                      "inline-flex items-center rounded-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest",
                      emp.status === 'active' ? "bg-emerald-950/30 text-emerald-500 border border-emerald-900/50" : "bg-amber-950/30 text-amber-500 border border-amber-900/50"
                    )}>
                      {emp.status}
                    </span>
                  </td>
                  {org.settings.customEmployeeFields.map(field => (
                    <td key={field.id} className="px-6 py-5 text-xs text-gray-400 font-mono">
                      {emp.custom_data?.[field.id] || <span className="opacity-20">—</span>}
                    </td>
                  ))}
                  <td className="px-6 py-5 text-right">
                    <button className="p-2 text-gray-700 hover:text-white transition-colors">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={3 + org.settings.customEmployeeFields.length} className="px-6 py-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
                      <Users className="h-8 w-8" />
                    </div>
                    <p className="mt-4 font-semibold text-slate-900">No personnel found</p>
                    <p className="text-sm text-slate-500">Add your first employee to get started.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <AddEmployeeModal 
            org={org} 
            onClose={() => setIsAdding(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function AddEmployeeModal({ org, onClose }: { org: Organization, onClose: () => void }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    custom_data: {} as Record<string, string>
  });
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/users', formData);
      queryClient.invalidateQueries({ queryKey: ['employees', org.id] });
      toast.success('Personnel unit successfully appended to organization schema');
      onClose();
    } catch (error) {
      console.error(error);
      toast.error('Failed to append personnel unit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl overflow-hidden rounded-xl bg-[#111] shadow-2xl border border-[#2a2a2a]"
      >
        <div className="flex items-center justify-between border-b border-[#2a2a2a] px-10 py-8 bg-[#0a0a0a]">
          <h3 className="text-2xl font-serif italic text-white">Personnel Architectural Entry</h3>
          <button onClick={onClose} className="p-2 text-gray-600 hover:text-white transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-10">
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">First Name</label>
              <input 
                required
                type="text" 
                value={formData.first_name}
                onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                className="w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-5 py-3 text-sm text-white focus:border-brand focus:outline-none transition-colors"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Last Name</label>
              <input 
                required
                type="text" 
                value={formData.last_name}
                onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                className="w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-5 py-3 text-sm text-white focus:border-brand focus:outline-none transition-colors"
              />
            </div>
            <div className="col-span-full space-y-3">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Operational Email</label>
              <input 
                required
                type="email" 
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-5 py-3 text-sm text-white focus:border-brand focus:outline-none transition-colors"
              />
            </div>
          </div>

          {org.settings.customEmployeeFields.length > 0 && (
            <div className="space-y-8 pt-8 border-t border-[#2a2a2a]">
              <h4 className="text-[10px] font-bold text-[#c5a059] uppercase tracking-[0.2em]">Custom Organizational Schema</h4>
              <div className="grid gap-8 sm:grid-cols-2">
                {org.settings.customEmployeeFields.map(field => (
                  <div key={field.id} className="space-y-3">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{field.label}</label>
                    <input 
                      type={field.type === 'date' ? 'date' : 'text'}
                      value={formData.custom_data[field.id] || ''}
                      onChange={e => setFormData({ 
                        ...formData, 
                        custom_data: { ...formData.custom_data, [field.id]: e.target.value } 
                      })}
                      className="w-full rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-5 py-3 text-sm text-white focus:border-brand focus:outline-none transition-colors"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-6 pt-6">
            <button 
              type="button" 
              onClick={onClose}
              className="text-[10px] font-bold text-gray-500 uppercase tracking-widest hover:text-white transition-colors"
            >
              Abort entry
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex items-center gap-3 rounded-lg bg-[#c5a059] px-10 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-black shadow-2xl shadow-brand/10 active:scale-95 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Append to Personnel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
