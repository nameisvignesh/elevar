import { NextRequest, NextResponse } from 'next/server';
import { BOOKING_TIMES, getIstToday } from '@/app/book-call/bookingSlots';
import { buildBookingMessageText, buildWhatsAppUrl } from '@/app/book-call/whatsapp';
import {
  cleanHeaderValue,
  escapeHtml,
  formatResendError,
  getClientIp,
  getResendConfig,
  isAllowedRequestOrigin,
  isRateLimited,
  isSafeHttpUrl,
  isValidEmail,
  stripControlChars,
} from '@/lib/resend-mail';

export const dynamic = 'force-dynamic';

const MAX_JSON_BYTES = 32 * 1024; // 32 KB

function isRealCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const ALLOWED_SERVICES = new Set([
  'Video editing',
  'Content strategy',
  'AI video production',
  'Social media management',
  'Brand content',
  'Custom bundle',
  'Other',
]);

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin request blocked.' }, { status: 403 });
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'Unsupported content type.' }, { status: 415 });
  }

  const contentLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_JSON_BYTES) {
    return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
  }

  let payload: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, 'utf8') > MAX_JSON_BYTES) {
      return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
    }
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  // Honeypot check silently discards automated spam
  if (typeof payload.companyFax === 'string' && payload.companyFax.trim().length > 0) {
    return NextResponse.json({ ok: true, confirmationSent: false });
  }

  const ip = getClientIp(request);
  if (isRateLimited('book-call', ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few minutes or message us on WhatsApp.' },
      { status: 429 }
    );
  }

  const name = typeof payload.name === 'string' ? stripControlChars(payload.name, false) : '';
  const email = typeof payload.email === 'string' ? stripControlChars(payload.email, false) : '';
  const businessName =
    typeof payload.businessName === 'string' ? stripControlChars(payload.businessName, false) : '';
  const website =
    typeof payload.website === 'string' ? stripControlChars(payload.website, false) : '';
  const service =
    typeof payload.service === 'string' ? stripControlChars(payload.service, false) : '';
  const proposedDate =
    typeof payload.proposedDate === 'string' ? stripControlChars(payload.proposedDate, false) : '';
  const proposedTime =
    typeof payload.proposedTime === 'string' ? stripControlChars(payload.proposedTime, false) : '';
  const projectDetails =
    typeof payload.projectDetails === 'string' ? stripControlChars(payload.projectDetails, true) : '';

  if (!name || name.length > 100) {
    return NextResponse.json({ error: 'Please enter a valid name.' }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (!businessName || businessName.length > 120) {
    return NextResponse.json({ error: 'Please enter your business name.' }, { status: 400 });
  }
  if (website && (website.length > 2048 || !isSafeHttpUrl(website))) {
    return NextResponse.json(
      { error: 'Website URL must start with http:// or https://.' },
      { status: 400 }
    );
  }
  if (service && !ALLOWED_SERVICES.has(service)) {
    return NextResponse.json({ error: 'Please choose a valid service option.' }, { status: 400 });
  }
  if (!isRealCalendarDate(proposedDate) || proposedDate < getIstToday()) {
    return NextResponse.json({ error: 'Please select a valid upcoming date.' }, { status: 400 });
  }
  if (!BOOKING_TIMES.includes(proposedTime)) {
    return NextResponse.json({ error: 'Please select a valid proposed time.' }, { status: 400 });
  }
  if (projectDetails.length > 2000) {
    return NextResponse.json({ error: 'Project details must be under 2000 characters.' }, { status: 400 });
  }

  const bookingDetails = {
    name,
    email,
    businessName,
    website: website || undefined,
    service: service || undefined,
    proposedDate,
    proposedTime,
    projectDetails: projectDetails || undefined,
  };
  const whatsappUrl = buildWhatsAppUrl(bookingDetails);

  const { resend, from, bookingTo } = getResendConfig();
  if (!resend) {
    return NextResponse.json(
      {
        error: 'Email service is not configured yet. Please add RESEND_API_KEY in server environment secrets.',
        configured: false,
        whatsappUrl,
      },
      { status: 503 }
    );
  }

  const subject = cleanHeaderValue(`Strategy call request · ${businessName}`);
  const textBody = buildBookingMessageText(bookingDetails);

  const row = (label: string, value: string) =>
    `<tr><td style="width:140px;padding:10px 4px;border-bottom:1px solid #e5e7eb;color:#667085;font-size:12px;vertical-align:top">${label}</td><td style="padding:10px 4px;border-bottom:1px solid #e5e7eb;color:#0b0d12;font-size:13px;word-break:break-word">${escapeHtml(value)}</td></tr>`;

  const htmlBody = [
    '<!doctype html><html><body style="margin:0;padding:28px 12px;background:#fafafb;font-family:Arial,Helvetica,sans-serif;color:#0b0d12">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">',
    '<tr><td style="padding:22px 28px;border-bottom:1px solid #e5e7eb"><div style="font-size:15px;font-weight:700;letter-spacing:-0.02em">Elevar Studio</div><div style="margin-top:4px;color:#667085;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em">Strategy Call Request</div></td></tr>',
    `<tr><td style="padding:22px 28px 8px"><h1 style="margin:0;font-size:20px;line-height:1.3">${escapeHtml(businessName)}</h1><p style="margin:6px 0 0;color:#4b5563;font-size:13px">Requested by ${escapeHtml(name)} for ${escapeHtml(proposedDate)} at ${escapeHtml(proposedTime)} IST.</p></td></tr>`,
    '<tr><td style="padding:12px 28px 24px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e5e7eb">',
    row('Name', name),
    row('Email', email),
    row('Business', businessName),
    row('Website', website || 'Not provided'),
    row('Service', service || 'Not specified'),
    row('Proposed slot', `${proposedDate} at ${proposedTime} IST`),
    row('Project details', projectDetails || 'Not provided'),
    '</table></td></tr>',
    '<tr><td style="padding:16px 28px;background:#f2f3f5;color:#667085;font-size:11px">Reply directly to this email to confirm the proposed time with the client.</td></tr>',
    '</table></td></tr></table></body></html>',
  ].join('');

  try {
    const { data, error } = await resend.emails.send({
      from,
      to: [bookingTo],
      replyTo: email,
      subject,
      text: textBody,
      html: htmlBody,
    });

    if (error) {
      return NextResponse.json(
        {
          error: formatResendError(error),
          whatsappUrl,
        },
        { status: error.statusCode && error.statusCode >= 400 && error.statusCode < 500 ? error.statusCode : 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: data?.id ?? null,
      whatsappUrl,
    });
  } catch {
    return NextResponse.json(
      {
        error: 'Could not send the email via Resend. Please try again shortly.',
        whatsappUrl,
      },
      { status: 502 }
    );
  }
}
