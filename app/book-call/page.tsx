import { Clock3, Mail, MessageCircle } from 'lucide-react';
import EmailBookingDialog from './EmailBookingDialog';
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, buildWhatsAppUrl } from './whatsapp';

export default function BookCall() {
  const defaultWhatsAppUrl = buildWhatsAppUrl();

  return (
    <main className="bg-[#fafafb] text-[#0b0d12] py-16 lg:py-24">
      <section className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#667085] mb-3">
              Start a conversation
            </p>
            <h1 className="text-4xl lg:text-5xl font-semibold tracking-[-0.035em] leading-[1.06] text-[#0b0d12] [text-wrap:balance]">
              Make your next video work harder.
            </h1>
            <p className="mt-5 text-base leading-[1.65] text-[#4b5563]">
              Tell us where you want to go. We’ll follow up to arrange a free, 30-minute strategy call.
            </p>

            <div className="mt-8 pt-8 border-t border-[#e5e7eb] space-y-4 text-sm text-[#374151]">
              <div className="flex items-center gap-3">
                <Clock3 size={17} className="text-[#667085] shrink-0" aria-hidden="true" />
                <span>30 minutes · One-to-one strategy session</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={17} className="text-[#667085] shrink-0" aria-hidden="true" />
                <span>
                  We’ll reply from{' '}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-[#0b0d12] font-medium hover:text-[#0066cc] transition-colors"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle size={17} className="text-[#15803d] shrink-0" aria-hidden="true" />
                <span>
                  WhatsApp Business:{' '}
                  <a
                    href={defaultWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0b0d12] font-medium hover:text-[#15803d] transition-colors"
                  >
                    {WHATSAPP_DISPLAY}
                  </a>
                </span>
              </div>
            </div>
          </div>

          <section
            className="lg:col-span-7 bg-[#ffffff] border border-[#e5e7eb] rounded-lg p-7 sm:p-9"
            aria-labelledby="booking-form-title"
          >
            <div className="mb-6 pb-6 border-b border-[#f2f3f5]">
              <h2 id="booking-form-title" className="text-xl font-semibold tracking-[-0.02em] text-[#0b0d12]">
                Request a call
              </h2>
              <p className="mt-1.5 text-sm text-[#667085]">
                Share a few details and reach us by email or WhatsApp Business.
              </p>
            </div>

            <EmailBookingDialog />

            <p className="mt-8 pt-6 border-t border-[#f2f3f5] text-xs text-[#667085]">
              Direct contact:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-[#0b0d12] font-medium underline underline-offset-4 hover:text-[#0066cc]"
              >
                {CONTACT_EMAIL}
              </a>
              {' · '}
              <a
                href={defaultWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#15803d] font-medium underline underline-offset-4 hover:text-[#166534]"
              >
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}
