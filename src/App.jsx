import { LayoutDashboard, Users, Activity, Settings, Bell } from 'lucide-react';
import Dashboard from './components/Dashboard';

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden bg-charcoal-950 text-zinc-50">
      {/* Sidebar */}
      <aside className="w-64 border-r border-charcoal-800 bg-charcoal-900 flex flex-col z-20">
        <div className="h-16 flex items-center px-6 border-b border-charcoal-800">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500 mr-3 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
            <Activity size={20} />
          </div>
          <span className="font-semibold text-lg tracking-tight">GBP Autopilot</span>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-1">
          <a href="#" className="flex items-center px-3 py-2.5 bg-emerald-500/10 text-emerald-400 rounded-lg font-medium transition-colors border border-emerald-500/20 shadow-inner">
            <LayoutDashboard size={20} className="mr-3" />
            Dashboard
          </a>
          <a href="#" className="flex items-center px-3 py-2.5 text-zinc-400 hover:bg-charcoal-800 hover:text-zinc-50 rounded-lg font-medium transition-colors">
            <Users size={20} className="mr-3" />
            Clients
          </a>
          <a href="#" className="flex items-center px-3 py-2.5 text-zinc-400 hover:bg-charcoal-800 hover:text-zinc-50 rounded-lg font-medium transition-colors">
            <Settings size={20} className="mr-3" />
            Settings
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-charcoal-950 relative overflow-hidden">
        {/* Subtle ambient background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
        
        <header className="h-16 border-b border-charcoal-800/60 bg-charcoal-950/80 flex items-center justify-end px-8 backdrop-blur-xl z-10 sticky top-0">
          <button className="p-2 rounded-full hover:bg-charcoal-800 transition-colors text-zinc-400 hover:text-zinc-50 relative group">
            <Bell size={20} className="group-hover:animate-swing" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-charcoal-900 shadow-[0_0_8px_rgba(244,63,94,0.8)]"></span>
          </button>
        </header>
        
        <Dashboard />
      </main>
    </div>
  );
}
