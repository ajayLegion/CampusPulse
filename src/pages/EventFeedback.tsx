import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dbService } from '../services/database';
import type { Event, CustomQuestion } from '../services/database';
import { useToast } from '../contexts/ToastContext';
import { Rating } from '../components/Rating';
import { ArrowLeft, Send, Sparkles, AlertCircle, KeyRound, Calendar, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface EventFeedbackProps {
  onBack: () => void;
  initialCode?: string;
}

export const EventFeedback: React.FC<EventFeedbackProps> = ({ onBack, initialCode }) => {
  const { showToast } = useToast();

  const [code, setCode] = useState(initialCode || '');
  const [fetching, setFetching] = useState(false);
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);
  
  // Answers state: Record<questionId, answerValue>
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Auto-fetch if initialCode provided (QR scanning flow)
  useEffect(() => {
    if (initialCode) {
      const autoFetch = async () => {
        setFetching(true);
        try {
          const event = await dbService.getEventByCode(initialCode);
          if (event) {
            setActiveEvent(event);
            const initialAnswers: Record<string, any> = {};
            event.questions.forEach(q => {
              if (q.type === 'rating') initialAnswers[q.id] = 0;
              else if (q.type === 'yes-no') initialAnswers[q.id] = '';
              else initialAnswers[q.id] = '';
            });
            setAnswers(initialAnswers);
            setFormErrors({});
          }
        } catch (err) {
          console.error('Auto QR fetch failed:', err);
        } finally {
          setFetching(false);
        }
      };
      autoFetch();
    }
  }, [initialCode]);


  const handleFetchEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      showToast({ type: 'warning', title: 'Code Required', message: 'Please enter a valid 6-character event feedback code.' });
      return;
    }

    setFetching(true);
    try {
      const event = await dbService.getEventByCode(code);
      if (event) {
        setActiveEvent(event);
        // Initialize blank answers
        const initialAnswers: Record<string, any> = {};
        event.questions.forEach(q => {
          if (q.type === 'rating') initialAnswers[q.id] = 0;
          else if (q.type === 'yes-no') initialAnswers[q.id] = '';
          else initialAnswers[q.id] = '';
        });
        setAnswers(initialAnswers);
        setFormErrors({});
        showToast({
          type: 'success',
          title: 'Event Found',
          message: `Loaded feedback form for "${event.name}".`
        });
      } else {
        showToast({
          type: 'error',
          title: 'Invalid Code',
          message: 'No active event was found matching this code. Try "TECH26" or "AITALK".'
        });
      }
    } catch (err: any) {
      showToast({ type: 'error', title: 'Error', message: err.message || 'Error fetching event.' });
    } finally {
      setFetching(false);
    }
  };

  const validateAnswers = () => {
    const errors: Record<string, string> = {};
    if (!activeEvent) return false;

    activeEvent.questions.forEach(q => {
      const val = answers[q.id];
      if (q.type === 'rating' && val === 0) {
        errors[q.id] = 'Please provide a rating.';
      } else if (q.type === 'yes-no' && !val) {
        errors[q.id] = 'Please select Yes or No.';
      } else if (q.type === 'multiple-choice' && !val) {
        errors[q.id] = 'Please select one option.';
      } else if (q.type === 'text' && (!val || !val.trim())) {
        errors[q.id] = 'Please write a brief response.';
      }
    });

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAnswers()) {
      showToast({
        type: 'error',
        title: 'Form Incomplete',
        message: 'Please answer all questions before submitting.'
      });
      return;
    }

    setSubmitting(true);
    try {
      await dbService.submitEventFeedback(activeEvent!.code, answers);
      confetti({
        particleCount: 120,
        spread: 60,
        origin: { y: 0.6 }
      });
      setSubmitted(true);
      showToast({
        type: 'success',
        title: 'Feedback Submitted',
        message: 'Thank you for your valuable response!'
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Error submitting response.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnToCodeEntry = () => {
    setActiveEvent(null);
    setCode('');
    setAnswers({});
    setSubmitted(false);
    setFormErrors({});
  };

  return (
    <div className="relative min-h-screen pt-28 pb-16 px-6">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -z-10 animate-float" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-xl mx-auto space-y-8 text-left">
        {/* Back navigation */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <AnimatePresence mode="wait">
          {/* VIEW 1: Code entry form */}
          {!activeEvent && (
            <motion.div
              key="code-entry"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-500 dark:text-amber-400">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Access Event Forms</span>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Event Feedback Portal
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Enter the unique 6-character evaluation code provided by your event coordinator or instructor.
                </p>
              </div>

              <div className="glass-card p-8 shadow-xl">
                <form onSubmit={handleFetchEvent} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
                      Unique Feedback Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="e.g. TECH26 or AITALK"
                      className="w-full glass-input text-center text-xl font-bold tracking-widest uppercase placeholder:text-sm placeholder:tracking-normal placeholder:font-normal py-4"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={fetching}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-primary text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/25 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                  >
                    <span>{fetching ? 'Validating...' : 'Access Form'}</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* VIEW 2: Feedback Form answers */}
          {activeEvent && !submitted && (
            <motion.div
              key="event-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary dark:text-sky-400">
                  <Calendar className="w-3.5 h-3.5 animate-pulse-slow" />
                  <span>Event Evaluation Form</span>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                  {activeEvent.name}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-normal">
                  {activeEvent.description}
                </p>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pt-1">
                  Event Date: {activeEvent.date} • Code: {activeEvent.code}
                </div>
              </div>

              <div className="glass-card p-8 shadow-xl">
                <form onSubmit={handleSubmit} className="space-y-8">
                  {activeEvent.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-3">
                      <label className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                        {idx + 1}. {q.questionText}
                      </label>

                      {/* 1. Rating Question */}
                      {q.type === 'rating' && (
                        <div className="p-3 bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-center py-4">
                          <Rating
                            value={answers[q.id] || 0}
                            onChange={(val) => {
                              setAnswers(prev => ({ ...prev, [q.id]: val }));
                              setFormErrors(prev => ({ ...prev, [q.id]: '' }));
                            }}
                          />
                        </div>
                      )}

                      {/* 2. Yes/No Question */}
                      {q.type === 'yes-no' && (
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setAnswers(prev => ({ ...prev, [q.id]: 'yes' }));
                              setFormErrors(prev => ({ ...prev, [q.id]: '' }));
                            }}
                            className={`py-3.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                              answers[q.id] === 'yes'
                                ? 'bg-primary/10 border-primary text-primary dark:bg-primary/20 dark:text-sky-400'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAnswers(prev => ({ ...prev, [q.id]: 'no' }));
                              setFormErrors(prev => ({ ...prev, [q.id]: '' }));
                            }}
                            className={`py-3.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                              answers[q.id] === 'no'
                                ? 'bg-rose-500/10 border-rose-500 text-rose-500 dark:bg-rose-500/20 dark:text-rose-400'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                            }`}
                          >
                            No
                          </button>
                        </div>
                      )}

                      {/* 3. Multiple Choice Question */}
                      {q.type === 'multiple-choice' && q.options && (
                        <div className="flex flex-col gap-2">
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setAnswers(prev => ({ ...prev, [q.id]: opt }));
                                setFormErrors(prev => ({ ...prev, [q.id]: '' }));
                              }}
                              className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                answers[q.id] === opt
                                  ? 'bg-primary/10 border-primary text-primary dark:bg-primary/20 dark:text-sky-400'
                                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* 4. Text Question */}
                      {q.type === 'text' && (
                        <textarea
                          rows={3}
                          value={answers[q.id] || ''}
                          onChange={(e) => {
                            setAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
                            setFormErrors(prev => ({ ...prev, [q.id]: '' }));
                          }}
                          placeholder="Your answer here..."
                          className={`w-full glass-input text-xs leading-normal resize-none ${
                            formErrors[q.id] ? 'border-rose-500/50' : ''
                          }`}
                        />
                      )}

                      {formErrors[q.id] && (
                        <span className="text-xs text-rose-500 flex items-center gap-1 mt-1 font-medium">
                          <AlertCircle className="w-3 h-3" /> {formErrors[q.id]}
                        </span>
                      )}
                    </div>
                  ))}

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={handleReturnToCodeEntry}
                      className="px-5 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Exit Form
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                    >
                      <span>{submitting ? 'Submitting Responses...' : 'Submit Responses'}</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {/* VIEW 3: Success message */}
          {activeEvent && submitted && (
            <motion.div
              key="event-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-8 shadow-xl text-center space-y-6 py-10"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20 mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Responses Sent!</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed font-normal">
                  Your evaluation of "{activeEvent.name}" has been recorded. Thank you for helping us grow.
                </p>
              </div>

              <div className="pt-2 flex justify-center gap-4">
                <button
                  onClick={onBack}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Student Dashboard
                </button>
                <button
                  onClick={handleReturnToCodeEntry}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-all cursor-pointer"
                >
                  Enter Another Code
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
