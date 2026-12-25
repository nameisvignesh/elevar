import { NextRequest, NextResponse } from 'next/server';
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

const ACCEPTED_EXTENSIONS = new Set(['pdf', 'doc', 'docx', 'html', 'htm']);
const MAX_PORTFOLIO_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_REQUEST_BYTES = 5 * 1024 * 1024; // 5 MB including multipart overhead

const SAFE_ATTACHMENT_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  // Serve HTML portfolio uploads strictly as binary downloads so mail clients cannot inline-run scripts
  html: 'application/octet-stream',
  htm: 'application/octet-stream',
};

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  if (idx === -1) return '';
  return filename.slice(idx + 1).toLowerCase();
}

function sanitizeFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() || 'portfolio';
  const cleaned = base
    .replace(/[^\w.\-() ]+/g, '_')
    .replace(/\s+/g, '-')
    .replace(/^\.+/, '')
    .slice(0, 120);
  return cleaned || 'portfolio';
}

function hasValidFileSignature(ext: string, buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  // Reject disguised Windows/Linux executables regardless of extension
  if (buffer[0] === 0x4d && buffer[1] === 0x5a) return false; // MZ
  if (
    buffer[0] === 0x7f &&
    buffer[1] === 0x45 &&
    buffer[2] === 0x4c &&
    buffer[3] === 0x46
  ) {
    return false; // ELF
  }
  if (ext === 'pdf') {
    return buffer.subarray(0, 4).toString('ascii') === '%PDF';
  }
  if (ext === 'docx') {
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05) &&
      (buffer[3] === 0x04 || buffer[3] === 0x06)
    );
  }
  if (ext === 'doc') {
    if (buffer.length < 8) return false;
    return (
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0 &&
      buffer[4] === 0xa1 &&
      buffer[5] === 0xb1 &&
      buffer[6] === 0x1a &&
      buffer[7] === 0xe1
    );
  }
  return true;
}

export async function POST(request: NextRequest) {
  if (!isAllowedRequestOrigin(request)) {
    return NextResponse.json({ error: 'Cross-origin request blocked.' }, { status: 403 });
  }

  const contentLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: 'Submission is too large (max 4MB portfolio).' }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form submission.' }, { status: 400 });
  }

  // Honeypot field silently discards automated spam
  const honeypot = formData.get('companyFax');
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    return NextResponse.json({ ok: true, confirmationSent: false });
  }

  const ip = getClientIp(request);
  if (isRateLimited('career', ip)) {
    return NextResponse.json(
      { error: 'Too many applications submitted recently. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  const name = stripControlChars(String(formData.get('name') || ''), false);
  const email = stripControlChars(String(formData.get('email') || ''), false);
  const role = stripControlChars(String(formData.get('role') || ''), false);
  const linkedin = stripControlChars(String(formData.get('linkedin') || ''), false);
  const location = stripControlChars(String(formData.get('location') || ''), false);
  const portfolio = formData.get('portfolio');

  if (!name || name.length > 100) {
    return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (!role || role.length > 100) {
    return NextResponse.json({ error: 'Please enter your target role.' }, { status: 400 });
  }
  if (linkedin && (linkedin.length > 2048 || !isSafeHttpUrl(linkedin))) {
    return NextResponse.json(
      { error: 'LinkedIn URL must start with http:// or https://.' },
      { status: 400 }
    );
  }
  if (location.length > 120) {
    return NextResponse.json({ error: 'Location must be under 120 characters.' }, { status: 400 });
  }

  if (!(portfolio instanceof File) || portfolio.size === 0) {
    return NextResponse.json({ error: 'Please attach your portfolio file.' }, { status: 400 });
  }

  const ext = getExtension(portfolio.name);
  if (!ACCEPTED_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      { error: 'Only PDF, Word (.doc/.docx), or HTML files are accepted for your portfolio.' },
      { status: 400 }
    );
  }

  if (portfolio.size > MAX_PORTFOLIO_BYTES) {
    return NextResponse.json(
      { error: 'Portfolio file must be under 4MB.' },
      { status: 400 }
    );
  }

  const fileBuffer = Buffer.from(await portfolio.arrayBuffer());
  if (!hasValidFileSignature(ext, fileBuffer)) {
    return NextResponse.json(
      { error: 'The selected file does not match its declared document format.' },
      { status: 400 }
    );
  }

  const safeFilename = sanitizeFilename(portfolio.name);
  const { resend, from, careerTo } = getResendConfig();
  if (!resend) {
    return NextResponse.json(
      {
        error: 'Email service is not configured yet. Please add RESEND_API_KEY in server environment secrets.',
      },
      { status: 503 }
    );
  }

  const row = (label: string, value: string) =>
    `<tr><td style="width:140px;padding:10px 4px;border-bottom:1px solid #e5e7eb;color:#667085;font-size:12px;vertical-align:top">${label}</td><td style="padding:10px 4px;border-bottom:1px solid #e5e7eb;color:#0b0d12;font-size:13px;word-break:break-word">${escapeHtml(value)}</td></tr>`;

  const subject = cleanHeaderValue(`Career application · ${role} · ${name}`);
  const textBody = [
    'ELEVAR STUDIO | CAREER APPLICATION',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Target role: ${role}`,
    `LinkedIn: ${linkedin || 'Not provided'}`,
    `Location: ${location || 'Not provided'}`,
    `Portfolio: ${safeFilename} (attached)`,
    '',
    'Reply directly to this email to contact the applicant.',
  ].join('\n');

  const htmlBody = [
    '<!doctype html><html><body style="margin:0;padding:28px 12px;background:#fafafb;font-family:Arial,Helvetica,sans-serif;color:#0b0d12">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden">',
    '<tr><td style="padding:22px 28px;border-bottom:1px solid #e5e7eb"><div style="font-size:15px;font-weight:700;letter-spacing:-0.02em">Elevar Studio</div><div style="margin-top:4px;color:#667085;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em">Career Application</div></td></tr>',
    `<tr><td style="padding:22px 28px 8px"><h1 style="margin:0;font-size:20px;line-height:1.3">New candidate for ${escapeHtml(role)}</h1><p style="margin:6px 0 0;color:#4b5563;font-size:13px">The candidate’s portfolio (${escapeHtml(safeFilename)}) is attached.</p></td></tr>`,
    '<tr><td style="padding:12px 28px 24px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e5e7eb">',
    row('Name', name),
    row('Email', email),
    row('Target role', role),
    row('LinkedIn', linkedin || 'Not provided'),
    row('Location', location || 'Not provided'),
    row('Portfolio', safeFilename),
    '</table></td></tr>',
    '<tr><td style="padding:16px 28px;background:#f2f3f5;color:#667085;font-size:11px">Reply directly to this email to follow up with the candidate.</td></tr>',
    '</table></td></tr></table></body></html>',
  ].join('');

  try {
    const { data, error } = await resend.emails.send({
      from,
      to: [careerTo],
      replyTo: email,
      subject,
      text: textBody,
      html: htmlBody,
      attachments: [
        {
          filename: safeFilename,
          content: fileBuffer,
          contentType: SAFE_ATTACHMENT_MIME[ext] || 'application/octet-stream',
        },
      ],
    });

    if (error) {
      return NextResponse.json(
        { error: formatResendError(error) },
        { status: error.statusCode && error.statusCode >= 400 && error.statusCode < 500 ? error.statusCode : 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: data?.id ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: 'Could not send your application via Resend. Please try again shortly.' },
      { status: 502 }
    );
  }
}
