import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail, MessageSquare, Send, Star } from 'lucide-react';

export function ContactPage() {
  // Contact Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Feedback Form State
  const [fbCategory, setFbCategory] = useState('Safety Map & Data');
  const [rating, setRating] = useState(5);
  const [suggestion, setSuggestion] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbStatus, setFbStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactStatus(null);
    setContactSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setContactStatus({
          type: 'error',
          text: json.error || 'Please check all fields and try again.',
        });
        return;
      }
      setContactStatus({
        type: 'success',
        text: json.message || 'Your message has been submitted successfully.',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setContactStatus({
        type: 'error',
        text: 'Network error while sending your message. Please try again.',
      });
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFbStatus(null);
    setFbSubmitting(true);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: fbCategory, rating, suggestion }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFbStatus({
          type: 'error',
          text: json.error || 'Please share a suggestion of at least 8 characters.',
        });
        return;
      }
      setFbStatus({
        type: 'success',
        text: json.message || 'Thank you for helping improve SafeSteps.',
      });
      setSuggestion('');
      setRating(5);
    } catch {
      setFbStatus({
        type: 'error',
        text: 'Network error while submitting feedback. Please try again.',
      });
    } finally {
      setFbSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold text-[#1D4ED8]">Contact & Platform Feedback</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1B3D] tracking-tight">
          Get in Touch With the SafeSteps Team
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Have a question about civic data sources, institutional partnerships, accessibility, or
          platform improvements? Reach out below. For immediate personal emergencies, always dial{' '}
          <a href="tel:112" className="font-mono font-bold text-[#DC2626] underline">
            112
          </a>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Form */}
        <form
          onSubmit={handleContactSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#0B1B3D]">Send a Message</h2>
          </div>

          {contactStatus && (
            <div
              className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                contactStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              {contactStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
              )}
              <span>{contactStatus.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cnt-name" className="block text-xs font-semibold text-[#0B1B3D]">
                Name *
              </label>
              <input
                id="cnt-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={120}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cnt-email" className="block text-xs font-semibold text-[#0B1B3D]">
                Email *
              </label>
              <input
                id="cnt-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cnt-subject" className="block text-xs font-semibold text-[#0B1B3D]">
              Subject *
            </label>
            <input
              id="cnt-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              minLength={3}
              maxLength={180}
              placeholder="Topic of your inquiry"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cnt-message" className="block text-xs font-semibold text-[#0B1B3D]">
              Message *
            </label>
            <textarea
              id="cnt-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Write your message here..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={contactSubmitting}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{contactSubmitting ? 'Sending...' : 'Submit Message'}</span>
          </button>
        </form>

        {/* Platform Feedback Form */}
        <form
          onSubmit={handleFeedbackSubmit}
          className="lg:col-span-5 bg-[#F5F3FF] rounded-2xl border border-[#DDD6FE] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#0B1B3D]">
              Share Platform Feedback
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Tell us what safety guides, map layers, or accessibility improvements would make
            SafeSteps more helpful in your city.
          </p>

          {fbStatus && (
            <div
              className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${
                fbStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              {fbStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
              )}
              <span>{fbStatus.text}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="fb-cat" className="block text-xs font-semibold text-[#0B1B3D]">
              Feedback Area
            </label>
            <select
              id="fb-cat"
              value={fbCategory}
              onChange={(e) => setFbCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none"
            >
              <option>Safety Map & Data</option>
              <option>Safety Guides & Checklists</option>
              <option>Emergency Help Center</option>
              <option>Community Reporting</option>
              <option>Accessibility & Usability</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#0B1B3D]">
              How helpful is SafeSteps so far? ({rating}/5)
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="p-1.5 rounded-lg hover:bg-white/70 transition-colors cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? 'fill-[#1D4ED8] text-[#1D4ED8]'
                        : 'text-slate-400 fill-transparent'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fb-suggestion" className="block text-xs font-semibold text-[#0B1B3D]">
              Your Suggestion *
            </label>
            <textarea
              id="fb-suggestion"
              rows={4}
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              required
              minLength={8}
              maxLength={1500}
              placeholder="Share a feature idea, missing civic resource, or usability suggestion..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={fbSubmitting}
            className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#0B1B3D] hover:bg-[#132A5A] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
          >
            {fbSubmitting ? 'Submitting Feedback...' : 'Send Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
}
