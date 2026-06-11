import React, { useState } from 'react';
import { Lock, Mail, ShieldAlert, Key } from 'lucide-react';

interface TeacherLoginProps {
  onLoginSuccess: (email: string, name: string, uid: string) => void;
}

export default function TeacherLogin({ onLoginSuccess }: TeacherLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const targetEmail = 'admin@y.com';
    const targetPassword = 'admin123';
    const targetUid = 'h0BuL8KrV6TFVa5H7U5NxCSYL8o2';

    if (email.trim().toLowerCase() === targetEmail && password === targetPassword) {
      onLoginSuccess(targetEmail, 'Admin Teacher', targetUid);
    } else {
      setError('Invalid teacher credentials. Please check the Email and Password.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 md:my-12 px-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border text-slate-100 border-slate-800 rounded shadow-xl overflow-hidden">
        {/* Card Header */}
        <div className="bg-slate-950 px-5 py-6 text-white relative border-b border-slate-850">
          <div className="absolute top-4 right-4 bg-indigo-500/10 text-indigo-300 text-[10px] px-2 py-0.5 rounded border border-indigo-500/20 flex items-center gap-1 font-mono uppercase font-bold">
            <Lock className="w-3" />
            Secure console
          </div>
          <h2 className="text-base font-bold uppercase tracking-wider text-white">Teacher Console Login</h2>
          <p className="text-slate-300 text-xs mt-1.5 leading-relaxed font-semibold">
            Authorized teachers can draft, publish, modify, duplicate, and archive lesson plans in the register.
          </p>
        </div>

        {/* Card Body */}
        <div className="p-5 md:p-6">
          {error && (
            <div className="mb-4 p-3.5 rounded bg-red-950/30 border border-red-900 text-red-200 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-[12px] uppercase tracking-wide text-red-400">Authentication Blocked</p>
                <p className="text-xs text-red-300 mt-1 font-medium">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label htmlFor="email_field" className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                Teacher Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="email_field"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@y.com"
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-100 placeholder:text-slate-600 text-xs focus:outline-none focus:border-indigo-500 focus:bg-slate-950 transition-all font-semibold"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password_field" className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  id="password_field"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter teacher password"
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-slate-100 placeholder:text-slate-600 text-xs focus:outline-none focus:border-indigo-500 focus:bg-slate-950 transition-all font-sans"
                  required
                />
              </div>
            </div>

            <button
              id="submit_login_btn"
              type="submit"
              className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-3 rounded transition-all cursor-pointer flex justify-center items-center gap-1.5 mt-2 active:scale-[0.98] uppercase tracking-wide border border-transparent"
            >
              Authenticate login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
