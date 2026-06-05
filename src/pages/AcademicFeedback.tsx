import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Rating } from '../components/Rating';
import { dbService, SEMESTER_RECORDS } from '../services/database';
import { useToast } from '../contexts/ToastContext';
import { ArrowLeft, Send, Sparkles, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AcademicFeedbackProps {
  semester: '2A' | '4A' | '6A';
  onBack: () => void;
}

export const AcademicFeedback: React.FC<AcademicFeedbackProps> = ({ semester, onBack }) => {
  const { showToast } = useToast();
  const currentRecords = SEMESTER_RECORDS[semester];

  const [faculty, setFaculty] = useState('');
  const [subject, setSubject] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Reset form when semester changes
  useEffect(() => {
    setFaculty('');
    setSubject('');
    setRating(0);
    setComment('');
    setFormErrors({});
  }, [semester]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!faculty) errors.faculty = 'Please select a faculty member.';
    if (!subject) errors.subject = 'Please select a subject.';
    if (rating === 0) errors.rating = 'Please select a rating of 1 to 5 stars.';
    if (!comment.trim()) errors.comment = 'Please provide constructive feedback.';
    else if (comment.trim().length < 10) errors.comment = 'Feedback comment must be at least 10 characters.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast({
        type: 'error',
        title: 'Validation Failed',
        message: 'Please complete all required fields correctly.'
      });
      return;
    }

    setSubmitting(true);
    try {
      await dbService.submitFeedback(semester, faculty, subject, rating, comment);
      
      // Fire confetti!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      showToast({
        type: 'success',
        title: 'Feedback Submitted',
        message: 'Thank you! Your feedback has been securely stored.'
      });

      // Clear Form
      setFaculty('');
      setSubject('');
      setRating(0);
      setComment('');
      
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Something went wrong.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-28 pb-16 px-6">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-xl mx-auto space-y-8 text-left">
        {/* Back navigation button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        {/* Header Title */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/15 text-xs font-bold text-primary dark:text-sky-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Semester {semester} Evaluation</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Academic Course Feedback
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Select a subject and its instructor below. Your reviews contribute to departmental assessments.
          </p>
        </div>

        {/* Feedback Glass Card Form */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 shadow-xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Faculty Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Select Instructor
              </label>
              <select
                value={faculty}
                onChange={(e) => {
                  setFaculty(e.target.value);
                  setFormErrors((prev) => ({ ...prev, faculty: '' }));
                }}
                className={`w-full glass-input cursor-pointer ${formErrors.faculty ? 'border-rose-500/50' : ''}`}
              >
                <option value="" className="bg-white dark:bg-slate-950">-- Choose Instructor --</option>
                {currentRecords.faculties.map((f) => (
                  <option key={f.id} value={f.name} className="bg-white dark:bg-slate-950">
                    {f.name}
                  </option>
                ))}
              </select>
              {formErrors.faculty && (
                <span className="text-xs text-rose-500 flex items-center gap-1 mt-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {formErrors.faculty}
                </span>
              )}
            </div>

            {/* Subject Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Select Subject / Course
              </label>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setFormErrors((prev) => ({ ...prev, subject: '' }));
                }}
                className={`w-full glass-input cursor-pointer ${formErrors.subject ? 'border-rose-500/50' : ''}`}
              >
                <option value="" className="bg-white dark:bg-slate-950">-- Choose Subject --</option>
                {currentRecords.subjects.map((s) => (
                  <option key={s.id} value={s.name} className="bg-white dark:bg-slate-950">
                    {s.name}
                  </option>
                ))}
              </select>
              {formErrors.subject && (
                <span className="text-xs text-rose-500 flex items-center gap-1 mt-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {formErrors.subject}
                </span>
              )}
            </div>

            {/* Rating stars */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Course Quality Rating
              </label>
              <div className="p-3 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-center py-4">
                <Rating
                  value={rating}
                  onChange={(val) => {
                    setRating(val);
                    setFormErrors((prev) => ({ ...prev, rating: '' }));
                  }}
                />
              </div>
              {formErrors.rating && (
                <span className="text-xs text-rose-500 flex items-center gap-1 mt-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {formErrors.rating}
                </span>
              )}
            </div>

            {/* Textarea */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Constructive Comments
              </label>
              <textarea
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setFormErrors((prev) => ({ ...prev, comment: '' }));
                }}
                rows={4}
                placeholder="What did you like? What should be improved in syllabus coverage, lectures, or grading speed?"
                className={`w-full glass-input resize-none text-sm leading-relaxed ${
                  formErrors.comment ? 'border-rose-500/50' : ''
                }`}
              />
              <div className="flex justify-between mt-1 text-[10px] text-slate-400 font-medium">
                {formErrors.comment ? (
                  <span className="text-rose-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {formErrors.comment}
                  </span>
                ) : (
                  <span>Min 10 characters</span>
                )}
                <span>{comment.length} characters</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};
