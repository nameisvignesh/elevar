'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import TestimonialMarquee from './components/Testimonialmarquee';
import MetricsStrip from './components/MetricsStrip';
import { CustomBundleLink } from './components/CustomBundleLink';
import { withBasePath } from '@/lib/paths';

const HeroScene = dynamic(() => import('./components/HeroScene'), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="w-full h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[540px] flex items-center justify-center"
    >
      <div className="w-56 h-56 rounded-full border border-[#e5e7eb] bg-[#f2f3f5]/60" />
    </div>
  ),
});

const VideoProductionStudio = dynamic(
  () => import('./components/VideoProductionStudio'),
  {
    ssr: false,
    loading: () => (
      <section
        id="studio-3d"
        aria-label="Loading our workflow 3D studio"
        className="h-[calc(100vh-4rem)] min-h-[520px] bg-[#f5f7fa] border-t border-[#e5e7eb] flex items-center justify-center"
      >
        <p className="font-mono text-xs text-[#667085]">
          Loading workflow studio…
        </p>
      </section>
    ),
  }
);

type ProcessStep = {
  title: string;
  text: string;
};

type Service = {
  title: string;
  text: string;
  span: string;
  custom?: boolean;
};

type WorkVideoItem = {
  id: string;
  src: string;
  poster: string;
  label: string;
};

const services: Service[] = [
  {
    title: 'Video Editing',
    text: 'Retention-focused editing that makes every scroll-stopping idea easier to understand.',
    span: 'md:col-span-7',
  },
  {
    title: 'Content Strategy',
    text: 'Custom roadmaps for founders who need authority without content chaos.',
    span: 'md:col-span-5',
  },
  {
    title: 'AI Production',
    text: 'AI-assisted scripts, ideation, research, and campaign systems with human taste.',
    span: 'md:col-span-5',
  },
  {
    title: 'Social Management',
    text: 'Full-scale calendar, publishing, and platform care across your active channels.',
    span: 'md:col-span-7',
  },
  {
    title: 'Brand Content',
    text: 'Conversion-minded content designed to sell products and services directly.',
    span: 'md:col-span-6',
  },
  {
    title: 'Custom Bundle',
    text: 'A tailored solution for unique growth goals. Starts with a strategy call.',
    span: 'md:col-span-6',
    custom: true,
  },
];

const processSteps: ProcessStep[] = [
  {
    title: 'Business Discovery',
    text: 'We unpack goals, offer, ICP, conversion gaps, and the brand voice that should lead the system.',
  },
  {
    title: 'Strategy',
    text: 'A content and positioning plan built around sharp hooks, repeatable themes, and offer clarity.',
  },
  {
    title: 'Script Writing',
    text: 'Psychology-backed scripts focused on retention, authority, and action.',
  },
  {
    title: 'Pre-Production',
    text: 'Shot lists, references, assets, and timelines prepared before production starts.',
  },
  {
    title: 'Production',
    text: 'High-end capture direction using practical lighting, clean frames, and energetic pacing.',
  },
  {
    title: 'Post Production',
    text: 'Editing, sound design, color, motion graphics, and fast platform-ready exports.',
  },
  {
    title: 'Publishing',
    text: 'SEO optimization, thumbnails, captions, scheduling, and reach-focused rollout.',
  },
  {
    title: 'Growth Analysis',
    text: 'Performance audits that make each month smarter than the last.',
  },
];

const work: WorkVideoItem[] = [
  {
    id: 'family-friend',
    src: withBasePath('/family-friend.mp4'),
    poster: withBasePath('/posters/family-friend.jpg'),
    label: 'Family Friend',
  },
  {
    id: 'final-out-tiles',
    src: withBasePath('/final-out-tiles.mp4'),
    poster: withBasePath('/posters/final-out-tiles.jpg'),
    label: 'Final Out Tiles',
  },
  {
    id: 'nanotiles',
    src: withBasePath('/nanotiles.mp4'),
    poster: withBasePath('/posters/nanotiles.jpg'),
    label: 'Nano Tiles',
  },
];

type ToolItem = {
  name: string;
  logo: string;
  alt: string;
  padded?: boolean;
};

