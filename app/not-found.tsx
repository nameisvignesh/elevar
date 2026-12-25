import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="bg-[#fafafb] text-[#0b0d12] py-28 lg:py-36">
      <section className="site-container max-w-lg text-center">
        <p className="font-mono tabular-nums text-xs text-[#667085] mb-3">404</p>
        <h1 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-[#0b0d12]">
          Page not found
        </h1>
        <p className="mt-3 text-sm text-[#667085]">
          The page you requested could not be found.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#0b0d12] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1f2937]"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Return home
        </Link>
      </section>
    </main>
  );
}
