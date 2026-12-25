export const WHATSAPP_E164 = '919363292824';
export const WHATSAPP_DISPLAY = '+91 93632 92824';
export const CONTACT_EMAIL = 'elevardigitalstudio@gmail.com';

export type BookingDraftDetails = {
  name?: string;
  email?: string;
  businessName?: string;
  website?: string;
  service?: string;
  proposedDate?: string;
  proposedTime?: string;
  projectDetails?: string;
};

export function buildBookingMessageText(details: BookingDraftDetails): string {
  const lines = [
    'Hello Elevar Studio,',
    '',
    'I would like to request a 30-minute strategy call.',
    '',
  ];

  if (details.name?.trim()) lines.push(`Name: ${details.name.trim()}`);
  if (details.email?.trim()) lines.push(`Email: ${details.email.trim()}`);
  if (details.businessName?.trim()) lines.push(`Business: ${details.businessName.trim()}`);
  if (details.website?.trim()) lines.push(`Website: ${details.website.trim()}`);
  if (details.service?.trim()) lines.push(`Service: ${details.service.trim()}`);
  if (details.proposedDate || details.proposedTime) {
    const slot = [details.proposedDate, details.proposedTime ? `${details.proposedTime} IST` : '']
      .filter(Boolean)
      .join(' at ');
    lines.push(`Proposed time: ${slot}`);
  }
  if (details.projectDetails?.trim()) {
    lines.push('', 'Project details:', details.projectDetails.trim());
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(details?: BookingDraftDetails): string {
  const message = details
    ? buildBookingMessageText(details)
    : 'Hello Elevar Studio, I would like to book a 30-minute strategy call.';
  return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(message)}`;
}
