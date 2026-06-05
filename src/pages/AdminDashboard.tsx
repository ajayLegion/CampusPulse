import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dbService } from '../services/database';
import type { 
  Complaint, 
  Event, 
  FeedbackSubmission, 
  CustomQuestion, 
  QuestionType,
  EventResponse
} from '../services/database';
import { aiService } from '../services/aiService';
import type { AISummaryReport } from '../services/aiService';
import { useToast } from '../contexts/ToastContext';
import { Rating } from '../components/Rating';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { 
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, AreaChart, Area
} from 'recharts';
import { 
  Shield, 
  BarChart3, 
  ShieldAlert, 
  Calendar, 
  FileText, 
  Settings, 
  Download, 
  Plus, 
  Trash2, 
  QrCode, 
  BrainCircuit, 
  ArrowRight,
  TrendingUp, 
  MessageSquare,
  Sparkles,
  Search,
  Filter,
  CheckCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Database,
  RefreshCw
} from 'lucide-react';

interface AdminDashboardProps {
  onLogout: () => void;
}

type TabType = 'overview' | 'complaints' | 'events' | 'feedback' | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Database State
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [feedback, setFeedback] = useState<FeedbackSubmission[]>([]);
  const [eventResponses, setEventResponses] = useState<EventResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [complaintSearch, setComplaintSearch] = useState('');
  const [complaintFilterCategory, setComplaintFilterCategory] = useState('');
  const [complaintFilterStatus, setComplaintFilterStatus] = useState('');

  // AI Summary State
  const [selectedAiSubject, setSelectedAiSubject] = useState('Machine Learning & AI');
  const [aiReport, setAiReport] = useState<AISummaryReport | null>(null);
  
  // Custom Event Creator Form State
  const [newEventName, setNewEventName] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [eventQuestions, setEventQuestions] = useState<CustomQuestion[]>([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<QuestionType>('rating');
  const [newQuestionOptions, setNewQuestionOptions] = useState('');

  // Modals
  const [selectedEventForQr, setSelectedEventForQr] = useState<Event | null>(null);
  const [selectedEventForReport, setSelectedEventForReport] = useState<Event | null>(null);
  const [eventReportContent, setEventReportContent] = useState<string>('');

  // Load Database Data
  const loadData = async () => {
    try {
      const c = await dbService.getComplaints();
      const e = await dbService.getEvents();
      const f = await dbService.getAllFeedback();
      const r = await dbService.getAllEventResponses();

      // Sort by date desc
      setComplaints(c.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      setEvents(e);
      setFeedback(f);
      setEventResponses(r);
    } catch (err: any) {
      showToast({ type: 'error', title: 'Database Fetch Failed', message: err.message || 'Could not fetch records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update AI summary report when subject or feedback changes
  useEffect(() => {
    if (feedback.length > 0) {
      const report = aiService.generateFeedbackSummary(feedback, selectedAiSubject);
      setAiReport(report);
    }
  }, [feedback, selectedAiSubject]);

  // Statistics Widgets
  const totalFeedbackCount = feedback.length + eventResponses.length;
  const totalComplaintsCount = complaints.length;
  const activeEventsCount = events.length;
  
  const averageRating = (() => {
    let ratingSum = 0;
    let count = 0;
    feedback.forEach(f => {
      ratingSum += f.rating;
      count++;
    });
    // Add event response ratings
    eventResponses.forEach(r => {
      Object.entries(r.answers).forEach(([qId, ans]) => {
        if (typeof ans === 'number') {
          ratingSum += ans;
          count++;
        }
      });
    });
    return count > 0 ? ratingSum / count : 0;
  })();

  // ----------------------------------------------------
  // GRAPHS PREPARATION (Recharts)
  // ----------------------------------------------------
  // 1. Complaint categories distribution (Pie)
  const complaintChartData = (() => {
    const counts: Record<string, number> = {};
    complaints.forEach(c => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  })();

  const COMPLAINT_COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#6366F1', '#8B5CF6'];

  // 2. Feedback trends over time (Line/Area)
  const trendChartData = (() => {
    // Group feedback by day
    const dayMap: Record<string, { ratingSum: number; count: number }> = {};
    
    // Sort items chronologically first
    const sortedFb = [...feedback].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    sortedFb.forEach(f => {
      const date = new Date(f.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!dayMap[date]) {
        dayMap[date] = { ratingSum: 0, count: 0 };
      }
      dayMap[date].ratingSum += f.rating;
      dayMap[date].count += 1;
    });

    return Object.entries(dayMap).map(([date, data]) => ({
      date,
      Rating: Number((data.ratingSum / data.count).toFixed(2)),
      Submissions: data.count
    }));
  })();

  // 3. Subject rating averages comparison (Bar)
  const subjectChartData = (() => {
    const subjects = ['Data Structures & Algorithms (DSA)', 'Database Management Systems (DBMS)', 'Operating Systems (OS)', 'Machine Learning & AI', 'Computer Networks (CN)'];
    return subjects.map(sub => {
      const fbList = feedback.filter(f => f.subject.toLowerCase() === sub.toLowerCase());
      const avg = fbList.length > 0 ? fbList.reduce((acc, curr) => acc + curr.rating, 0) / fbList.length : 0;
      return {
        Subject: sub.split(' (')[0], // Abbreviated
        Rating: Number(avg.toFixed(1))
      };
    });
  })();

  // ----------------------------------------------------
  // EVENT CREATION HANDLERS
  // ----------------------------------------------------
  const handleAddQuestion = () => {
    if (!newQuestionText.trim()) {
      showToast({ type: 'warning', title: 'Question Empty', message: 'Type the question text before adding.' });
      return;
    }

    const options = newQuestionType === 'multiple-choice'
      ? newQuestionOptions.split(',').map(s => s.trim()).filter(Boolean)
      : undefined;

    if (newQuestionType === 'multiple-choice' && (!options || options.length < 2)) {
      showToast({ type: 'warning', title: 'Options Required', message: 'Please write at least 2 comma-separated options.' });
      return;
    }

    const newQ: CustomQuestion = {
      id: 'q-' + Math.random().toString(36).substring(2, 9),
      type: newQuestionType,
      questionText: newQuestionText.trim(),
      options
    };

    setEventQuestions([...eventQuestions, newQ]);
    setNewQuestionText('');
    setNewQuestionOptions('');
    showToast({ type: 'info', title: 'Question Added', message: 'Question appended to form template.' });
  };

  const handleRemoveQuestion = (id: string) => {
    setEventQuestions(eventQuestions.filter(q => q.id !== id));
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim() || !newEventDesc.trim() || !newEventDate) {
      showToast({ type: 'warning', title: 'Fields Incomplete', message: 'Fill in event metadata fields.' });
      return;
    }

    if (eventQuestions.length === 0) {
      showToast({ type: 'warning', title: 'No Questions', message: 'Create at least one feedback question.' });
      return;
    }

    try {
      const code = await dbService.createEvent(newEventName.trim(), newEventDesc.trim(), newEventDate, eventQuestions);
      showToast({
        type: 'success',
        title: 'Event Form Generated',
        message: `Event code is "${code}". Share with students.`
      });
      // Clear forms & reload
      setNewEventName('');
      setNewEventDesc('');
      setNewEventDate('');
      setEventQuestions([]);
      loadData();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Generation Failed', message: err.message || 'Could not save event.' });
    }
  };

  // ----------------------------------------------------
  // REVIEWS STATUS HANDLER
  // ----------------------------------------------------
  const handleUpdateStatus = async (id: string, newStatus: 'Pending' | 'Reviewed' | 'Resolved') => {
    try {
      await dbService.updateComplaintStatus(id, newStatus);
      showToast({ type: 'success', title: 'Grievance Updated', message: `Status updated to ${newStatus}.` });
      loadData();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Update Failed', message: err.message });
    }
  };

  // ----------------------------------------------------
  // EVENT AI ANALYZER TRIGGER
  // ----------------------------------------------------
  const handleViewEventReport = (evt: Event) => {
    const responses = eventResponses.filter(r => r.eventCode === evt.code);
    const textReport = aiService.generateEventSummary(responses, evt.name, evt.questions);
    setEventReportContent(textReport);
    setSelectedEventForReport(evt);
  };

  // ----------------------------------------------------
  // DATA EXPORTS (Excel & PDF)
  // ----------------------------------------------------
  const exportToExcel = (type: 'feedback' | 'complaints') => {
    const dataToExport = type === 'feedback' 
      ? feedback.map(f => ({ Semester: f.semester, Subject: f.subject, Instructor: f.faculty, Rating: f.rating, Comment: f.comment, Date: new Date(f.timestamp).toLocaleDateString() }))
      : complaints.map(c => ({ Category: c.category, Description: c.description, Status: c.status, Date: new Date(c.timestamp).toLocaleDateString() }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type === 'feedback' ? "Course Feedback" : "Grievances");
    XLSX.writeFile(wb, `CampusPulse_${type}_Export.xlsx`);
    
    showToast({ type: 'success', title: 'Excel File Exported', message: `Saved CampusPulse_${type}_Export.xlsx successfully.` });
  };

  const exportToPDF = (type: 'feedback' | 'complaints') => {
    const doc = new jsPDF();
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235); // Primary Royal Blue
    doc.text(`CampusPulse Academic Report - ${type.toUpperCase()}`, 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(`Report Compiled: ${new Date().toLocaleString()}`, 14, 28);
    doc.line(14, 32, 196, 32);

    let y = 42;
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);

    if (type === 'feedback') {
      feedback.forEach((f, index) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        doc.setFont("Helvetica", "bold");
        doc.text(`${index + 1}. [Sem ${f.semester}] ${f.subject} - Rating: ${f.rating}/5.0`, 14, y);
        doc.setFont("Helvetica", "italic");
        doc.text(`Instructor: ${f.faculty}`, 14, y + 5);
        doc.setFont("Helvetica", "normal");
        
        // Wrap text for comments
        const splitComment = doc.splitTextToSize(`Comment: "${f.comment}"`, 175);
        doc.text(splitComment, 14, y + 10);
        y += 15 + (splitComment.length * 4);
        doc.line(14, y - 2, 196, y - 2);
        y += 6;
      });
    } else {
      complaints.forEach((c, index) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        doc.setFont("Helvetica", "bold");
        doc.text(`${index + 1}. Category: ${c.category} | Status: ${c.status}`, 14, y);
        doc.setFont("Helvetica", "normal");
        
        const splitDesc = doc.splitTextToSize(`Description: ${c.description}`, 175);
        doc.text(splitDesc, 14, y + 5);
        y += 10 + (splitDesc.length * 4);
        doc.line(14, y - 2, 196, y - 2);
        y += 6;
      });
    }

    doc.save(`CampusPulse_${type}_Report.pdf`);
    showToast({ type: 'success', title: 'PDF Report Downloaded', message: `Saved CampusPulse_${type}_Report.pdf.` });
  };

  // Filter complaints list
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.description.toLowerCase().includes(complaintSearch.toLowerCase()) || c.category.toLowerCase().includes(complaintSearch.toLowerCase());
    const matchesCategory = complaintFilterCategory ? c.category === complaintFilterCategory : true;
    const matchesStatus = complaintFilterStatus ? c.status === complaintFilterStatus : true;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 text-center">
          <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto" />
          <p className="text-sm text-slate-500 font-semibold">Loading CampusPulse Databases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 flex flex-col md:flex-row bg-slate-50/50 dark:bg-slate-950/20">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 border-r border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl shrink-0 p-6 flex flex-col justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-2 px-2 py-1">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-extrabold text-sm uppercase tracking-wider text-slate-400">Admin Control</span>
          </div>

          <nav className="flex flex-col gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4.5 h-4.5" /> },
              { id: 'complaints', label: 'Grievances', icon: <ShieldAlert className="w-4.5 h-4.5" /> },
              { id: 'events', label: 'Events Module', icon: <Calendar className="w-4.5 h-4.5" /> },
              { id: 'feedback', label: 'Feedback & AI', icon: <BrainCircuit className="w-4.5 h-4.5" /> },
              { id: 'settings', label: 'System Settings', icon: <Settings className="w-4.5 h-4.5" /> }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={onLogout}
          className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-rose-500/10 hover:text-rose-500 text-xs font-bold transition-all mt-8 cursor-pointer"
        >
          Sign Out Workspace
        </button>
      </aside>

      {/* DASHBOARD CONTENT BODY */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        
        {/* STATS WIDGETS ROW */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Feedback', value: totalFeedbackCount, icon: <MessageSquare className="text-blue-500" />, desc: 'Semester + Event answers' },
            { label: 'Total Complaints', value: totalComplaintsCount, icon: <ShieldAlert className="text-rose-500" />, desc: 'Fully anonymous' },
            { label: 'Active Events', value: activeEventsCount, icon: <Calendar className="text-amber-500" />, desc: 'Active feedback codes' },
            { label: 'Average Rating', value: averageRating > 0 ? `${averageRating.toFixed(2)}/5.0` : 'N/A', icon: <TrendingUp className="text-teal-500" />, desc: 'Across entire campus' }
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-5 glass-card border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</span>
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center border border-slate-200/20 dark:border-slate-800/20">
                  {stat.icon}
                </div>
              </div>
              <div className="mt-4 text-left">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
                  {stat.value}
                </span>
                <span className="block text-[10px] text-slate-400 mt-1 font-medium">{stat.desc}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* TAB CONTROLS RENDERING */}
        <AnimatePresence mode="wait">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left"
            >
              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Chart 1: Course ratings comparison (Bar) */}
                <div className="lg:col-span-7 p-6 glass-card border border-slate-200/50 dark:border-slate-800/50">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Course Quality Averages</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                        <XAxis dataKey="Subject" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} domain={[0, 5]} />
                        <Tooltip />
                        <Bar dataKey="Rating" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={25}>
                          {subjectChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.Rating >= 4 ? '#10B981' : entry.Rating >= 3 ? '#3B82F6' : '#EF4444'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Complaints distribution (Pie) */}
                <div className="lg:col-span-5 p-6 glass-card border border-slate-200/50 dark:border-slate-800/50 flex flex-col">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Grievance Distribution</h3>
                  <div className="h-48 flex-1">
                    {complaintChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={complaintChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={75}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {complaintChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COMPLAINT_COLORS[index % COMPLAINT_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs font-semibold">No complaints filed yet.</div>
                    )}
                  </div>
                  {/* Legend */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold pt-4 border-t border-slate-100 dark:border-slate-850">
                    {complaintChartData.map((entry, idx) => (
                      <div key={entry.name} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <span className="w-2.5 h-2.5 rounded-sm block shrink-0" style={{ backgroundColor: COMPLAINT_COLORS[idx % COMPLAINT_COLORS.length] }} />
                        <span className="truncate">{entry.name}: {entry.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent lists */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Recent grievances list */}
                <div className="lg:col-span-6 p-6 glass-card space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-850">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-500" />
                      <span>Recent Grievances</span>
                    </h3>
                    <button onClick={() => setActiveTab('complaints')} className="text-xs font-bold text-primary dark:text-sky-400 flex items-center gap-1 cursor-pointer">
                      <span>View All</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {complaints.length > 0 ? (
                      complaints.slice(0, 4).map(c => (
                        <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 rounded-xl space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{c.category}</span>
                            <span className={`px-2 py-0.5 rounded-full ${
                              c.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10' :
                              c.status === 'Reviewed' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/10' :
                              'bg-amber-500/10 text-amber-500 border border-amber-500/10'
                            }`}>{c.status}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">{c.description}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-slate-400 text-xs font-semibold">No complaints registered yet.</div>
                    )}
                  </div>
                </div>

                {/* Recent academic evaluations list */}
                <div className="lg:col-span-6 p-6 glass-card space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-850">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-blue-500" />
                      <span>Recent Course Evaluations</span>
                    </h3>
                    <button onClick={() => setActiveTab('feedback')} className="text-xs font-bold text-primary dark:text-sky-400 flex items-center gap-1 cursor-pointer">
                      <span>Analytics</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {feedback.length > 0 ? (
                      feedback.slice(0, 4).map(f => (
                        <div key={f.id} className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 rounded-xl space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] font-bold">
                            <span className="text-slate-600 dark:text-slate-300 truncate max-w-[140px]">{f.subject.split(' (')[0]}</span>
                            <div className="flex gap-0.5 text-amber-400">
                              {Array.from({ length: f.rating }).map((_, i) => (
                                <span key={i}>★</span>
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed font-normal">"{f.comment}"</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-slate-400 text-xs font-semibold">No submissions collected yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: COMPLAINTS */}
          {activeTab === 'complaints' && (
            <motion.div
              key="complaints-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/60 dark:border-slate-800/60">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Grievance Registers</h2>
                  <p className="text-xs text-slate-500">View and update statuses of anonymous student complaints.</p>
                </div>
                {/* Export action */}
                <div className="flex gap-2">
                  <button
                    onClick={() => exportToExcel('complaints')}
                    className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>XLSX</span>
                  </button>
                  <button
                    onClick={() => exportToPDF('complaints')}
                    className="px-3 py-2 rounded-xl bg-primary text-white hover:opacity-90 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Compile PDF</span>
                  </button>
                </div>
              </div>

              {/* Filters Panel */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/40 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <div className="relative">
                  <input
                    type="text"
                    value={complaintSearch}
                    onChange={(e) => setComplaintSearch(e.target.value)}
                    placeholder="Search complaints..."
                    className="w-full glass-input text-xs pl-8 py-2"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
                <div>
                  <select
                    value={complaintFilterCategory}
                    onChange={(e) => setComplaintFilterCategory(e.target.value)}
                    className="w-full glass-input text-xs py-2 cursor-pointer"
                  >
                    <option value="">All Categories</option>
                    <option value="Academic">Academic</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Faculty Concern">Faculty Concern</option>
                    <option value="Lab Equipment">Lab Equipment</option>
                    <option value="Suggestion">Suggestion</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <select
                    value={complaintFilterStatus}
                    onChange={(e) => setComplaintFilterStatus(e.target.value)}
                    className="w-full glass-input text-xs py-2 cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>

              {/* Complaints List */}
              <div className="space-y-4">
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map(c => (
                    <div key={c.id} className="p-6 glass-card space-y-4 border border-slate-200/50 dark:border-slate-800/50">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200/40 dark:border-slate-800/40">
                            {c.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">{new Date(c.timestamp).toLocaleString()}</span>
                        </div>
                        {/* Status updating action dropdown */}
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status:</span>
                          <select
                            value={c.status}
                            onChange={(e) => handleUpdateStatus(c.id, e.target.value as any)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border outline-none ${
                              c.status === 'Resolved' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' :
                              c.status === 'Reviewed' ? 'bg-blue-500/10 border-blue-500/30 text-blue-500' :
                              'bg-amber-500/10 border-amber-500/30 text-amber-500'
                            }`}
                          >
                            <option value="Pending" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100">Pending</option>
                            <option value="Reviewed" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100">Reviewed</option>
                            <option value="Resolved" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100">Resolved</option>
                          </select>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal whitespace-pre-line bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-200/20 dark:border-slate-800/20">
                        {c.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 glass-card text-slate-400 text-xs font-semibold">No complaints match current filters.</div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 3: EVENTS MODULE */}
          {activeTab === 'events' && (
            <motion.div
              key="events-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 text-left"
            >
              {/* Event Creation Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* 1. Dynamic Form Builder */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Create Evaluation Form</h2>
                    <p className="text-xs text-slate-500">Design dynamic questions for lectures, workshops, or activities.</p>
                  </div>

                  <div className="glass-card p-6 border border-slate-200/50 dark:border-slate-800/50 space-y-5">
                    <form onSubmit={handleCreateEvent} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Event Name</label>
                          <input
                            type="text"
                            required
                            value={newEventName}
                            onChange={(e) => setNewEventName(e.target.value)}
                            placeholder="e.g. Android Development Workshop"
                            className="w-full glass-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Event Date</label>
                          <input
                            type="date"
                            required
                            value={newEventDate}
                            onChange={(e) => setNewEventDate(e.target.value)}
                            className="w-full glass-input text-xs"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description</label>
                        <input
                          type="text"
                          required
                          value={newEventDesc}
                          onChange={(e) => setNewEventDesc(e.target.value)}
                          placeholder="e.g. Session evaluation for Android Jetpack Compose overview."
                          className="w-full glass-input text-xs"
                        />
                      </div>

                      {/* Question builder */}
                      <div className="p-4 rounded-2xl bg-slate-100/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/50 space-y-4">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Form Designer Tools</span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-8">
                            <input
                              type="text"
                              value={newQuestionText}
                              onChange={(e) => setNewQuestionText(e.target.value)}
                              placeholder="Write a custom question..."
                              className="w-full glass-input text-xs py-2"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <select
                              value={newQuestionType}
                              onChange={(e) => setNewQuestionType(e.target.value as QuestionType)}
                              className="w-full glass-input text-xs py-2 cursor-pointer font-semibold"
                            >
                              <option value="text">Text response</option>
                              <option value="rating">1-5 Rating Stars</option>
                              <option value="multiple-choice">Multiple Choice</option>
                              <option value="yes-no">Yes / No pill</option>
                            </select>
                          </div>
                        </div>

                        {newQuestionType === 'multiple-choice' && (
                          <div>
                            <input
                              type="text"
                              value={newQuestionOptions}
                              onChange={(e) => setNewQuestionOptions(e.target.value)}
                              placeholder="Write choices (comma separated): e.g. Basic, Intermediate, Expert"
                              className="w-full glass-input text-[11px]"
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleAddQuestion}
                          className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Question to Form</span>
                        </button>
                      </div>

                      {/* Active questions templates */}
                      <div className="space-y-2 pt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Question Template List ({eventQuestions.length})</span>
                        {eventQuestions.length > 0 ? (
                          eventQuestions.map((q, idx) => (
                            <div key={q.id} className="flex justify-between items-center p-3 bg-white/60 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 rounded-xl">
                              <div className="text-xs truncate">
                                <span className="font-bold text-primary dark:text-sky-400 mr-1">Q{idx+1} ({q.type}):</span>
                                <span className="text-slate-700 dark:text-slate-200">{q.questionText}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveQuestion(q.id)}
                                className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs font-semibold">No questions added yet. Custom forms must have questions.</div>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={eventQuestions.length === 0}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-primary/10 hover:shadow-primary/20 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Publish Event Form & Generate Code</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* 2. Active Events List */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Active Event Forms</h2>
                    <p className="text-xs text-slate-500">Track responses and download evaluation QR codes.</p>
                  </div>

                  <div className="space-y-4 max-h-[560px] overflow-y-auto pr-1">
                    {events.length > 0 ? (
                      events.map(evt => {
                        const responsesCount = eventResponses.filter(r => r.eventCode === evt.code).length;
                        return (
                          <div key={evt.id} className="p-5 glass-card space-y-3 border border-slate-200/50 dark:border-slate-800/50 text-left">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{evt.name}</h4>
                                <span className="text-[10px] text-slate-400 font-semibold">{evt.date}</span>
                              </div>
                              <span className="px-2.5 py-1 rounded-xl bg-primary/10 border border-primary/20 text-xs font-extrabold text-primary dark:text-sky-400">
                                {evt.code}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal line-clamp-2">{evt.description}</p>
                            
                            <div className="pt-2 flex justify-between items-center text-xs">
                              <span className="text-[11px] font-bold text-slate-400">{responsesCount} answers collected</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setSelectedEventForQr(evt)}
                                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-slate-800/30 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Generate QR Code"
                                >
                                  <QrCode className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                                </button>
                                <button
                                  onClick={() => handleViewEventReport(evt)}
                                  className="w-8 h-8 rounded-lg bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-400 flex items-center justify-center hover:opacity-90 cursor-pointer"
                                  title="Analyze Responses with AI"
                                >
                                  <BrainCircuit className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-12 glass-card text-slate-400 text-xs font-semibold">No active event portals published.</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: FEEDBACK & AI */}
          {activeTab === 'feedback' && (
            <motion.div
              key="feedback-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/60 dark:border-slate-800/60">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Academic Analytics & AI Insights</h2>
                  <p className="text-xs text-slate-500">Heuristic analytics reports generating automated courses highlights, areas of concern, and action summaries.</p>
                </div>
                {/* Export actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => exportToExcel('feedback')}
                    className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>XLSX</span>
                  </button>
                  <button
                    onClick={() => exportToPDF('feedback')}
                    className="px-3 py-2 rounded-xl bg-primary text-white hover:opacity-90 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Compile PDF</span>
                  </button>
                </div>
              </div>

              {/* Subject selector widget */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/40 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0">SELECT COURSE SUBJECT:</span>
                <select
                  value={selectedAiSubject}
                  onChange={(e) => setSelectedAiSubject(e.target.value)}
                  className="w-full glass-input text-xs py-2 cursor-pointer font-bold"
                >
                  <option value="Data Structures & Algorithms (DSA)">Data Structures & Algorithms (2A)</option>
                  <option value="Discrete Mathematical Structures (DMS)">Discrete Mathematical Structures (2A)</option>
                  <option value="Database Management Systems (DBMS)">Database Management Systems (4A)</option>
                  <option value="Operating Systems (OS)">Operating Systems (4A)</option>
                  <option value="Machine Learning & AI">Machine Learning & AI (6A)</option>
                  <option value="Computer Networks (CN)">Computer Networks (6A)</option>
                </select>
              </div>

              {/* AI Report presentation */}
              {aiReport ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Summary & Recommendations */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="p-6 glass-card space-y-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-primary dark:text-sky-400 pb-2 border-b border-slate-100 dark:border-slate-850">
                        <BrainCircuit className="w-5 h-5 animate-pulse-slow" />
                        <span>AI EXECUTIVE SUMMARY REPORT</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal italic bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/20 dark:border-slate-800/20">
                        "{aiReport.summaryText}"
                      </p>
                      
                      <div className="space-y-2 pt-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Action Recommendations</span>
                        <ul className="space-y-2 text-xs font-medium text-slate-500">
                          {aiReport.recommendations.map((rec, i) => (
                            <li key={i} className="flex gap-2 items-start">
                              <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 text-[10px] font-bold">✓</span>
                              <span className="text-slate-600 dark:text-slate-300 leading-relaxed">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Feedback cards lists */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="p-6 glass-card space-y-3">
                        <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider block border-b border-slate-100 dark:border-slate-850 pb-2">Student Highlights (Pros)</span>
                        <ul className="space-y-2 text-xs">
                          {aiReport.strengths.map((s, idx) => (
                            <li key={idx} className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium bg-emerald-500/5 dark:bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/10">
                              "{s}"
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-6 glass-card space-y-3">
                        <span className="text-xs font-bold text-rose-500 uppercase tracking-wider block border-b border-slate-100 dark:border-slate-850 pb-2">Areas of Improvement (Cons)</span>
                        <ul className="space-y-2 text-xs">
                          {aiReport.weaknesses.map((w, idx) => (
                            <li key={idx} className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium bg-rose-500/5 dark:bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/10">
                              "{w}"
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Sentiments breakdown & keywords */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* Sentiment meter */}
                    <div className="p-6 glass-card text-center space-y-4">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Sentiment Distribution</span>
                      <div className="text-4xl font-extrabold text-slate-900 dark:text-white">{aiReport.overallSentiment}</div>
                      <div className="space-y-2 text-xs font-semibold pt-2">
                        <div className="flex justify-between">
                          <span className="text-emerald-500">Positive</span>
                          <span>{aiReport.sentimentDistribution.positive}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${aiReport.sentimentDistribution.positive}%` }} />
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Neutral</span>
                          <span>{aiReport.sentimentDistribution.neutral}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-slate-400" style={{ width: `${aiReport.sentimentDistribution.neutral}%` }} />
                        </div>
                        <div className="flex justify-between">
                          <span className="text-rose-500">Constructive</span>
                          <span>{aiReport.sentimentDistribution.negative}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                          <div className="h-full bg-rose-500" style={{ width: `${aiReport.sentimentDistribution.negative}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Keywords tags */}
                    <div className="p-6 glass-card space-y-3">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Common Keyword Themes</span>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {aiReport.keywords.length > 0 ? (
                          aiReport.keywords.map(kw => (
                            <span key={kw} className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 text-xs font-bold border border-slate-200/40 dark:border-slate-800/40">
                              #{kw}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 font-medium italic">N/A</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 glass-card text-slate-400 text-xs font-semibold">Select a course to evaluate report analytics.</div>
              )}
            </motion.div>
          )}

          {/* TAB 5: SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <motion.div
              key="settings-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-left"
            >
              <div className="pb-2 border-b border-slate-200/60 dark:border-slate-800/60">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">System Settings</h2>
                <p className="text-xs text-slate-500">Configure developer toggles and database configurations.</p>
              </div>

              <div className="max-w-xl space-y-6">
                
                {/* Database Toggle status panel */}
                <div className="p-6 glass-card border border-slate-200/50 dark:border-slate-800/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-primary" />
                        <span>Database Driver Source</span>
                      </span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                        Detects if active Firebase integration is online.
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                      dbService.isFirebaseEnabled()
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                    }`}>
                      {dbService.isFirebaseEnabled() ? 'Production Firebase' : 'LocalStorage Mock'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 leading-normal font-normal">
                    To connect this app to your Firebase project, fill in the <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded">.env</code> file with Firebase Config API keys (`VITE_FIREBASE_API_KEY`, etc.).
                  </p>
                </div>

                {/* Database Reset Action */}
                <div className="p-6 glass-card border border-slate-200/50 dark:border-slate-800/50 space-y-4">
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-rose-500 flex items-center gap-1.5">
                      <RefreshCw className="w-4 h-4" />
                      <span>Re-initialize Local Databases</span>
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                      Reset all submissions, complaints, custom events, and local accounts back to standard demo configurations.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm("Reset all data back to default demo state?")) {
                        dbService.resetToDefaults();
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:opacity-95 shadow-md shadow-rose-600/10 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Reset Database Defaults</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* MODAL: QR CODE GENERATOR DISPLAY */}
      {selectedEventForQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="absolute inset-0" onClick={() => setSelectedEventForQr(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm p-6 glass-card text-center space-y-5 border border-white/20 relative z-10"
          >
            <div className="space-y-1.5 text-left">
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">Event Evaluation Key</h4>
              <p className="text-xs text-slate-500">Scan this QR Code to access the evaluation sheet directly.</p>
            </div>

            {/* QR code image frame */}
            <div className="p-4 bg-white rounded-2xl inline-block shadow-inner mx-auto border border-slate-200/50">
              <QRCodeSVG 
                value={`${window.location.origin}?event=${selectedEventForQr.code}`}
                size={200}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-xl space-y-1 text-xs font-semibold">
              <span className="text-slate-400 text-[10px] block">FEEDBACK CODE</span>
              <span className="text-lg font-extrabold tracking-widest text-primary dark:text-sky-400">{selectedEventForQr.code}</span>
            </div>

            <button
              onClick={() => setSelectedEventForQr(null)}
              className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Close Window
            </button>
          </motion.div>
        </div>
      )}

      {/* MODAL: EVENT EVALUATION REPORT DETAIL */}
      {selectedEventForReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="absolute inset-0" onClick={() => setSelectedEventForReport(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-lg p-6 md:p-8 glass-card border border-white/20 relative z-10 text-left space-y-6 max-h-[85vh] overflow-y-auto"
          >
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Real-time Form Analysis</span>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">{selectedEventForReport.name}</h4>
              <span className="text-[11px] font-bold text-primary dark:text-sky-400">CODE: {selectedEventForReport.code} • Date: {selectedEventForReport.date}</span>
            </div>

            {/* Markdown rendering simulation inside clean code formatting */}
            <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 text-xs leading-relaxed font-normal whitespace-pre-line max-h-96 overflow-y-auto font-sans">
              {eventReportContent}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  const doc = new jsPDF();
                  doc.setFont("Helvetica", "bold");
                  doc.setFontSize(18);
                  doc.text(`Event Feedback Analytics Summary - ${selectedEventForReport.name}`, 14, 20);
                  doc.setFontSize(10);
                  doc.setFont("Helvetica", "normal");
                  doc.text(eventReportContent, 14, 32);
                  doc.save(`CampusPulse_Event_${selectedEventForReport.code}_Report.pdf`);
                }}
                className="flex-1 py-2.5 rounded-xl bg-primary hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-primary/10"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
              <button
                onClick={() => setSelectedEventForReport(null)}
                className="px-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close Report
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};
