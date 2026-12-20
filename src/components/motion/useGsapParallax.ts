import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxOptions {
  yPercent?: number;
  scale?: number;
}

export function useGsapParallax<T extends HTMLElement>({
  yPercent = 12,
  scale = 1.06,
}: ParallaxOptions = {}) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (prefersReduced || isMobile) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: -yPercent * 0.4, scale },
        {
          yPercent,
          scale,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [yPercent, scale]);

  return ref;
}

export function useGsapScrollFloat<T extends HTMLElement>(distance = 26) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (prefersReduced || isMobile) return;

    const ctx = gsap.context(() => {
      gsap.to(el, {
        y: -distance,
        ease: 'none',
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }, el);

    return () => {
      ctx.revert();
    };
  }, [distance]);

  return ref;
}
