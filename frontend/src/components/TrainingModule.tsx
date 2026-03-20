import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  BookOpen, 
  Play, 
  CheckCircle2, 
  Clock, 
  Award,
  Video,
  FileText,
  ChevronRight,
  BrainCircuit,
  Lock,
  Sparkles,
  Plus,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

export function TrainingModule() {
  const { organization, user } = useStore();
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const queryClient = useQueryClient();

  const { data: courses, isLoading } = useQuery({
    queryKey: ['training_courses', organization?.id],
    queryFn: async () => {
      const res = await api.get('/training-courses');
      return res.data;
    },
    enabled: !!organization?.id
  });

  const isAdmin = user?.roles?.some((r: any) => r.name === 'admin' || r.name === 'manager');

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Architectural Training Hub</h1>
          <p className="text-sm text-muted-foreground mt-1">Enhance organizational intelligence through modular learning units.</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Dialog open={isAdding} onOpenChange={setIsAdding}>
              <DialogTrigger render={
                <Button variant="outline" className="gap-2 h-11 px-8 font-bold uppercase tracking-widest text-[10px]">
                  <Plus className="h-4 w-4" />
                  Add Curriculum
                </Button>
              } />
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold tracking-tight">New Curriculum Entry</DialogTitle>
                </DialogHeader>
                <AddCourseForm onClose={() => setIsAdding(false)} />
              </DialogContent>
            </Dialog>
          )}
          <Button className="gap-2 h-11 px-8 shadow-lg shadow-primary/20 font-bold uppercase tracking-widest text-[10px]">
            <Play className="h-4 w-4" />
            Resume Last Unit
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Course Catalog */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Available Curriculums</h3>
             <Badge variant="outline" className="text-[8px] font-bold">{courses?.length || 0} Modules Loaded</Badge>
          </div>
          
          <div className="grid gap-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 bg-muted/40 animate-pulse rounded-2xl border-2 border-dashed" />
              ))
            ) : (courses || []).map((course: any) => (
              <Card key={course.id} className="group overflow-hidden border-muted/60 bg-card/60 hover:shadow-xl transition-all hover:scale-[1.01] cursor-pointer" onClick={() => setSelectedCourse(course)}>
                <CardContent className="p-0 flex flex-col sm:flex-row h-full">
                  <div className="w-full sm:w-48 bg-muted/50 border-r border-dashed flex items-center justify-center shrink-0 p-6">
                     <div className="h-16 w-16 rounded-2xl bg-background shadow-inner flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        {course.type === 'video' ? <Video className="h-8 w-8" /> : <FileText className="h-8 w-8" />}
                     </div>
                  </div>
                  <div className="p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary" className="text-[8px] font-bold uppercase tracking-widest bg-primary/10 text-primary border-none">
                           {course.category}
                        </Badge>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
                           <Clock className="h-3 w-3" />
                           {course.duration} MIN
                        </div>
                      </div>
                      <h4 className="text-lg font-bold tracking-tight mb-2 group-hover:text-primary transition-colors">{course.title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 italic">{course.description}</p>
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                          <div key={i} className="h-6 w-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[7px] font-bold text-muted-foreground">
                            {i}
                          </div>
                        ))}
                      </div>
                      <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-wider group-hover:bg-primary group-hover:text-primary-foreground">
                        Initialize
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {(!isLoading && (!courses || courses.length === 0)) && (
               <div className="py-24 text-center rounded-2xl border-2 border-dashed bg-muted/10 opacity-60">
                 <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground italic">
                   No learning modules registered in the training manifold.
                 </p>
               </div>
            )}
          </div>
        </div>

        {/* Learning Stats & Progress */}
        <div className="space-y-8">
          <Card className="border-primary/20 bg-primary/5 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Award className="h-24 w-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-primary" />
                Dossier Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                   <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-none">Synergy Completion</p>
                   <p className="text-lg font-bold leading-none">68%</p>
                </div>
                <Progress value={68} className="h-1.5 bg-primary/10" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 rounded-xl bg-background/50 border shadow-inner">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Certificates</p>
                    <p className="text-xl font-bold">12</p>
                 </div>
                 <div className="p-4 rounded-xl bg-background/50 border shadow-inner">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">XP Points</p>
                    <p className="text-xl font-bold">2,450</p>
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-muted/60 bg-card/40">
             <CardHeader>
               <CardTitle className="text-xs font-bold uppercase tracking-widest">Upcoming Assignments</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
                {[
                  { title: "Quantum HR Protocols", date: "May 15", type: "Exam" },
                  { title: "Neural Diversity Unit", date: "May 22", type: "Video" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-background/30 hover:bg-background/80 transition-all group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                         {item.type === 'Exam' ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Play className="h-4 w-4 text-sky-500" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold truncate leading-tight tracking-tight">{item.title}</p>
                        <p className="text-[9px] font-bold uppercase text-muted-foreground mt-0.5">{item.date}</p>
                      </div>
                    </div>
                    <Lock className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                ))}
             </CardContent>
          </Card>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
             <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold uppercase tracking-widest">AI Learning Path</span>
             </div>
             <p className="text-xs text-muted-foreground italic leading-relaxed">
               "Based on your recent architectural activity, the AI recommends initializing the **Neural Workflow Optimization** module to increase efficiency by 14%."
             </p>
             <Button variant="link" className="text-[10px] font-bold uppercase p-0 mt-4 h-auto text-primary">Initialize AI Path</Button>
          </div>
        </div>
      </div>

      <Dialog open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
        <DialogContent className="sm:max-w-4xl p-0 overflow-hidden border-none shadow-2xl bg-background/95 backdrop-blur-xl">
           {selectedCourse && (
             <div className="flex flex-col h-[80vh]">
                <div className="aspect-video bg-black flex items-center justify-center text-white/20 relative group">
                   {selectedCourse.type === 'video' ? (
                     <Video className="h-20 w-20 group-hover:scale-110 transition-transform" />
                   ) : (
                     <FileText className="h-20 w-20 group-hover:scale-110 transition-transform" />
                   )}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                      <div className="flex items-center gap-4 w-full">
                         <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: '40%' }} />
                         </div>
                         <span className="text-[10px] font-bold uppercase text-white whitespace-nowrap">40% Complete</span>
                      </div>
                   </div>
                </div>
                <div className="p-10 flex-1 overflow-y-auto space-y-6">
                   <div className="flex items-center justify-between">
                      <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase px-3 py-1">
                        {selectedCourse.category}
                      </Badge>
                      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {selectedCourse.duration} Minutes Remaining
                      </div>
                   </div>
                   <h2 className="text-3xl font-bold tracking-tight">{selectedCourse.title}</h2>
                   <div className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                      {selectedCourse.description}
                      <p className="mt-4">
                        This module covers the core architectural principles required for organizational synergy. Complete all units to unlock the associated credential.
                      </p>
                   </div>
                   <div className="pt-8 border-t flex justify-between items-center">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5" />
                         </div>
                         <span className="text-sm font-bold uppercase tracking-widest text-emerald-500">Unit Validated</span>
                      </div>
                      <Button className="h-12 px-10 text-[10px] font-bold uppercase tracking-[0.2em] shadow-xl shadow-primary/20">
                         Proceed to Next Unit
                         <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                   </div>
                </div>
             </div>
           )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AddCourseForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Engineering',
    duration: 30,
    type: 'video'
  });

  const mutation = useMutation({
    mutationFn: async (newData: any) => {
      await api.post('/training-courses', newData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['training_courses'] });
      toast.success("Curriculum integrated into the manifold");
      onClose();
    }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-6 py-4">
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Course Title</Label>
        <Input 
          required 
          value={formData.title}
          onChange={e => setFormData({...formData, title: e.target.value})}
          className="h-11"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
          <Input 
            value={formData.category}
            onChange={e => setFormData({...formData, category: e.target.value})}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Duration (Min)</Label>
          <Input 
            type="number"
            value={formData.duration}
            onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
            className="h-11"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Unit Type</Label>
        <Select 
          value={formData.type} 
          onValueChange={v => v && setFormData({...formData, type: v})}
        >
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="video">Video Transmission</SelectItem>
            <SelectItem value="text">Document Archetype</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Learning Content Description</Label>
        <Textarea 
          required 
          value={formData.description}
          onChange={e => setFormData({...formData, description: e.target.value})}
          className="min-h-[100px]"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="ghost" type="button" onClick={onClose} className="uppercase text-[10px] font-bold tracking-widest">
          Abort
        </Button>
        <Button type="submit" disabled={mutation.isPending} className="px-8 h-11 uppercase text-[10px] font-bold tracking-[0.2em] shadow-lg shadow-primary/20">
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
          Propagate Curriculum
        </Button>
      </div>
    </form>
  );
}