const softwareTools: ToolItem[] = [
  {
    name: 'After Effects',
    logo: withBasePath('/brands/after-effects.svg'),
    alt: 'Adobe After Effects logo',
  },
  {
    name: 'Premiere Pro',
    logo: withBasePath('/brands/premiere-pro.svg'),
    alt: 'Adobe Premiere Pro logo',
  },
  {
    name: 'DaVinci Resolve',
    logo: withBasePath('/brands/davinci-resolve-studio.png'),
    alt: 'DaVinci Resolve logo',
  },
  {
    name: 'CapCut',
    logo: withBasePath('/brands/capcut.svg'),
    alt: 'CapCut logo',
  },
];

const aiVideoTools: ToolItem[] = [
  {
    name: 'HeyGen',
    logo: withBasePath('/brands/heygen-mark.png'),
    alt: 'HeyGen logo',
    padded: true,
  },
  {
    name: 'Higgsfield AI',
    logo: withBasePath('/brands/higgsfield.png'),
    alt: 'Higgsfield AI logo',
  },
  {
    name: 'Google Flow',
    logo: withBasePath('/brands/google-flow.svg'),
    alt: 'Google Flow logo',
  },
];

export default function Home() {
  return (
    <main className="bg-[#fafafb] text-[#0b0d12]">
      {/* HERO */}
      <section className="pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#667085] mb-5">
                Content strategy · Production · Distribution
              </p>
              <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] font-semibold tracking-[-0.035em] leading-[1.04] text-[#0b0d12] max-w-xl [text-wrap:balance]">
                Video that moves your business.
              </h1>
              <p className="mt-6 text-base lg:text-[17px] leading-[1.65] text-[#4b5563] max-w-[52ch]">
                We turn sharp ideas into a consistent content system — from the first script to the final cut and what comes next.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <Link
                  href="/book-call"
                  className="inline-flex items-center gap-2 rounded-md bg-[#0b0d12] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1f2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066cc]"
                >
                  Book a strategy call
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link
                  href="/selected-work"
                  className="editorial-link text-sm font-medium text-[#374151] hover:text-[#0b0d12] whitespace-nowrap shrink-0"
                >
                  View selected work
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[380px] sm:min-h-[440px] lg:min-h-[540px] flex items-center justify-center">
              <HeroScene />
            </div>
          </div>

          {/* METRICS STRIP */}
          <MetricsStrip />
        </div>
      </section>

      {/* SERVICES (Asymmetric Bento Grid) */}
      <section id="services" className="py-20 lg:py-28 bg-[#ffffff] border-t border-[#e5e7eb]">
        <div className="site-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#667085] mb-3">
                Capabilities
              </p>
              <h2 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-[#0b0d12] leading-[1.1]">
                Full-stack solutions
              </h2>
            </div>
            <p className="text-sm text-[#667085] max-w-sm">
              Every discipline required to turn founder ideas into consistent audience trust.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {services.map((service, index) => {
              const num = String(index + 1).padStart(2, '0');
              const cardInner = (
                <article
                  className={`h-full flex flex-col justify-between p-7 lg:p-8 rounded-lg border transition-colors duration-150 ${
                    service.custom
                      ? 'bg-[#f2f3f5] border-[#d1d5db] hover:border-[#0b0d12]'
                      : 'bg-[#fafafb] border-[#e5e7eb] hover:border-[#d1d5db]'
                  }`}
                >
                  <div>
                    <p className="font-mono tabular-nums text-xs text-[#667085] mb-8">
                      {num}.
                    </p>
                    <h3 className="text-xl lg:text-2xl font-semibold tracking-[-0.02em] text-[#0b0d12]">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.6] text-[#4b5563] max-w-[46ch]">
                      {service.text}
                    </p>
                  </div>
                  {service.custom && (
                    <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-[#0066cc]">
                      Get custom quote
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  )}
                </article>
              );

              if (service.custom) {
                return (
                  <CustomBundleLink
                    key={service.title}
                    className={`${service.span} block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066cc]`}
                    aria-label="Get a custom bundle quote"
                  >
                    {cardInner}
                  </CustomBundleLink>
                );
              }

              return (
                <div key={service.title} className={service.span}>
                  {cardInner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SELECTED WORK */}
      <section id="portfolio" className="py-20 lg:py-28 bg-[#fafafb] border-t border-[#e5e7eb]">
        <div className="site-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#667085] mb-3">
                Portfolio
              </p>
              <h2 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-[#0b0d12] leading-[1.1]">
                Selected work
              </h2>
              <p className="mt-3 text-[15px] text-[#667085]">
                Strategic content engines we have built.
              </p>
            </div>
            <Link
              href="/selected-work"
              className="editorial-link inline-flex items-center gap-1.5 text-sm font-medium text-[#0b0d12] whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              View all reels
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {work.map((item) => (
              <WorkPreviewCard key={item.id} item={item} />
            ))}
          </div>

          {/* TOOLKIT */}
          <div className="mt-16 pt-12 border-t border-[#e5e7eb] flex flex-col gap-8">
            <div>
              <p className="text-xs font-medium text-[#667085] mb-5">
                Software used
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {softwareTools.map((tool) => (
                  <div
                    key={tool.name}
                    className="flex items-center gap-3 rounded-lg border border-[#e5e7eb] bg-[#ffffff] px-3.5 py-2.5 min-h-[52px]"
                  >
                    <Image
                      src={tool.logo}
                      alt={tool.alt}
                      width={28}
                      height={28}
                      className="w-7 h-7 rounded-md object-contain shrink-0 dark:ring-1 dark:ring-white/10"
                    />
                    <span className="text-[13px] font-medium text-[#0b0d12] leading-tight">
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-[#e5e7eb] pt-8">
              <p className="text-xs font-medium text-[#667085] mb-5">
                AI for video generation
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {aiVideoTools.map((tool) => (
                  <div
                    key={tool.name}
                    className="flex items-center gap-3 rounded-lg border border-[#e5e7eb] bg-[#ffffff] px-3.5 py-2.5 min-h-[52px]"
                  >
                    <Image
                      src={tool.logo}
                      alt={tool.alt}
                      width={28}
                      height={28}
                      className={`w-7 h-7 rounded-md object-contain shrink-0 dark:ring-1 dark:ring-white/10 ${
                        tool.padded ? 'p-0.5' : ''
                      }`}
                    />
                    <span className="text-[13px] font-medium text-[#0b0d12] leading-tight">
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D VIDEO PRODUCTION STUDIO */}
      <VideoProductionStudio />

      {/* PROCESS */}
      <section id="process" className="py-20 lg:py-28 bg-[#ffffff] border-t border-[#e5e7eb]">
        <div className="site-container">
          <div className="max-w-xl mb-14">
            <p className="text-xs font-medium text-[#667085] mb-3">
              How it works
            </p>
            <h2 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-[#0b0d12] leading-[1.1] [text-wrap:balance]">
              Our 8-step system
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#667085]">
              A disciplined workflow built to remove the guesswork from content production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#e5e7eb]">
            {processSteps.map((step, index) => (
              <article
                key={step.title}
                className={`py-7 lg:py-8 border-b border-[#e5e7eb] flex gap-6 ${
                  index % 2 === 1 ? 'md:border-l md:pl-10' : 'md:pr-10'
                }`}
              >
                <span className="font-mono tabular-nums text-xs text-[#0066cc] pt-1 shrink-0 w-7">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#0b0d12]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.65] text-[#4b5563]">
                    {step.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT / FOUNDER */}
      <section id="about" className="py-20 lg:py-28 bg-[#fafafb] border-t border-[#e5e7eb]">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
            <div className="lg:col-span-5 relative min-h-[380px] lg:min-h-[480px] rounded-[60px] overflow-hidden bg-[#f2f3f5]">
              <Image
                src={withBasePath('/founder.jpeg')}
                alt="Karthikeyan K, Founder and CEO of Elevar Studio"
                fill
                sizes="(max-width: 1024px) 100vw, 440px"
                referrerPolicy="no-referrer"
                className="object-cover object-top rounded-[60px]"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
              <div className="absolute left-9 bottom-7 text-white">
                <p className="text-base font-semibold leading-tight">Karthikeyan K</p>
                <p className="text-xs text-white/80 mt-0.5">Founder &amp; CEO</p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#667085] mb-3">
                Behind the vision
              </p>
              <h2 className="text-3xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#0b0d12] [text-wrap:balance]">
                Why I started Elevar
              </h2>
              <p className="mt-6 text-base leading-[1.7] text-[#4b5563] max-w-[58ch]">
                Elevar Studio was built to bridge the gap between creative artistry and business logic. We do not just make things look pretty; we make them perform.
              </p>
              <p className="mt-4 text-base leading-[1.7] text-[#4b5563] max-w-[58ch]">
                My vision is to help founders build audience trust and business growth with focused strategy, clear storytelling, and efficient content systems.
              </p>

              <div className="mt-10 pt-8 border-t border-[#e5e7eb] grid grid-cols-3 gap-6">
                <div>
                  <p className="font-mono tabular-nums text-2xl lg:text-3xl font-medium text-[#0b0d12]">
                    10+
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#667085]">Brands scaled</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-2xl lg:text-3xl font-medium text-[#0b0d12]">
                    100%+
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#667085]">Growth rate</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-2xl lg:text-3xl font-medium text-[#0b0d12]">
                    95%
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#667085]">Retention rate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <TestimonialMarquee />

      {/* FINAL CTA */}
      <section className="py-24 lg:py-32 bg-[#f2f3f5] border-t border-[#e5e7eb]">
        <div className="site-container text-center">
          <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] font-semibold tracking-[-0.035em] leading-[1.06] text-[#0b0d12] max-w-3xl mx-auto [text-wrap:balance]">
            Ready to turn your content into customers?
          </h2>
          <p className="mt-5 text-base leading-[1.65] text-[#4b5563] max-w-xl mx-auto">
            Stop guessing. Start growing. Book your free 30-minute strategy call and let us map out your content engine.
          </p>
          <div className="mt-9">
            <Link
              href="/book-call"
              className="inline-flex items-center gap-2 rounded-md bg-[#0b0d12] px-7 py-3.5 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#1f2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066cc]"
            >
              Book your free strategy call
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function WorkPreviewCard({ item }: { item: WorkVideoItem }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      setHasLoaded(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInView(visible);
        if (visible) setHasLoaded(true);
      },
      { rootMargin: '400px 0px', threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMuted;
    if (!inView) {
      video.pause();
      return;
    }
    video.play().catch(() => setIsPlaying(false));
  }, [inView, isMuted]);

  const togglePlay = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setIsMuted(next);
    if (video.paused) video.play().catch(() => setIsPlaying(false));
  }, []);

  return (
    <div
      ref={cardRef}
      className="group relative aspect-[9/16] w-full overflow-hidden rounded-lg border border-[#e5e7eb] bg-[#111318]"
    >
      <img
        src={item.poster}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover dark:brightness-[0.92] dark:contrast-[1.03]"
      />
      <video
        ref={videoRef}
        src={hasLoaded ? item.src : undefined}
        poster={item.poster}
        muted={isMuted}
        loop
        playsInline
        preload={hasLoaded ? 'auto' : 'metadata'}
        aria-label={`${item.label} portfolio video`}
        onLoadedData={() => setIsReady(true)}
        onCanPlay={() => setIsReady(true)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className={`relative w-full h-full object-cover transition-opacity duration-300 ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <Link
        href="/selected-work"
        aria-label={`View ${item.label} in selected work`}
        className="absolute inset-0 z-10"
      />

      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent pointer-events-none z-10" />

      <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-end gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="w-9 h-9 rounded-md bg-[#0b0d12]/80 hover:bg-[#0b0d12] text-white inline-flex items-center justify-center transition-colors border border-white/15"
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            aria-pressed={!isMuted}
            className="w-9 h-9 rounded-md bg-[#0b0d12]/80 hover:bg-[#0b0d12] text-white inline-flex items-center justify-center transition-colors border border-white/15"
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}
