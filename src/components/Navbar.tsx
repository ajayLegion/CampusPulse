import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon, Sparkles, LogOut, Menu, X, Shield } from 'lucide-react';
import type { AdminUser } from '../services/auth';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  adminUser: AdminUser | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate, adminUser, onLogout }) => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', path: 'landing' },
    { label: 'Student Dashboard', path: 'student-dashboard' },
  ];

  const handleLinkClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'py-3 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md border-b border-slate-200/40 dark:border-slate-800/40 shadow-sm'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={() => handleLinkClick('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-primary/25 group-hover:scale-105 transition-transform duration-300">
            <Sparkles className="w-5 h-5 animate-pulse-slow" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              CampusPulse
            </span>
            <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-1 tracking-wider uppercase">
              Smart Portal
            </span>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleLinkClick(link.path)}
              className={`text-sm font-medium transition-colors cursor-pointer relative py-1 ${
                currentPath === link.path || (link.path === 'student-dashboard' && currentPath.includes('feedback'))
                  ? 'text-primary dark:text-secondary'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {link.label}
              {(currentPath === link.path || (link.path === 'student-dashboard' && currentPath.includes('feedback'))) && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary dark:bg-secondary rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-4">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* Admin Panel button or Logged-in indicator */}
          {adminUser ? (
            <div className="flex items-center gap-3 bg-primary/10 dark:bg-primary/20 border border-primary/20 rounded-xl pl-3 pr-2 py-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary dark:text-sky-400">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </div>
              <button
                onClick={() => handleLinkClick('admin-dashboard')}
                className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-primary dark:hover:text-sky-400 cursor-pointer"
              >
                Dashboard
              </button>
              <button
                onClick={onLogout}
                className="w-7 h-7 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleLinkClick('login')}
              className="text-sm font-semibold px-4.5 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 shadow-sm transition-colors cursor-pointer"
            >
              Admin Login
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 py-6 px-6 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-4 shadow-xl z-50 animate-fade-in">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleLinkClick(link.path)}
              className={`text-left text-base font-semibold py-2 transition-colors border-b border-slate-100 dark:border-slate-900 ${
                currentPath === link.path
                  ? 'text-primary dark:text-secondary'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {link.label}
            </button>
          ))}
          {adminUser ? (
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span>Logged in as Admin</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{adminUser.email}</span>
              </div>
              <button
                onClick={() => handleLinkClick('admin-dashboard')}
                className="w-full text-center py-2.5 rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-400 font-semibold text-sm cursor-pointer"
              >
                Go to Admin Dashboard
              </button>
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center py-2.5 rounded-xl bg-rose-500/10 text-rose-500 font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleLinkClick('login')}
              className="w-full text-center py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold text-sm transition-colors cursor-pointer mt-2"
            >
              Admin Login
            </button>
          )}
        </div>
      )}
    </nav>
  );
};
