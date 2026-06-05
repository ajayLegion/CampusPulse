import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { AcademicFeedback } from './pages/AcademicFeedback';
import { AnonymousComplaint } from './pages/AnonymousComplaint';
import { EventFeedback } from './pages/EventFeedback';
import { AdminDashboard } from './pages/AdminDashboard';
import { authService } from './services/auth';
import type { AdminUser } from './services/auth';

type Path = 
  | 'landing' 
  | 'student-dashboard' 
  | 'feedback-2a' 
  | 'feedback-4a' 
  | 'feedback-6a' 
  | 'feedback-event' 
  | 'anonymous-complaint' 
  | 'admin-dashboard' 
  | 'login';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<Path>(() => {
    // Check if event code query is present (QR code scanning flow)
    const params = new URLSearchParams(window.location.search);
    const code = params.get('event') || params.get('code');
    if (code) return 'feedback-event';
    return 'landing';
  });

  const [qrEventCode, setQrEventCode] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('event') || params.get('code') || '';
  });

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Subscribe to auth state updates
  useEffect(() => {
    const unsubscribe = authService.subscribeToAuthState((user) => {
      setAdminUser(user);
      // Auto redirect to landing if signed out from admin
      if (!user && currentPath === 'admin-dashboard') {
        setCurrentPath('landing');
      }
    });
    return () => unsubscribe();
  }, [currentPath]);

  // Clean URL parameters when student leaves the event page
  const handleBackToDashboard = () => {
    if (qrEventCode) {
      setQrEventCode('');
      // Update browser url without reload
      const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.pushState({ path: newUrl }, '', newUrl);
    }
    setCurrentPath('student-dashboard');
  };

  const handleLogout = async () => {
    await authService.signOut();
    setCurrentPath('landing');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      {/* Confetti canvas helper */}
      <canvas id="confetti-canvas" />

      {/* Navigation Layer */}
      {currentPath !== 'admin-dashboard' && (
        <Navbar 
          currentPath={currentPath} 
          onNavigate={(path) => setCurrentPath(path as Path)} 
          adminUser={adminUser} 
          onLogout={handleLogout}
        />
      )}

      {/* Pages Container */}
      <div className="flex-1 w-full">
        {currentPath === 'landing' && (
          <LandingPage 
            onNavigate={(path) => setCurrentPath(path as Path)} 
            onLoginSuccess={(user) => setAdminUser(user)}
          />
        )}

        {currentPath === 'student-dashboard' && (
          <StudentDashboard 
            onNavigate={(path) => setCurrentPath(path as Path)} 
          />
        )}

        {currentPath === 'feedback-2a' && (
          <AcademicFeedback 
            semester="2A" 
            onBack={() => setCurrentPath('student-dashboard')} 
          />
        )}

        {currentPath === 'feedback-4a' && (
          <AcademicFeedback 
            semester="4A" 
            onBack={() => setCurrentPath('student-dashboard')} 
          />
        )}

        {currentPath === 'feedback-6a' && (
          <AcademicFeedback 
            semester="6A" 
            onBack={() => setCurrentPath('student-dashboard')} 
          />
        )}

        {currentPath === 'feedback-event' && (
          <EventFeedback 
            initialCode={qrEventCode} 
            onBack={handleBackToDashboard} 
          />
        )}

        {currentPath === 'anonymous-complaint' && (
          <AnonymousComplaint 
            onBack={() => setCurrentPath('student-dashboard')} 
          />
        )}

        {currentPath === 'admin-dashboard' && adminUser && (
          <AdminDashboard 
            onLogout={handleLogout}
          />
        )}

        {currentPath === 'admin-dashboard' && !adminUser && (
          <div className="min-h-[calc(100vh-80px)] flex items-center justify-center pt-20">
            <div className="text-center space-y-4 max-w-sm glass-card p-8">
              <h3 className="text-xl font-bold">Access Denied</h3>
              <p className="text-sm text-slate-500">You must be logged in as an administrator to access this workspace.</p>
              <button
                onClick={() => setCurrentPath('landing')}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold"
              >
                Go to Homepage
              </button>
            </div>
          </div>
        )}

        {currentPath === 'login' && (
          <LandingPage 
            onNavigate={(path) => setCurrentPath(path as Path)} 
            onLoginSuccess={(user) => setAdminUser(user)}
          />
        )}
      </div>
    </div>
  );
};

export default App;
