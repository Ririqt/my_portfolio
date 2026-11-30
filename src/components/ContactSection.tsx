import { type FormEvent, useRef, useState } from 'react';
import {
  loadPreviewStore,
  savePreviewStore,
  submitPublicInquiry,
  type BackendMode,
  type PortfolioProfileData,
} from '../lib/api';

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

interface ContactSectionProps {
  profile: PortfolioProfileData;
  backendMode: BackendMode;
}

export function ContactSection({ profile, backendMode }: ContactSectionProps) {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'mailto' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
      website: form.website.trim(),
    };

    if (!trimmed.name) {
      setStatus('error');
      setFeedback('Enter your name so I know who is writing.');
      nameRef.current?.focus();
      return;
    }

    if (!trimmed.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) {
      setStatus('error');
      setFeedback('Enter a valid email address so I can reply.');
      emailRef.current?.focus();
      return;
    }

    if (!trimmed.subject) {
      setStatus('error');
      setFeedback('Add a short subject for your message.');
      subjectRef.current?.focus();
      return;
    }

    if (!trimmed.message) {
      setStatus('error');
      setFeedback('Write a short message before sending.');
      messageRef.current?.focus();
      return;
    }

    if (backendMode === 'php') {
      setStatus('submitting');
      setFeedback('');
      try {
        const res = await submitPublicInquiry(trimmed);
        setStatus('sent');
        setFeedback(res.message);
        setForm(INITIAL_FORM);
      } catch (err) {
        setStatus('error');
        setFeedback(
          err instanceof Error
            ? err.message
            : `Unable to submit right now. Email me directly at ${profile.email}.`,
        );
      }
      return;
    }

    if (profile.formspreeEndpoint) {
      setStatus('submitting');
      setFeedback('');
      try {
        const response = await fetch(profile.formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmed.name,
            email: trimmed.email,
            subject: trimmed.subject,
            message: trimmed.message,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to send message');
        }

        setStatus('sent');
        setFeedback('Message sent. Thank you for reaching out.');
        setForm(INITIAL_FORM);
      } catch {
        setStatus('error');
        setFeedback(`Unable to submit right now. Email me directly at ${profile.email}.`);
      }
      return;
    }

    const store = loadPreviewStore();
    const nextId = store.inquiries.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    store.inquiries.unshift({
      id: nextId,
      name: trimmed.name,
      email: trimmed.email,
      subject: trimmed.subject,
      message: trimmed.message,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    savePreviewStore(store);

    const body = `Hi ${profile.nickname},\n\n${trimmed.message}\n\n— ${trimmed.name} (${trimmed.email})`;
    const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
      trimmed.subject,
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;
    setStatus('mailto');
    setFeedback(
      `Email draft prepared for ${profile.email} and saved in the local Admin preview inbox.`,
    );
    setForm(INITIAL_FORM);
  }

  return (
    <section
      id="contact"
      className="bg-cream-50 py-20 sm:py-28 dark:bg-cocoa-900/35"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-cocoa-950 sm:text-4xl dark:text-white">
              Get in Touch
            </h2>
            <p className="mt-3 max-w-[40ch] text-base leading-[1.7] text-cocoa-700 dark:text-cocoa-300">
              Open to software engineering, web development, and QA internship roles in Metro
              Manila, hybrid, or remote.
            </p>

            <div className="mt-8 border-t border-cream-200 pt-6 dark:border-cocoa-800">
              <p className="text-xs font-medium text-cocoa-500 dark:text-cocoa-400">Direct email</p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-1 block break-all font-display text-xl font-semibold text-cocoa-950 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 hover:decoration-cocoa-600 dark:text-white dark:decoration-cocoa-700 dark:hover:text-cocoa-300"
              >
                {profile.email}
              </a>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="rounded-md border border-cream-300 bg-white px-3 py-1.5 text-xs font-medium text-cocoa-900 transition-colors hover:border-cocoa-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:border-cocoa-700 dark:bg-cocoa-900 dark:text-cream-100 dark:hover:border-cocoa-400 dark:focus-visible:ring-offset-cocoa-950"
                >
                  {copied ? 'Copied' : 'Copy Email'}
                </button>
                <span aria-live="polite" className="text-xs text-cocoa-600 dark:text-cocoa-300">
                  {copied ? 'Address copied to clipboard.' : ''}
                </span>
              </div>
            </div>

            <div className="mt-8 border-t border-cream-200 pt-6 text-sm dark:border-cocoa-800">
              <p className="text-xs font-medium text-cocoa-500 dark:text-cocoa-400">Location</p>
              <p className="mt-1 font-medium text-cocoa-950 dark:text-cream-50">
                {profile.location}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-medium">
                {profile.socials.github && (
                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cocoa-800 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700"
                  >
                    GitHub
                  </a>
                )}
                {profile.socials.linkedin && (
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cocoa-800 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700"
                  >
                    LinkedIn
                  </a>
                )}
                <a
                  href="https://www.facebook.com/ririism3/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-cocoa-800 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl border border-cream-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-cocoa-800 dark:bg-cocoa-900/80"
          >
            {/* Hidden honeypot field for spam bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-cocoa-900 dark:text-cream-100"
                >
                  Name
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Santos…"
                  className="mt-1.5 block w-full rounded-md border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-cocoa-950 transition-colors placeholder:text-cocoa-400 focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-cocoa-900 dark:text-cream-100"
                >
                  Email
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@company.com…"
                  className="mt-1.5 block w-full rounded-md border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-cocoa-950 transition-colors placeholder:text-cocoa-400 focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400"
                />
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-subject"
                className="block text-sm font-medium text-cocoa-900 dark:text-cream-100"
              >
                Subject
              </label>
              <input
                ref={subjectRef}
                id="contact-subject"
                name="subject"
                type="text"
                autoComplete="off"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Internship opportunity or project inquiry…"
                className="mt-1.5 block w-full rounded-md border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-cocoa-950 transition-colors placeholder:text-cocoa-400 focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-cocoa-900 dark:text-cream-100"
              >
                Message
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share a few details about the role, team, or project…"
                className="mt-1.5 block w-full resize-y rounded-md border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-cocoa-950 transition-colors placeholder:text-cocoa-400 focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400"
              />
            </div>

            <div aria-live="polite" className="mt-4 min-h-5">
              {feedback && (
                <p
                  role={status === 'error' ? 'alert' : 'status'}
                  className={`rounded-md border px-3.5 py-2.5 text-xs font-medium sm:text-sm ${
                    status === 'error'
                      ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-cream-300 bg-cream-50 text-cocoa-900 dark:border-cocoa-700 dark:bg-cocoa-800/70 dark:text-cream-100'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-cocoa-500 dark:text-cocoa-400">
                Usually responds within 1–2 days.
              </p>
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center justify-center rounded-md bg-cocoa-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300 dark:focus-visible:ring-offset-cocoa-900"
              >
                {status === 'submitting' ? 'Sending…' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
