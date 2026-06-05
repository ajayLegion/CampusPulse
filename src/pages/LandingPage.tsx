import React, { useState } from 'react';
import { Shield, Sparkles, Send, ShieldAlert, Calendar, CheckSquare, BarChart3, EyeOff, Lock, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';
import { authService } from '../services/auth';

interface LandingPageProps {
  onNavigate: (path: string) => void;
  onLoginSuccess: (user: any) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onLoginSuccess }) => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await authService.signIn(email, password);
      onLoginSuccess(user);
      showToast({
        type: 'success',
        title: 'Login Successful',
        message: 'Welcome back to the CampusPulse Admin Dashboard.'
      });
      onNavigate('admin-dashboard');
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Authentication Failed',
        message: err.message || 'Invalid credentials. Hint: admin@campuspulse.edu / admin123'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-24 pb-16 overflow-hidden">
      {/* Premium Decorative Blur Blobs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-float" />
      <div className="absolute top-1/3 right-1/10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl -z-10" style={{ animationDelay: '2s' }} />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[calc(100vh-160px)]">
        {/* Hero Section */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 dark:bg-primary/20 text-xs font-semibold text-primary dark:text-sky-400"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen Academic Feedback System</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
          >
            CampusPulse <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Smart Grievance & Feedback Hub
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed"
          >
            Centralized course ratings, anonymous complaint registers, and custom event evaluation tools. Empowering campuses with privacy, clarity, and real-time analytical reports.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center gap-4"
          >
            <button
              onClick={() => onNavigate('student-dashboard')}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/35 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
            >
              <span>Access Student Portal</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setShowLoginModal(true)}
              className="px-6 py-3.5 rounded-2xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              Admin Workspace
            </button>
          </motion.div>
        </div>

        {/* Hero Interactive Illustration */}
        <div className="lg:col-span-5 flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', duration: 0.8 }}
            className="w-full max-w-md p-6 glass-card relative"
          >
            {/* Absolute Badges */}
            <div className="absolute -top-4 -left-4 px-4 py-2 bg-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 text-xs flex items-center gap-1.5 animate-float">
              <EyeOff className="w-3.5 h-3.5" />
              <span>100% Anonymous</span>
            </div>

            <div className="absolute -bottom-4 -right-4 px-4 py-2 bg-amber-500 text-white font-bold rounded-2xl shadow-lg shadow-amber-500/20 text-xs flex items-center gap-1.5" style={{ animationDelay: '3s' }}>
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Real-time Charts</span>
            </div>

            {/* Visual Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">live-preview.sh</span>
            </div>

            {/* Graphic Content Grid */}
            <div className="mt-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary dark:text-sky-400">
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold block">Semester 6A Evaluation</span>
                    <span className="text-[10px] text-slate-400">4 responses today</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Active</span>
              </div>

              {/* Dummy Analytics Charts Graphic */}
              <div className="p-4 rounded-xl bg-slate-100/30 dark:bg-slate-900/30 border border-slate-200/20 dark:border-slate-800/20 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-500">Grievances Resolution</span>
                  <span className="font-extrabold text-emerald-500">88%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full" style={{ width: '88%' }} />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-[10px]">
                  <div className="text-center p-1.5 rounded-lg bg-white/60 dark:bg-slate-850/60 shadow-sm border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 block">Total</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 text-xs">48</span>
                  </div>
                  <div className="text-center p-1.5 rounded-lg bg-white/60 dark:bg-slate-850/60 shadow-sm border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 block">Solved</span>
                    <span className="font-bold text-emerald-500 text-xs">42</span>
                  </div>
                  <div className="text-center p-1.5 rounded-lg bg-white/60 dark:bg-slate-850/60 shadow-sm border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 block">Pending</span>
                    <span className="font-bold text-amber-500 text-xs">6</span>
                  </div>
                </div>
              </div>

              {/* Action Banner */}
              <div className="p-3.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500">
                <span>Join 2,400+ students reporting safely</span>
                <span className="font-bold text-primary dark:text-sky-400">Join Portal</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Showcase Section */}
      <div className="max-w-7xl mx-auto px-6 mt-16 pt-16 border-t border-slate-200/50 dark:border-slate-800/50">
        <h2 className="text-2xl font-bold text-center text-slate-900 dark:text-white mb-10">
          Core Features Built for Educational Growth
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 glass-card text-left space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center border border-rose-500/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Strict Identity Privacy</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Our complaint modules are completely separated from authentication registers. No USN, Name, IP address, or digital identifiers are saved.
            </p>
          </div>

          <div className="p-6 glass-card text-left space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Custom Event Feedbacks</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Faculty members can instantiate feedback questionnaires for labs, workshops, and lectures, generating auto-QR codes and evaluation keys instantly.
            </p>
          </div>

          <div className="p-6 glass-card text-left space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Command Analytics System</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Interactive administrative control displays distribution charts, subject comparisons, dynamic lists, AI heuristics, and Excel/PDF reports.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-slate-200/30 dark:border-slate-800/30 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 dark:text-slate-400 gap-4">
        <span>© 2026 CampusPulse System. All Rights Reserved.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-primary transition-colors">Documentation</a>
        </div>
      </footer>

      {/* Admin Login Modal (Glassmorphism design) */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div 
            className="absolute inset-0" 
            onClick={() => setShowLoginModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-md p-8 glass-card border border-white/20 relative z-10"
          >
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-slate-900/10 dark:bg-white/10 flex items-center justify-center text-slate-900 dark:text-white mx-auto">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Admin Workspace Portal</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Log in to view complaints, customize events, and evaluate analytics.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  ADMIN EMAIL ADDRESS
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@campuspulse.edu"
                    className="w-full glass-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  PASSWORD
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full glass-input"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="bg-slate-100 dark:bg-slate-900/60 rounded-xl p-3 border border-slate-200/50 dark:border-slate-800/50 text-[11px] text-slate-500 leading-normal text-left">
                <span className="font-bold text-primary dark:text-sky-400 block mb-0.5">Mock Review Credentials:</span>
                Email: <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-900 dark:text-slate-200 font-mono">admin@campuspulse.edu</code><br />
                Password: <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-900 dark:text-slate-200 font-mono">admin123</code>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-xs font-semibold hover:opacity-95 shadow-md shadow-primary/20 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {loading ? 'Logging in...' : 'Sign In'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
