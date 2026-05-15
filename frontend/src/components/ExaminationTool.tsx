import React, { useState, useRef, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as blazeface from '@tensorflow-models/blazeface';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  Sparkles, 
  Loader2, 
  Camera, 
  Video, 
  CameraOff,
  UserCheck,
  LineChart,
  BarChart3,
  Search,
  ChevronRight,
  GraduationCap,
  Mic,
  Eye,
  MonitorCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { useStore } from '../store/useStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function ExaminationTool() {
  const [activeView, setActiveView] = useState('interview');

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exams & Interviews</h1>
          <p className="text-sm text-muted-foreground mt-1">Written exams, choice questions, interview notes, and browser proctoring.</p>
        </div>
        <Tabs defaultValue="interview" onValueChange={(v: any) => v && setActiveView(v)} className="bg-muted p-1 rounded-xl h-12">
           <TabsList className="bg-transparent border-none">
              <TabsTrigger value="interview" className="px-6 text-[10px] font-bold uppercase tracking-widest">Interviews</TabsTrigger>
              <TabsTrigger value="evaluation" className="px-6 text-[10px] font-bold uppercase tracking-widest">Evaluations</TabsTrigger>
           </TabsList>
        </Tabs>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
           key={activeView}
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           exit={{ opacity: 0, y: -10 }}
           transition={{ duration: 0.2 }}
        >
          {activeView === 'interview' ? <InterviewNode /> : <EvaluationNode />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function InterviewNode() {
  const [question, setQuestion] = useState("Explain the concept of 'Servant Leadership' and how you would apply it to a team of 10 people.");
  const [answer, setAnswer] = useState("");
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [proctoringActive, setProctoringActive] = useState(false);
  const [integrityLogs, setIntegrityLogs] = useState<{log: string, time: string}[]>([]);
  const [integrityScore, setIntegrityScore] = useState(100);
  const [faceStatus, setFaceStatus] = useState('inactive');
  const [audioLevel, setAudioLevel] = useState(0);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const faceModelRef = useRef<any>(null);

  const penalize = (log: string, amount: number) => {
    addLog(log);
    setIntegrityScore(s => Math.max(0, s - amount));
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && proctoringActive) {
        penalize("CRITICAL: Tab switch detected", 15);
        toast.warning("INTEGRITY ALERT: Tab switch detected. Integrity score reduced.");
      }
    };

    const handleBlur = () => {
      if (proctoringActive) {
        penalize("WARNING: Window focus lost", 5);
      }
    };

    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setFullscreenActive(active);
      if (proctoringActive && !active) {
        penalize("WARNING: Fullscreen exited", 10);
      }
    };

    const blockAction = (event: Event) => {
      if (!proctoringActive) return;
      event.preventDefault();
      penalize("WARNING: Restricted browser action blocked", 3);
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('copy', blockAction);
    document.addEventListener('paste', blockAction);
    document.addEventListener('cut', blockAction);
    document.addEventListener('contextmenu', blockAction);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('copy', blockAction);
      document.removeEventListener('paste', blockAction);
      document.removeEventListener('cut', blockAction);
      document.removeEventListener('contextmenu', blockAction);
    };
  }, [proctoringActive]);

  useEffect(() => {
    if (!proctoringActive) return;

    let cancelled = false;
    const faceInterval = window.setInterval(async () => {
      if (!videoRef.current || !faceModelRef.current || videoRef.current.readyState < 2) return;

      const predictions = await faceModelRef.current.estimateFaces(videoRef.current, false);
      if (cancelled) return;

      if (predictions.length === 0) {
        setFaceStatus('no face');
        penalize("CRITICAL: No face detected", 8);
      } else if (predictions.length > 1) {
        setFaceStatus('multiple faces');
        penalize("CRITICAL: Multiple faces detected", 12);
      } else {
        setFaceStatus('verified');
      }
    }, 3500);

    const audioInterval = window.setInterval(() => {
      const analyser = analyserRef.current;
      if (!analyser) return;

      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      const average = Math.round(data.reduce((sum, value) => sum + value, 0) / data.length);
      setAudioLevel(average);

      if (average > 80) {
        penalize("WARNING: Elevated background audio detected", 4);
      }
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(faceInterval);
      window.clearInterval(audioInterval);
    };
  }, [proctoringActive]);

  const addLog = (log: string) => {
    setIntegrityLogs(prev => [
      { log, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ...prev.slice(0, 9)
    ]);
  };

  const toggleProctoring = async () => {
    if (proctoringActive) {
      streamRef.current?.getTracks().forEach(track => track.stop());
      audioContextRef.current?.close();
      if (document.fullscreenElement) await document.exitFullscreen();
      streamRef.current = null;
      audioContextRef.current = null;
      analyserRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setProctoringActive(false);
      setFaceStatus('inactive');
      setAudioLevel(0);
      setFullscreenActive(false);
      addLog("Proctoring session ended");
    } else {
       try {
         await tf.ready();
         faceModelRef.current = faceModelRef.current ?? await blazeface.load();

         const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user' },
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
          }
        });
         streamRef.current = stream;
         if (videoRef.current) videoRef.current.srcObject = stream;

         const audioContext = new AudioContext();
         const source = audioContext.createMediaStreamSource(stream);
         const analyser = audioContext.createAnalyser();
         analyser.fftSize = 256;
         source.connect(analyser);
         audioContextRef.current = audioContext;
         analyserRef.current = analyser;

         await document.documentElement.requestFullscreen();
         setProctoringActive(true);
         setFullscreenActive(true);
         addLog("Proctoring active: camera, microphone, face model and fullscreen verified");
         toast.success("Proctoring active: integrity tracking initialized");
       } catch (err) {
         streamRef.current?.getTracks().forEach(track => track.stop());
         toast.error("Proctoring could not start. Camera, microphone, and fullscreen access are required.");
       }
    }
  };

  const analyzeWithAI = async () => {
    if (!answer) return;
    setLoading(true);
    try {
      const res = await api.post('/ai/analyze-interview', { question, answer });
      setAnalysis(res.data.analysis || "Analysis failed.");
      toast.success("AI Analysis Complete");
    } catch (err) {
      console.error(err);
      toast.error("AI analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <Card className="lg:col-span-2 border-muted/60 shadow-sm bg-card/50">
        <CardHeader className="p-8 border-b border-muted/40">
          <div className="flex items-center gap-4">
             <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
                <UserCheck className="h-5 w-5" />
             </div>
             <div>
                <CardTitle className="text-xl font-bold tracking-tight">Structured Interview Review</CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase tracking-widest mt-1">Candidate assessment</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Prompt</Label>
            <div className="p-5 rounded-2xl bg-muted/40 border-2 border-dashed italic text-sm leading-relaxed">
              {question}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Candidate Response</Label>
            <Textarea 
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              placeholder="Record candidate response for architectural analysis..."
              className="min-h-[200px] border-muted/60 focus:ring-1 focus:ring-primary shadow-inner bg-background/50 rounded-2xl"
            />
          </div>

          <div className="flex justify-between items-center pt-4">
             <Button 
              onClick={analyzeWithAI}
              disabled={loading || !answer}
              className="gap-3 h-12 px-10 text-[10px] uppercase font-bold tracking-[0.2em] shadow-xl shadow-primary/20"
             >
               {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
               Run Evaluation
             </Button>
          </div>

          {analysis && (
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="mt-8">
              <div className="p-8 rounded-3xl bg-primary/5 border-2 border-primary/10 prose prose-slate dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed font-medium">
                  {analysis}
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="border-muted/60 shadow-sm bg-card/50">
          <CardHeader>
            <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Video className="h-4 w-4 text-rose-500" />
              Proctoring Stream
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="aspect-video relative rounded-2xl bg-black overflow-hidden border-4 border-muted/60 shadow-inner group">
               {!proctoringActive && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-white/20 gap-2">
                    <CameraOff className="h-8 w-8" />
                    <span className="text-[9px] font-bold uppercase tracking-widest">Feed Offline</span>
                 </div>
               )}
               <video 
                 ref={videoRef} 
                 autoPlay 
                 playsInline 
                 muted 
                 className={cn("w-full h-full object-cover", !proctoringActive && "hidden")} 
               />
               <div className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.8)]" />
             </div>
             
             <Button 
              variant="outline" 
              onClick={toggleProctoring}
              className="w-full h-11 gap-2 text-[10px] font-bold uppercase tracking-widest bg-background/50"
             >
               {proctoringActive ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
               {proctoringActive ? "Stop Proctoring" : "Start Proctoring"}
             </Button>

             <Card className="border-none bg-primary/5 shadow-inner">
               <CardContent className="p-6 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Integrity Score</p>
                  <p className={cn("text-4xl font-black", integrityScore > 70 ? "text-primary" : integrityScore > 40 ? "text-amber-500" : "text-rose-500")}>
                    {integrityScore}%
                  </p>
               </CardContent>
             </Card>

             <div className="grid grid-cols-3 gap-2">
               <ProctorSignal icon={<Eye className="h-3.5 w-3.5" />} label="Face" value={faceStatus} active={faceStatus === 'verified'} />
               <ProctorSignal icon={<Mic className="h-3.5 w-3.5" />} label="Audio" value={`${audioLevel}`} active={audioLevel < 80 && proctoringActive} />
               <ProctorSignal icon={<MonitorCheck className="h-3.5 w-3.5" />} label="Screen" value={fullscreenActive ? 'locked' : 'open'} active={fullscreenActive} />
             </div>
          </CardContent>
        </Card>

        <div className="p-6 rounded-2xl bg-muted/30 border border-muted/40">
           <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Live Integrity Logs</h4>
           <div className="space-y-3">
              {integrityLogs.length === 0 && (
                <p className="text-[9px] font-bold uppercase text-muted-foreground/50 italic py-4 text-center">Logs Buffer Empty</p>
              )}
              {integrityLogs.map((l, i) => (
                <div key={i} className="flex items-center justify-between text-[9px] font-bold uppercase animate-in slide-in-from-left-1">
                  <span className={cn(l.log.includes('CRITICAL') ? "text-rose-500" : l.log.includes('WARNING') ? "text-amber-500" : "text-muted-foreground")}>
                    {l.log}
                  </span>
                  <span className="text-primary/60">{l.time}</span>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}

function ProctorSignal({ icon, label, value, active }: { icon: React.ReactNode, label: string, value: string, active: boolean }) {
  return (
    <div className={cn("rounded-xl border p-3", active ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" : "bg-muted/30 text-muted-foreground")}>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-[8px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <p className="mt-1 text-[10px] font-bold uppercase truncate">{value}</p>
    </div>
  );
}

function EvaluationNode() {
  const { organization } = useStore();
  const [selectedPerson, setSelectedPerson] = useState<any>(null);

  const { data: personnel } = useQuery({
    queryKey: ['users', organization?.id],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data;
    },
    enabled: !!organization?.id
  });

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      <div className="lg:col-span-1 space-y-6">
         <Card className="border-muted/60 bg-muted/20">
            <CardHeader className="pb-4">
               <CardTitle className="text-xs font-bold uppercase tracking-widest">Personnel Matrix</CardTitle>
               <div className="relative pt-4">
                  <Search className="absolute left-3 bottom-3 h-3.5 w-3.5 text-muted-foreground" />
                  <Input placeholder="Filter matrix..." className="h-10 text-xs pl-10" />
               </div>
            </CardHeader>
            <CardContent className="px-2 space-y-1 max-h-[500px] overflow-y-auto">
               {(personnel || []).map((person: any) => (
                 <button 
                  key={person.id} 
                  onClick={() => setSelectedPerson(person)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all",
                    selectedPerson?.id === person.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  )}
                 >
                    <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-[10px] font-bold shrink-0">
                       {person.first_name[0]}{person.last_name[0]}
                    </div>
                    <span className="text-xs font-bold tracking-tight">{person.first_name} {person.last_name}</span>
                 </button>
               ))}
            </CardContent>
         </Card>
      </div>

      <div className="lg:col-span-3 space-y-6">
        {selectedPerson ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
             <div className="flex items-center justify-between bg-card p-8 rounded-3xl border shadow-sm">
                <div className="flex items-center gap-6">
                   <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                      <GraduationCap className="h-10 w-10" />
                   </div>
                   <div>
                      <h2 className="text-2xl font-bold tracking-tight">{selectedPerson.first_name} {selectedPerson.last_name}</h2>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">
                        {selectedPerson.job_title || 'Lead Architect'} • Tenure: 4.2 Cycles
                      </p>
                   </div>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Architecture Score</p>
                   <p className="text-4xl font-black text-primary">9.8</p>
                </div>
             </div>

             <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-muted/60 bg-card/50">
                   <CardHeader>
                      <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                         <LineChart className="h-4 w-4 text-emerald-500" />
                         Performance Metrics
                      </CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      {['Protocol Adherence', 'Synergy Index', 'Output Volume'].map((label, i) => (
                        <div key={i} className="space-y-2">
                           <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                              <span>{label}</span>
                              <span className="text-primary">9{i}%</span>
                           </div>
                           <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: `${90-i*5}%` }} />
                           </div>
                        </div>
                      ))}
                   </CardContent>
                </Card>

                <Card className="border-muted/60 bg-card/50">
                   <CardHeader>
                      <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                         <BarChart3 className="h-4 w-4 text-sky-500" />
                         Organizational Impact
                      </CardTitle>
                   </CardHeader>
                   <CardContent>
                      <div className="h-32 flex items-end gap-2 px-2">
                         {[40, 70, 45, 90, 60, 85].map((h, i) => (
                           <div key={i} className="flex-1 bg-primary/20 hover:bg-primary/40 transition-colors rounded-t-lg" style={{ height: `${h}%` }} />
                         ))}
                      </div>
                      <div className="flex justify-between text-[8px] font-bold uppercase tracking-widest text-muted-foreground mt-4 px-2">
                         <span>Cycle 1</span>
                         <span>Cycle 2</span>
                         <span>Cycle 3</span>
                         <span>Cycle 4</span>
                      </div>
                   </CardContent>
                </Card>
             </div>

             <Card className="border-none bg-primary/5">
                <CardContent className="p-8 space-y-4">
                   <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <h4 className="text-xs font-bold uppercase tracking-widest">AI Synthesis Recommendation</h4>
                   </div>
                   <p className="text-sm text-muted-foreground italic leading-relaxed">
                      "Candidate shows extreme proficiency in Neural Architecture. Recommendation: Elevate to Sector Lead by Q3 to maximize organizational through-put."
                   </p>
                   <Button className="h-10 text-[10px] uppercase font-bold tracking-widest gap-2 bg-primary">
                      Initialize Promotion Sequence
                      <ChevronRight className="h-4 w-4" />
                   </Button>
                </CardContent>
             </Card>
          </div>
        ) : (
          <div className="h-[400px] flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-3xl opacity-40">
             <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-6">
                <Search className="h-8 w-8 text-muted-foreground" />
             </div>
             <h3 className="text-lg font-bold tracking-tight">System Ready</h3>
             <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-2">Select a personnel entity from the matrix to begin evaluation</p>
          </div>
        )}
      </div>
    </div>
  );
}
