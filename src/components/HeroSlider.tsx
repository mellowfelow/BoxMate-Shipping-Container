'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import SmartImage from './SmartImage';
import { BRAND, CONTACT, SITE } from '@/config/site';

interface Slide {
  image: string;
  alt: string;
  tagline: string;
  headline: string;
  description: string;
  cta: { label: string; href: string };
  secondary?: { label: string; href: string };
  brightImage?: boolean;
}

const SLIDES: Slide[] = [
  {
    image: '/images/hero-containers-stacked.jpg',
    alt: 'Colorful shipping containers stacked against a bright blue sky in Australia',
    tagline: 'Direct Australian Supply',
    headline: 'Shipping Containers for Sale Across Australia.',
    description:
      'Brand new and used cargo-worthy 10ft, 20ft, 40ft & High Cube containers—transparently priced Inc. 10% GST with instant postcode delivery quotes.',
    cta: { label: 'Shop All Containers', href: '/shop/' },
    secondary: { label: 'Get a Quote', href: '/contact/' },
    brightImage: true,
  },
  {
    image: '/images/hero-container-home.jpg',
    alt: 'Luxury 40ft architectural shipping container home in coastal Australia',
    tagline: 'Architectural Container Homes',
    headline: 'Live in a Shipping Container.',
    description:
      'Turnkey 20ft studios to 74m² expandable residences—architecturally designed, thermally insulated, and delivered to your site.',
    cta: { label: 'Explore Homes', href: '/shop/container-homes/' },
    secondary: { label: 'Custom Plans', href: '/custom-plans/' },
  },
  {
    image: '/images/container-pool.jpg',
    alt: 'Modern shipping container swimming pool installed in an Australian backyard',
    tagline: 'Container Swimming Pools',
    headline: 'Dive into Steel.',
    description:
      'Plunge pools, family pools, and 40ft lap pools—fibreglass-lined, heated-ready, and craned into your backyard in one piece.',
    cta: { label: 'View Pool Range', href: '/shop/container-pools/' },
  },
  {
    image: '/images/hero-container-yard.jpg',
    alt: 'Shipping containers at an Australian port yard at twilight',
    tagline: 'New & Used · High Cube · Side Opening',
    headline: 'Every Size. Every Spec.',
    description:
      'Standard, High Cube, Side-Opening, Flat Rack, Open Top, Refrigerated, and Insulated—new single-trip or inspected used, from 10ft to 40ft.',
    cta: { label: 'Browse Full Range', href: '/shop/' },
    secondary: { label: 'Compare Models', href: '/compare/' },
  },
  {
    image: '/images/site-office-container.jpg',
    alt: 'Modified shipping container site office on a construction site',
    tagline: 'Site Offices & Modifications',
    headline: 'Your Office. Delivered.',
    description:
      'Turnkey 20ft site offices with electrical, insulation, and air conditioning—ready for construction sites, farms, and remote operations.',
    cta: { label: 'Site Offices', href: '/shop/site-offices-modifications/' },
  },
];

const INTERVAL = 6000;

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const goTo = useCallback(
    (index: number, dir?: 'next' | 'prev') => {
      setDirection(dir ?? (index > current ? 'next' : 'prev'));
      setCurrent(index);
    },
    [current]
  );

  const next = useCallback(() => {
    goTo((current + 1) % SLIDES.length, 'next');
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + SLIDES.length) % SLIDES.length, 'prev');
  }, [current, goTo]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(next, INTERVAL);
    return () => clearInterval(timer);
  }, [next, isPaused]);

  const slide = SLIDES[current];

  return (
    <section
      className="relative bg-[#141C18] text-[#F7F6F2] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Hero showcase"
    >
      {/* Background images */}
      <div className="absolute inset-0">
        {SLIDES.map((s, i) => (
          <div
            key={s.image}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              i === current ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <SmartImage
              src={s.image}
              alt={s.alt}
              priority={i === 0}
              sizes="100vw"
              className="scale-105"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${
              s.brightImage
                ? 'from-[#141C18]/80 via-[#141C18]/50 to-transparent'
                : 'from-[#141C18]/90 via-[#141C18]/60 to-[#141C18]/30'
            }`} />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-28 lg:py-36 min-h-[70vh] flex items-center">
        <div className="max-w-2xl space-y-6" role="group" aria-roledescription="slide" aria-label={`Slide ${current + 1} of ${SLIDES.length}`}>
          <div
            key={`tag-${current}`}
            className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C89D6C] animate-fade-in-up"
          >
            {slide.tagline}
          </div>

          <h1
            key={`h-${current}`}
            className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[1.04] tracking-tight animate-fade-in-up animation-delay-100"
          >
            {slide.headline}
          </h1>

          <p
            key={`p-${current}`}
            className="text-base sm:text-lg text-[#D3CFC3] leading-relaxed max-w-lg animate-fade-in-up animation-delay-200"
          >
            {slide.description}
          </p>

          <div
            key={`cta-${current}`}
            className="flex flex-wrap items-center gap-3.5 pt-2 animate-fade-in-up animation-delay-300"
          >
            <Link
              href={slide.cta.href}
              className="inline-flex items-center gap-2 bg-[#A67C52] hover:bg-[#B88B5E] text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors"
            >
              <span>{slide.cta.label}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {slide.secondary && (
              <Link
                href={slide.secondary.href}
                className="inline-flex items-center gap-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors"
              >
                <span>{slide.secondary.label}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Authority metrics */}
          <div className="pt-6 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
            <div>
              <div className="font-mono text-lg font-semibold text-white">Inc. GST</div>
              <div className="text-[#A9A599] mt-0.5">Every listed price</div>
            </div>
            <div>
              <div className="font-mono text-lg font-semibold text-white">QLD 4121</div>
              <div className="text-[#A9A599] mt-0.5">Brisbane dispatch hub</div>
            </div>
            <div>
              <div className="font-mono text-lg font-semibold text-white">Est. {BRAND.foundingYear}</div>
              <div className="text-[#A9A599] mt-0.5">ABN verified Pty Ltd</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/15 text-white transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/15 text-white transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1 transition-all duration-500 cursor-pointer ${
              i === current
                ? 'w-8 bg-[#C89D6C]'
                : 'w-3 bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 z-20 h-[3px] bg-white/10">
        <div
          className={`h-full bg-[#C89D6C] ${isPaused ? '' : 'animate-progress'}`}
          style={{ animationDuration: `${INTERVAL}ms` }}
          key={`progress-${current}`}
        />
      </div>
    </section>
  );
}
