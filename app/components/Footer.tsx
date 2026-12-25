import Link from 'next/link';
import Image from 'next/image';
import { withBasePath } from '@/lib/paths';

export default function Footer() {
  return (
    <footer className="bg-[#ffffff] border-t border-[#e5e7eb] text-[#374151]">
      <div className="site-container py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-5 pr-4">
            <Link
              href="/"
              className="inline-flex items-center"
              aria-label="Elevar home"
            >
              <Image
                src={withBasePath('/elevar-logo.png')}
                alt="Elevar"
                width={108}
                height={28}
                className="h-[26px] w-auto dark:hidden"
              />
              <Image
                src={withBasePath('/elevar-logo-dark.png')}
                alt="Elevar"
                width={108}
                height={28}
                className="h-[26px] w-auto hidden dark:block"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#667085]">
              Building content systems for founders who want strategy, speed, and consistent execution.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wide text-[#0b0d12] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[#667085]">
              <li>
                <Link href="/selected-work" className="hover:text-[#0b0d12] transition-colors">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-[#0b0d12] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/#process" className="hover:text-[#0b0d12] transition-colors">
                  Process
                </Link>
              </li>
              <li>
                <Link href="/career" className="hover:text-[#0b0d12] transition-colors">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wide text-[#0b0d12] mb-4">
              Start
            </h3>
            <ul className="space-y-2.5 text-sm text-[#667085]">
              <li>
                <Link href="/book-call" className="hover:text-[#0b0d12] transition-colors">
                  Book a Call
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-[#0b0d12] transition-colors">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#0b0d12] mb-4">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-[#667085]">
              <li>
                <a
                  href="mailto:elevardigitalstudio@gmail.com"
                  className="hover:text-[#0b0d12] transition-colors break-all"
                >
                  elevardigitalstudio@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+919363292824"
                  className="font-mono tabular-nums hover:text-[#0b0d12] transition-colors"
                >
                  +91 93632 92824
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#f2f3f5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#667085]">
          <p>© 2026 Elevar. All rights reserved.</p>
          <p>Content strategy · Production · Distribution</p>
        </div>
      </div>
    </footer>
  );
}
