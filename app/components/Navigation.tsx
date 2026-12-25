'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/clerk-react';
import { withBasePath } from '@/lib/paths';
import { ThemeToggle } from './ThemeToggle';

const CLERK_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const NAV_LINKS = [
  { href: '/selected-work', label: 'Work' },
  { href: '/#services', label: 'Services' },
  { href: '/#process', label: 'Process' },
  { href: '/#about', label: 'About' },
  { href: '/career', label: 'Careers' },
];

export function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    const syncActiveHash = () => setActiveHash(window.location.hash || '');
    syncActiveHash();
    window.addEventListener('hashchange', syncActiveHash);
    return () => window.removeEventListener('hashchange', syncActiveHash);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setOpen(false);
    const hash = href.split('#')[1];
    if (!hash) {
      setActiveHash('');
      return;
    }

    if (pathname === '/') {
      event.preventDefault();
      const nextHash = `#${hash}`;
      window.history.pushState(null, '', `${window.location.pathname}${nextHash}`);
      setActiveHash(nextHash);
      document.getElementById(hash)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#fafafb] border-b border-[#e5e7eb]">
      <nav
        className="site-container h-16 flex items-center justify-between gap-8"
        aria-label="Main navigation"
      >
        {/* Zone 1: Brand */}
        <Link
          href="/"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066cc]"
          onClick={() => setActiveHash('')}
          aria-label="Elevar home"
        >
          <Image
            src={withBasePath('/elevar-logo.png')}
            alt="Elevar"
            width={116}
            height={30}
            className="h-7 w-auto shrink-0 dark:hidden"
            priority
          />
          <Image
            src={withBasePath('/elevar-logo-dark.png')}
            alt="Elevar"
            width={116}
            height={30}
            className="h-7 w-auto shrink-0 hidden dark:block"
            priority
          />
        </Link>

        {/* Zone 2: Navigation Links */}
        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const hash = link.href.split('#')[1];
            const isActive = hash
              ? pathname === '/' && activeHash === `#${hash}`
              : pathname === link.href || pathname === `${link.href}/`;

            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={isActive ? 'true' : undefined}
                onClick={(event) => handleLinkClick(event, link.href)}
                className={`editorial-link text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#0b0d12]'
                    : 'text-[#667085] hover:text-[#0b0d12]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {CLERK_CONFIGURED ? (
            <div className="hidden lg:flex items-center gap-2 mr-1">
              <SignedOut>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="text-sm font-medium text-[#667085] hover:text-[#0b0d12] whitespace-nowrap shrink-0 px-2 py-1.5"
                  >
                    Log in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button
                    type="button"
                    className="text-sm font-medium text-[#0b0d12] border border-[#d1d5db] rounded-md px-3 py-1.5 whitespace-nowrap shrink-0 hover:bg-[#f2f3f5]"
                  >
                    Sign up
                  </button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
          ) : null}

          <ThemeToggle />

          <Link
            href="/book-call"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0b0d12] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1f2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066cc]"
          >
            Book a Call
          </Link>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#e5e7eb] text-[#0b0d12] hover:bg-[#f2f3f5] shrink-0"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-[#e5e7eb] bg-[#ffffff]">
          <div className="site-container py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={(event) => handleLinkClick(event, link.href)}
                className="py-2.5 text-base font-medium text-[#374151] hover:text-[#0b0d12] border-b border-[#f2f3f5] last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/book-call"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex items-center justify-center rounded-md bg-[#0b0d12] px-4 py-3 text-sm font-medium text-white hover:bg-[#1f2937]"
            >
              Book a Call
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
