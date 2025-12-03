import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  Users, 
  GitBranch, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Menu, 
  Bell, 
  Search,
  BookOpen,
  ClipboardCheck,
  Briefcase,
  ChevronRight,
  Sun,
  Moon,
  Clock,
  Wallet,
  Megaphone,
  FolderKanban,
  MessageSquare,
  GraduationCap,
  Award,
  ShieldAlert
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { PersonnelDirectory } from './PersonnelDirectory';
import { WorkflowCenter } from './WorkflowCenter';
import { CustomizationPanel } from './CustomizationPanel';
import { ProjectHub } from './ProjectHub';
import { ExaminationTool } from './ExaminationTool';
import { AttendanceModule } from './AttendanceModule';
import { PayrollModule } from './PayrollModule';
import { NoticeBoard } from './NoticeBoard';
import { ChatSystem } from './ChatSystem';
import { TrainingModule } from './TrainingModule';
import { GrievanceSystem } from './GrievanceSystem';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function Dashboard() {
  const { user, organization, theme, toggleTheme, setAuth } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'personnel', label: 'Personnel', icon: Users },
    { id: 'chat', label: 'Communications', icon: MessageSquare },
    { id: 'training', label: 'Learning Hub', icon: GraduationCap },
    { id: 'talent', label: 'Talent Node', icon: Award },
    { id: 'integrity', label: 'Integrity', icon: ShieldAlert },
    { id: 'projects', label: 'Project Hub', icon: FolderKanban },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'payroll', label: 'Payroll', icon: Wallet },
    { id: 'workflows', label: 'Workflows', icon: GitBranch },
    { id: 'notices', label: 'Notices', icon: Megaphone },
    { id: 'tools', label: 'System', icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setAuth(null, null, null);
  };

  return (
    <div className={cn("flex h-screen overflow-hidden", theme === 'dark' ? 'dark bg-background' : 'bg-slate-50/50')}>
      {/* Sidebar */}
      <motion.aside 
        animate={{ width: sidebarOpen ? 260 : 80 }}
        className="relative flex flex-col border-r bg-card shadow-xl transition-all z-20"
      >
        <div className="flex h-20 items-center px-6">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <Briefcase className="h-6 w-6" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="ml-3 text-lg font-bold tracking-tight text-foreground truncate"
              >
                FlexHR <span className="text-primary font-light italic text-xs">OS</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex items-center w-full rounded-lg px-4 py-3 transition-all group",
                  active 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5 flex-shrink-0", active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                {sidebarOpen && (
                  <span className="ml-3 font-semibold text-[10px] uppercase tracking-wider">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t p-4 space-y-2">
          <button 
            onClick={toggleTheme}
            className="flex w-full items-center rounded-lg px-4 py-3 text-muted-foreground hover:bg-muted transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            {sidebarOpen && <span className="ml-3 text-xs font-semibold uppercase tracking-wider">Mode</span>}
          </button>
          <button 
            onClick={handleLogout}
            className="flex w-full items-center rounded-lg px-4 py-3 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {sidebarOpen && <span className="ml-3 text-xs font-semibold uppercase tracking-wider">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-background">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b bg-card/80 backdrop-blur-md px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-muted-foreground hover:bg-muted"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex flex-col">
              <h2 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider leading-none mb-1">
                {organization?.name} 
              </h2>
              <span className="text-sm font-bold text-foreground">
                {navItems.find(n => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="w-56 rounded-md border border-input bg-muted/40 py-2 pl-10 pr-4 text-xs focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder:font-medium"
              />
            </div>
            
            <div className="flex items-center gap-3 border-l pl-6">
              <div className="h-9 w-9 overflow-hidden rounded-lg bg-primary/10 border flex items-center justify-center text-primary font-bold text-sm shadow-inner">
                {user?.first_name?.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-foreground leading-none">{user?.first_name} {user?.last_name}</p>
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                   {user?.roles?.[0]?.name || 'Staff'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 5 }}
              transition={{ duration: 0.15 }}
              className="max-w-7xl mx-auto"
            >
              {activeTab === 'overview' && <Overview />}
              {activeTab === 'personnel' && <PersonnelDirectory />}
              {activeTab === 'chat' && <ChatSystem />}
              {activeTab === 'training' && <TrainingModule />}
              {activeTab === 'talent' && <ExaminationTool />}
              {activeTab === 'integrity' && <GrievanceSystem />}
              {activeTab === 'projects' && <ProjectHub />}
              {activeTab === 'attendance' && <AttendanceModule />}
              {activeTab === 'payroll' && <PayrollModule />}
              {activeTab === 'workflows' && <WorkflowCenter />}
              {activeTab === 'notices' && <NoticeBoard />}
              {activeTab === 'tools' && (
                <Tabs defaultValue="customization" className="space-y-8">
                  <TabsList className="bg-muted h-12 px-1">
                    <TabsTrigger value="customization" className="text-xs font-bold uppercase tracking-widest px-8">Configuration</TabsTrigger>
                    <TabsTrigger value="ai-tools" className="text-xs font-bold uppercase tracking-widest px-8">AI Examiner</TabsTrigger>
                  </TabsList>
                  <TabsContent value="customization">
                    <CustomizationPanel />
                  </TabsContent>
                  <TabsContent value="ai-tools">
                    <ExaminationTool />
                  </TabsContent>
                </Tabs>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function Overview() {
  const { organization, user } = useStore();
  
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Operational Pulse</h1>
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {organization?.name} • Security Level: High • Role: {user?.roles?.[0]?.name || 'Staff'}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <OverviewStat label="Active Personnel" value="128" trend="+4 this week" />
        <OverviewStat label="Cycles Running" value="14" trend="3 pending" />
        <OverviewStat label="Average Score" value="8.4" trend="AI Assessment" />
        <OverviewStat label="Resource Load" value="86%" trend="Stable" />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="shadow-sm border-muted/60 bg-card/50">
          <CardHeader>
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
              <Megaphone className="h-4 w-4" />
              Organizational Broadcast
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-muted-foreground border-l-2 border-primary pl-4 py-1 italic">
              "System maintenance scheduled for Sunday. The architectural manifold is currently stable. All automated workflows are processing under the specified HR protocols."
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4">
               <button className="flex items-center gap-3 p-4 rounded-xl border bg-background hover:bg-muted transition-colors text-left group">
                  <BookOpen className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Protocol Audit</span>
               </button>
               <button className="flex items-center gap-3 p-4 rounded-xl border bg-background hover:bg-muted transition-colors text-left group">
                  <ClipboardCheck className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Security Logs</span>
               </button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-muted/60 bg-card/50">
          <CardHeader>
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Quick Deployment
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col h-full justify-center gap-4 py-2">
            <p className="text-sm text-muted-foreground mb-4">
              Instantiate a new hiring cycle or personnel project immediately based on the current manifold blueprints.
            </p>
            <div className="grid grid-cols-2 gap-4 pb-4">
              <Button className="h-12 text-[10px] uppercase font-bold tracking-widest gap-2 shadow-lg shadow-primary/20">
                 New Cycle
                 <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" className="h-12 text-[10px] uppercase font-bold tracking-widest">
                 View Samples
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function OverviewStat({ label, value, trend }: { label: string, value: string, trend?: string }) {
  return (
    <Card className="shadow-none border-muted/40 bg-card">
      <CardContent className="p-8">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-4">{label}</p>
        <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
        {trend && <p className="text-[9px] font-bold text-primary uppercase mt-1 tracking-wider opacity-80">{trend}</p>}
      </CardContent>
    </Card>
  );
}

// END OF FILE

