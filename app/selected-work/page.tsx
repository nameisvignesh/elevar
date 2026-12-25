'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { withBasePath } from '@/lib/paths';

type VideoItem = {
  id: string;
  src: string;
  poster: string;
  label: string;
  accessibleName: string;
};

const videos: VideoItem[] = [
  {
    id: 'family-friend',
    src: withBasePath('/family-friend.mp4'),
    poster: withBasePath('/posters/family-friend.jpg'),
    label: 'Family Friend',
    accessibleName: 'Family Friend portfolio video',
  },
  {
    id: 'final-out-tiles',
    src: withBasePath('/final-out-tiles.mp4'),
    poster: withBasePath('/posters/final-out-tiles.jpg'),
    label: 'Final Out Tiles',
    accessibleName: 'Final Out Tiles portfolio video',
  },
  {
    id: 'nanotiles',
    src: withBasePath('/nanotiles.mp4'),
    poster: withBasePath('/posters/nanotiles.jpg'),
    label: 'Nano Tiles',
    accessibleName: 'Nano Tiles portfolio video',
  },
  {
    id: 'reel-6-out',
    src: withBasePath('/reel-6-out.mp4'),
    poster: withBasePath('/posters/reel-6-out.jpg'),
    label: 'Reel 06',
    accessibleName: 'Reel 6 portfolio video',
  },
  {
    id: 'final-out',
    src: withBasePath('/final-out.mp4'),
    poster: withBasePath('/posters/final-out.jpg'),
    label: 'Final Cut',
    accessibleName: 'Final Out portfolio video',
  },
];

export default function SelectedWorkPage() {
  return (
    <main className="bg-[#fafafb] text-[#0b0d12] py-14 lg:py-20">
      <div className="site-container">
        <Link
          href="/"
          className="editorial-link inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#0b0d12] mb-10"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Home
        </Link>

        <header className="max-w-2xl mb-14">
          <p className="text-xs font-medium text-[#667085] mb-3">Portfolio</p>
          <h1 className="text-4xl lg:text-5xl font-semibold tracking-[-0.035em] leading-[1.06] text-[#0b0d12] [text-wrap:balance]">
            Selected work
          </h1>
          <p className="mt-4 text-base text-[#4b5563] leading-[1.65]">
            Stories shaped for the people they need to reach.
          </p>
        </header>

        <section
          className="flex flex-wrap justify-center gap-6"
          aria-label="Selected work videos"
        >
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </section>
      </div>
    </main>
  );
}

function VideoCard({ video }: { video: VideoItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || typeof IntersectionObserver === 'undefined') {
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
      { rootMargin: '320px 0px', threshold: 0.05 }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.muted = isMuted;
    if (!inView) {
      videoEl.pause();
      return;
    }

    videoEl.play().catch(() => setIsPlaying(false));
  }, [inView, isMuted]);

  const togglePlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().catch(() => setIsPlaying(false));
    } else {
      videoEl.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !videoEl.muted;
    videoEl.muted = nextMuted;
    setIsMuted(nextMuted);
    if (videoEl.paused) videoEl.play().catch(() => setIsPlaying(false));
  }, []);

  return (
    <article
      ref={cardRef}
      className="relative aspect-[9/16] w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] max-w-[360px] overflow-hidden rounded-lg border border-[#e5e7eb] bg-[#111318]"
    >
      <img
        src={video.poster}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover dark:brightness-[0.92] dark:contrast-[1.03]"
      />
      <video
        ref={videoRef}
        src={hasLoaded ? video.src : undefined}
        poster={video.poster}
        muted={isMuted}
        loop
        playsInline
        preload={hasLoaded ? 'auto' : 'metadata'}
        aria-label={video.accessibleName}
        onLoadedData={() => setIsReady(true)}
        onCanPlay={() => setIsReady(true)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className={`relative w-full h-full object-cover transition-opacity duration-300 ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-end gap-2">
        <div className="flex items-center gap-1.5" aria-label="Video controls">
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
    </article>
  );
}
