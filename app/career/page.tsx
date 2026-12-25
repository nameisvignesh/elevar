'use client';

import React, { useRef, useState } from 'react';
import { Upload, CheckCircle2, Loader2 } from 'lucide-react';

type FormState = {
  name: string;
  email: string;
  linkedin: string;
  location: string;
  role: string;
  companyFax: string;
};

const ACCEPTED_EXTENSIONS = ['pdf', 'doc', 'docx', 'html', 'htm'];
const MAX_PORTFOLIO_BYTES = 4 * 1024 * 1024;
const APPLICATION_INBOX = 'elevardigitalstudio@gmail.com';

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  if (idx === -1) return '';
  return filename.slice(idx + 1).toLowerCase();
}

const inputClass =
  'mt-1.5 w-full rounded-md border border-[#d1d5db] bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-[#9ca3af] focus:border-[#0066cc] focus:outline-none focus:ring-2 focus:ring-[#0066cc]/15 disabled:opacity-60';

const INITIAL_FORM: FormState = {
  name: '',
  email: '',
  linkedin: '',
  location: '',
  role: '',
  companyFax: '',
};

export default function CareerPage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);
  const [portfolioName, setPortfolioName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setPortfolioFile(null);
      setPortfolioName(null);
      return;
    }

    const ext = getExtension(file.name);
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      setPortfolioFile(null);
      setPortfolioName(null);
      setError('Only PDF, Word (.doc/.docx), or HTML files are accepted for your portfolio.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_PORTFOLIO_BYTES) {
      setPortfolioFile(null);
      setPortfolioName(null);
      setError('Portfolio file must be under 4MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setError(null);
    setPortfolioFile(file);
    setPortfolioName(file.name);
  }

  const detailsComplete = Boolean(
    form.name.trim() && form.email.trim() && form.role.trim() && portfolioFile
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!detailsComplete || !portfolioFile) {
      setError('Please fill in your name, email, and target role, and select your portfolio file.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const payload = new FormData();
      payload.append('name', form.name.trim());
      payload.append('email', form.email.trim());
      payload.append('role', form.role.trim());
      payload.append('linkedin', form.linkedin.trim());
      payload.append('location', form.location.trim());
      payload.append('companyFax', form.companyFax);
      payload.append('portfolio', portfolioFile);

      const response = await fetch('/api/career', {
        method: 'POST',
        body: payload,
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok) {
        setError(result.error || 'We could not send your application. Please try again.');
        return;
      }

      setForm(INITIAL_FORM);
      setPortfolioFile(null);
      setPortfolioName(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMessage('Application sent to elevardigitalstudio@gmail.com with your portfolio attached.');
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="bg-[#fafafb] text-[#0b0d12] py-16 lg:py-24">
      <section className="site-container max-w-3xl">
        <div className="mb-10">
          <p className="text-xs font-medium text-[#667085] mb-3">Join the team</p>
          <h1 className="text-4xl lg:text-5xl font-semibold tracking-[-0.035em] leading-[1.06] text-[#0b0d12] [text-wrap:balance]">
            Build content that converts.
          </h1>
          <p className="mt-4 text-base leading-[1.65] text-[#4b5563]">
            We&apos;re a small, fast team building content systems for founders. If you ship great work, care about storytelling, and love measurable impact — we&apos;d love to see your portfolio.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#ffffff] border border-[#e5e7eb] rounded-lg p-7 sm:p-9 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label htmlFor="name" className="block text-xs font-medium text-[#374151]">
              Full Name *
              <input
                id="name"
                name="name"
                placeholder="John Doe"
                value={form.name}
                onChange={handleChange}
                disabled={isSubmitting}
                maxLength={100}
                required
                className={inputClass}
              />
            </label>
            <label htmlFor="email" className="block text-xs font-medium text-[#374151]">
              From Email (Your Email) *
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                disabled={isSubmitting}
                maxLength={254}
                required
                className={inputClass}
              />
              <span className="mt-1 block text-[11px] font-normal text-[#667085]">
                Used as Reply-To when delivering to {APPLICATION_INBOX}.
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label htmlFor="role" className="block text-xs font-medium text-[#374151]">
              Target Role *
              <input
                id="role"
                name="role"
                placeholder="e.g. Video Editor"
                value={form.role}
                onChange={handleChange}
                disabled={isSubmitting}
                maxLength={100}
                required
                className={inputClass}
              />
            </label>
            <label htmlFor="linkedin" className="block text-xs font-medium text-[#374151]">
              LinkedIn Profile
              <input
                id="linkedin"
                name="linkedin"
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={form.linkedin}
                onChange={handleChange}
                disabled={isSubmitting}
                maxLength={2048}
                className={inputClass}
              />
            </label>
          </div>

          <label htmlFor="location" className="block text-xs font-medium text-[#374151]">
            Location
            <input
              id="location"
              name="location"
              placeholder="City, Country (e.g. Chennai, IST)"
              value={form.location}
              onChange={handleChange}
              disabled={isSubmitting}
              maxLength={120}
              className={inputClass}
            />
          </label>

          <div>
            <span className="block text-xs font-medium text-[#374151]">
              Portfolio File * <span className="text-[#9ca3af] font-normal">(PDF, DOC/DOCX, or HTML)</span>
            </span>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-[#d1d5db] bg-[#fafafb] px-4 py-3">
              <span className="text-sm text-[#374151] truncate">
                {portfolioName ? `Selected: ${portfolioName}` : 'Upload PDF, Word, or HTML (max 4MB)'}
              </span>
              <label className="inline-flex items-center gap-1.5 rounded-md border border-[#d1d5db] bg-white px-3.5 py-2 text-xs font-medium text-[#0b0d12] cursor-pointer hover:bg-[#f2f3f5] shrink-0">
                <Upload size={14} aria-hidden="true" />
                <span>Browse File</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  name="portfolio"
                  accept=".pdf,.doc,.docx,.html,.htm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html"
                  onChange={handleFile}
                  disabled={isSubmitting}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Honeypot field hidden from real users */}
          <input
            type="text"
            name="companyFax"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.companyFax}
            onChange={handleChange}
            className="hidden"
          />

          {error && (
            <div
              className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700 break-words"
              role="alert"
            >
              {error}
            </div>
          )}

          {successMessage && (
            <div
              className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-start gap-2.5"
              role="status"
            >
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!detailsComplete || isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0b0d12] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1f2937] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Sending Application…
              </>
            ) : detailsComplete ? (
              'Send Application'
            ) : (
              <>
                <CheckCircle2 size={16} aria-hidden="true" /> Complete the required fields
              </>
            )}
          </button>

          <p className="text-xs text-[#667085] text-center">
            Applications are sent directly to{' '}
            <a
              href={`mailto:${APPLICATION_INBOX}`}
              className="text-[#0b0d12] font-medium underline underline-offset-4 hover:text-[#0066cc]"
            >
              {APPLICATION_INBOX}
            </a>
            .
          </p>
        </form>
      </section>
    </main>
  );
}
