import { useEffect, useState } from 'react';
import { BookOpenCheck, Wifi, WifiOff, LogOut, ShieldCheck, User } from 'lucide-react';

interface HeaderProps {
  activeTab: 'principal' | 'teacher';
  setActiveTab: (tab: 'principal' | 'teacher') => void;
  teacherSession: { email: string; name: string; uid: string } | null;
  onLogout: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  teacherSession,
  onLogout
}: HeaderProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800/80 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/logo.png"
              alt="The Educators School Logo"
              className="h-6 w-6 md:h-8 md:w-8 object-contain shrink-0 animate-none"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="text-base font-bold leading-none uppercase tracking-tight text-slate-100">
                CS Lesson Plan
              </h1>
              <p className="text-[9px] font-mono text-slate-400 tracking-wider mt-0.5 uppercase font-bold">
                The Educators School
              </p>
            </div>
          </div>

          {/* Tab Navigation Center */}
          <nav className="flex h-20 items-center">
            <button
              id="tab_principal_btn"
              onClick={() => setActiveTab('principal')}
              className={`h-20 px-4 sm:px-6 border-b-4 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'principal'
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-950/30'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              <BookOpenCheck className="w-4 h-4 shrink-0" />
              Principal
            </button>
            <button
              id="tab_teacher_btn"
              onClick={() => setActiveTab('teacher')}
              className={`h-20 px-4 sm:px-6 border-b-4 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'teacher'
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-950/30'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Teacher </span>
              {teacherSession && (
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              )}
            </button>
          </nav>

          {/* Right corner indicators */}
          <div className="flex items-center gap-3">
            {/* Realtime Status Indicator */}
            <div className="hidden sm:flex items-center">
              {isOnline ? (
                <span
                  id="status_online_badge"
                  className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/45 border border-emerald-800/60 text-emerald-400 rounded-full text-xs font-semibold"
                  title="Application online-enabled & saving locally"
                >
                  <Wifi className="w-3.5 h-3.5 stroke-[2.5]" />
                  ONLINE
                </span>
              ) : (
                <span
                  id="status_offline_badge"
                  className="flex items-center gap-1.5 px-3 py-1 bg-red-950/45 border border-red-800/60 text-red-400 rounded-full text-xs font-semibold animate-pulse"
                  title="Local storage session active offline"
                >
                  <WifiOff className="w-3.5 h-3.5 stroke-[2.5]" />
                  OFFLINE
                </span>
              )}
            </div>

            {/* Current Active User Display & Logout option */}
            {teacherSession ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <div className="hidden md:block text-right">
                  <p className="text-xs font-bold text-slate-200 leading-none">{teacherSession.name}</p>
                  <span className="text-[9px] font-mono font-bold text-slate-500 tracking-wider">TEACHER</span>
                </div>
                <button
                  id="logout_btn"
                  onClick={onLogout}
                  className="p-1.5 bg-slate-850 hover:bg-red-955/35 text-slate-300 hover:text-red-400 border border-slate-705 rounded transition cursor-pointer flex items-center justify-center"
                  title="Logout current teacher session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : null}

          </div>

        </div>
      </div>
    </header>
  );
}
