'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, LoaderCircle, MessageCircle } from 'lucide-react';
import { BOOKING_TIMES, getIstToday, getSuggestedIstDate } from './bookingSlots';
import {
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
  type BookingDraftDetails,
} from './whatsapp';

const SERVICE_OPTIONS = [
  'Video editing',
  'Content strategy',
  'AI video production',
  'Social media management',
  'Brand content',
  'Custom bundle',
  'Other',
];

const inputClass =
  'mt-1.5 w-full rounded-md border border-[#d1d5db] bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#0b0d12] placeholder:text-[#9ca3af] focus:border-[#0066cc] focus:outline-none focus:ring-2 focus:ring-[#0066cc]/15 disabled:opacity-60';

type FormState = {
  name: string;
  email: string;
  businessName: string;
  website: string;
  service: string;
  proposedDate: string;
  proposedTime: string;
  projectDetails: string;
  companyFax: string;
};

function createInitialState(): FormState {
  return {
    name: '',
    email: '',
    businessName: '',
    website: '',
    service: '',
    proposedDate: getSuggestedIstDate(),
    proposedTime: '10:00',
    projectDetails: '',
    companyFax: '',
  };
}

export default function EmailBookingDialog() {
  const [form, setForm] = useState<FormState>(createInitialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    whatsappUrl: string;
    details: BookingDraftDetails;
  } | null>(null);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const details: BookingDraftDetails = {
      name: form.name.trim(),
      email: form.email.trim(),
      businessName: form.businessName.trim(),
      website: form.website.trim() || undefined,
      service: form.service.trim() || undefined,
      proposedDate: form.proposedDate,
      proposedTime: form.proposedTime,
      projectDetails: form.projectDetails.trim() || undefined,
    };

    try {
      const response = await fetch('/api/book-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...details,
          companyFax: form.companyFax,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        whatsappUrl?: string;
      };

      if (!response.ok) {
        setError(result.error || 'We could not send your request right now. Please try again.');
        return;
      }

      setSubmitted({
        whatsappUrl: result.whatsappUrl || buildWhatsAppUrl(details),
        details,
      });
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const liveWhatsAppUrl = buildWhatsAppUrl({
    name: form.name,
    email: form.email,
    businessName: form.businessName,
    website: form.website,
    service: form.service,
    proposedDate: form.proposedDate,
    proposedTime: form.proposedTime,
    projectDetails: form.projectDetails,
  });

  if (submitted) {
    return (
      <div className="space-y-5" role="status">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0b0d12]">
              Request sent
            </h3>
            <p className="mt-1 text-sm leading-[1.65] text-[#4b5563]">
              Your strategy call request has been sent to elevardigitalstudio@gmail.com. Your proposed slot ({submitted.details.proposedDate} at {submitted.details.proposedTime} IST) is confirmed once we reply.
            </p>
          </div>
        </div>

        <div className="rounded-md border border-[#e5e7eb] bg-[#fafafb] p-4 space-y-3">
          <p className="text-xs font-medium text-[#374151]">
            Want a faster reply? Send the same details to our WhatsApp Business ({WHATSAPP_DISPLAY}):
          </p>
          <a
            href={submitted.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#15803d] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#166534]"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Send on WhatsApp
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setForm(createInitialState());
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#374151] hover:text-[#0b0d12] underline underline-offset-4"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-xs font-medium text-[#374151]">
          Your name <span aria-hidden="true">*</span>
          <input
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            disabled={submitting}
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-[#374151]">
          From Email (Your Email) <span aria-hidden="true">*</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            required
            disabled={submitting}
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            className={inputClass}
          />
          <span className="mt-1 block text-[11px] font-normal text-[#667085]">
            Used as Reply-To when delivering to Elevar Studio.
          </span>
        </label>
        <label className="block sm:col-span-2 text-xs font-medium text-[#374151]">
          Business name <span aria-hidden="true">*</span>
          <input
            name="businessName"
            type="text"
            maxLength={120}
            required
            disabled={submitting}
            value={form.businessName}
            onChange={(e) => updateField('businessName', e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block sm:col-span-2 text-xs font-medium text-[#374151]">
          Business website <span className="text-[#9ca3af] font-normal">(optional)</span>
          <input
            name="website"
            type="url"
            placeholder="https://"
            maxLength={2048}
            disabled={submitting}
            value={form.website}
            onChange={(e) => updateField('website', e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-[#374151]">
          Proposed date <span className="text-[#9ca3af] font-normal">(IST)</span>
          <input
            name="proposedDate"
            type="date"
            min={getIstToday()}
            required
            disabled={submitting}
            value={form.proposedDate}
            onChange={(e) => updateField('proposedDate', e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-[#374151]">
          Proposed time <span className="text-[#9ca3af] font-normal">(IST)</span>
          <select
            name="proposedTime"
            required
            disabled={submitting}
            value={form.proposedTime}
            onChange={(e) => updateField('proposedTime', e.target.value)}
            className={inputClass}
          >
            {BOOKING_TIMES.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2 text-xs font-medium text-[#374151]">
          What do you need help with? <span className="text-[#9ca3af] font-normal">(optional)</span>
          <select
            name="service"
            disabled={submitting}
            value={form.service}
            onChange={(e) => updateField('service', e.target.value)}
            className={inputClass}
          >
            <option value="">Select a service</option>
            {SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2 text-xs font-medium text-[#374151]">
          What would you like to discuss? <span className="text-[#9ca3af] font-normal">(optional)</span>
          <textarea
            name="projectDetails"
            rows={3}
            maxLength={2000}
            disabled={submitting}
            value={form.projectDetails}
            onChange={(e) => updateField('projectDetails', e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      {/* Honeypot field hidden from real users */}
      <input
        type="text"
        name="companyFax"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.companyFax}
        onChange={(e) => updateField('companyFax', e.target.value)}
        className="hidden"
      />

      <p className="text-xs text-[#667085]">
        Your selected time is a proposal. Elevar will confirm by email or WhatsApp.
      </p>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700 break-words" role="alert">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#0b0d12] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1f2937] disabled:opacity-50"
          type="submit"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" size={16} aria-hidden="true" />
              Sending request…
            </>
          ) : (
            <>
              Send request by email
              <ArrowRight size={15} aria-hidden="true" />
            </>
          )}
        </button>

        <a
          href={liveWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-[#15803d]/30 bg-[#f0fdf4] px-5 py-3 text-sm font-medium text-[#15803d] transition-colors hover:bg-[#dcfce7] whitespace-nowrap"
        >
          <MessageCircle size={16} aria-hidden="true" />
          WhatsApp Business
        </a>
      </div>
    </form>
  );
}
