import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, FileText, GraduationCap, Calendar, ShieldAlert } from 'lucide-react';

interface StudentDashboardProps {
  onNavigate: (path: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onNavigate }) => {
  const cards = [
    {
      id: 'feedback-2a',
      title: '2A Semester Feedback',
      description: 'Submit course-wise and faculty evaluations for the 2nd Year (Semester A) academic subjects.',
      icon: <BookOpen className="w-8 h-8 text-blue-500" />,
      glowColor: 'group-hover:border-blue-500/30 group-hover:shadow-blue-500/5',
      accentBg: 'bg-blue-500/10'
    },
    {
      id: 'feedback-4a',
      title: '4A Semester Feedback',
      description: 'Submit course-wise and faculty evaluations for the 3rd Year (Semester A) academic subjects.',
      icon: <FileText className="w-8 h-8 text-sky-500" />,
      glowColor: 'group-hover:border-sky-500/30 group-hover:shadow-sky-500/5',
      accentBg: 'bg-sky-500/10'
    },
    {
      id: 'feedback-6a',
      title: '6A Semester Feedback',
      description: 'Submit course-wise and faculty evaluations for the 4th Year (Semester A) academic subjects.',
      icon: <GraduationCap className="w-8 h-8 text-teal-500" />,
      glowColor: 'group-hover:border-teal-500/30 group-hover:shadow-teal-500/5',
      accentBg: 'bg-teal-500/10'
    },
    {
      id: 'feedback-event',
      title: 'Event Feedback Portal',
      description: 'Enter a custom code to provide feedback for hackathons, guest lectures, and campus workshops.',
      icon: <Calendar className="w-8 h-8 text-amber-500" />,
      glowColor: 'group-hover:border-amber-500/30 group-hover:shadow-amber-500/5',
      accentBg: 'bg-amber-500/10'
    },
    {
      id: 'anonymous-complaint',
      title: 'Anonymous Complaint Box',
      description: 'Raise grievances regarding academics, infrastructure, or facilities. Strictly identity-protected.',
      icon: <ShieldAlert className="w-8 h-8 text-rose-500" />,
      glowColor: 'group-hover:border-rose-500/30 group-hover:shadow-rose-500/5',
      accentBg: 'bg-rose-500/10'
    }
  ];

  return (
    <div className="relative min-h-screen pt-28 pb-16 px-6">
      {/* Decorative Orbs */}
      <div className="absolute top-1/3 left-10 w-80 h-80 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-accent/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header Text */}
        <div className="text-left space-y-2">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Student Feedback & Grievances Portal
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl">
            Select one of the channels below to evaluate courses, submit custom event reviews, or report anonymous complaints.
          </p>
        </div>

        {/* Dashboard Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, idx) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.08, type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={{ 
                scale: 1.03,
                y: -6,
                transition: { duration: 0.2, ease: 'easeOut' }
              }}
              onClick={() => onNavigate(card.id)}
              className={`group relative glass-card p-8 text-left cursor-pointer flex flex-col justify-between min-h-[260px] ${card.glowColor} border border-slate-200/50 dark:border-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700`}
            >
              {/* Inner Glow Graphic Layer */}
              <div className="absolute inset-0 rounded-[24px] bg-gradient-to-br from-white/20 to-transparent dark:from-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              <div className="space-y-5">
                {/* Icon Container */}
                <div className={`w-14 h-14 rounded-2xl ${card.accentBg} flex items-center justify-center border border-white/20 shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                  {card.icon}
                </div>
                
                {/* Titles */}
                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary dark:group-hover:text-sky-400 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                    {card.description}
                  </p>
                </div>
              </div>

              {/* Bottom Nav Helper */}
              <div className="flex items-center gap-1 text-xs font-semibold text-primary dark:text-sky-400 pt-6 group-hover:translate-x-1 transition-transform duration-300">
                <span>Access Portal</span>
                <span className="text-[14px]">→</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
