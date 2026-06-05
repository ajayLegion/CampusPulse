import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dbService } from '../services/database';
import { useToast } from '../contexts/ToastContext';
import { ArrowLeft, Send, EyeOff, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';

interface AnonymousComplaintProps {
  onBack: () => void;
}

type CategoryType = 'Academic' | 'Infrastructure' | 'Faculty Concern' | 'Lab Equipment' | 'Suggestion' | 'Other';

const CATEGORIES: CategoryType[] = [
  'Academic',
  'Infrastructure',
  'Faculty Concern',
  'Lab Equipment',
  'Suggestion',
  'Other'
];

export const AnonymousComplaint: React.FC<AnonymousComplaintProps> = ({ onBack }) => {
  const { showToast } = useToast();
  
  const [category, setCategory] = useState<CategoryType | ''>('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!category) errors.category = 'Please select a grievance category.';
    if (!description.trim()) errors.description = 'Please describe your concern.';
    else if (description.trim().length < 15) errors.description = 'Description should be detailed (at least 15 characters).';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please resolve form problems before submitting.'
      });
      return;
    }

    setSubmitting(true);
    try {
      await dbService.submitComplaint(category as string, description);
      setSubmitted(true);
      showToast({
        type: 'success',
        title: 'Grievance Submitted',
        message: 'Your complaint has been successfully recorded anonymously.'
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Error occurred.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCategory('');
    setDescription('');
    setSubmitted(false);
    setFormErrors({});
  };

  return (
    <div className="relative min-h-screen pt-28 pb-16 px-6">
      {/* Privacy Blob design */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-rose-500/5 dark:bg-rose-500/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      <div className="max-w-xl mx-auto space-y-8 text-left">
        {/* Back control */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        {/* Head description */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-500 dark:text-rose-400">
            <EyeOff className="w-3.5 h-3.5" />
            <span>Strict Privacy Guaranteed</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Anonymous Complaint Register
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Report issues to the administration safely. No session logs, credentials, accounts, or identifiers are logged.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="complaint-form"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-8 shadow-xl"
            >
              {/* Privacy Warning Banner */}
              <div className="mb-6 p-4 rounded-xl bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400 leading-normal">
                <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-950 dark:text-white block">Identity Decoupling Active</span>
                  Your complaint will remain completely anonymous. We explicitly do not record your USN, Name, Email, IP Address, or Timestamp metadata.
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Category selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                    Grievance Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value as CategoryType);
                      setFormErrors((prev) => ({ ...prev, category: '' }));
                    }}
                    className={`w-full glass-input cursor-pointer ${formErrors.category ? 'border-rose-500/50' : ''}`}
                  >
                    <option value="" className="bg-white dark:bg-slate-950">-- Select Category --</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-white dark:bg-slate-950">
                        {cat}
                      </option>
                    ))}
                  </select>
                  {formErrors.category && (
                    <span className="text-xs text-rose-500 flex items-center gap-1 mt-1 font-medium">
                      <AlertCircle className="w-3 h-3" /> {formErrors.category}
                    </span>
                  )}
                </div>

                {/* Complaint Text */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                    Complaint Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setFormErrors((prev) => ({ ...prev, description: '' }));
                    }}
                    rows={5}
                    placeholder="Describe the issue clearly. Provide specific information like room numbers, lab system indices, or dates, but avoid mentioning your name."
                    className={`w-full glass-input resize-none text-sm leading-relaxed ${
                      formErrors.description ? 'border-rose-500/50' : ''
                    }`}
                  />
                  <div className="flex justify-between mt-1 text-[10px] text-slate-400 font-medium">
                    {formErrors.description ? (
                      <span className="text-rose-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {formErrors.description}
                      </span>
                    ) : (
                      <span>Provide as many details as possible (Min 15 chars)</span>
                    )}
                    <span>{description.length} characters</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 hover:shadow-rose-600/30 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
                >
                  <span>{submitting ? 'Encrypting & Sending...' : 'Submit Anonymous Grievance'}</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-8 shadow-xl text-center space-y-6 py-10"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20 mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Submission Secure</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Your complaint has been successfully recorded. The ID was scrambled, and all trace credentials have been omitted.
                </p>
              </div>

              <div className="pt-2 flex justify-center gap-4">
                <button
                  onClick={onBack}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Return to Dashboard
                </button>
                <button
                  onClick={resetForm}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Submit Another</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
