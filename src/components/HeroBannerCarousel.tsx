import { motion, useReducedMotion } from 'framer-motion';
import {
  type KeyboardEvent,
  type PointerEvent,
  type TransitionEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { HeroBannerItem } from '../data/seedCatalog';
import { PREMIUM_EASE } from './motion/MotionPrimitives';

interface HeroBannerCarouselProps {
  banners: HeroBannerItem[];
  autoPlayMs?: number;
}

export function HeroBannerCarousel({
  banners,
  autoPlayMs = 4500,
}: HeroBannerCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const count = banners.length;

  // Extended loop track: [lastClone, ...realSlides, firstClone]
  const extendedBanners = useMemo(() => {
    if (count <= 1) return banners;
    return [banners[count - 1], ...banners, banners[0]];
  }, [banners, count]);

  const [trackIndex, setTrackIndex] = useState(count > 1 ? 1 : 0);
  const [isAnimating, setIsAnimating] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    lastDx: number;
    lockedAxis: 'none' | 'x' | 'y';
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTime: 0,
    lastDx: 0,
    lockedAxis: 'none',
  });

  const normalizeIndex = useCallback(
    (idx: number) => {
      if (count <= 1) return 0;
      if (idx === 0) return count;
      if (idx === count + 1) return 1;
      return idx;
    },
    [count],
  );

  const goToRelative = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setTrackIndex((prev) => {
        const clamped = Math.max(0, Math.min(count + 1, prev + delta));
        return clamped;
      });
      setIsAnimating(true);
      setDragOffset(0);
    },
    [count],
  );

  // Automatic right-to-left slide rotation (resets after any manual drag or tab refocus)
  useEffect(() => {
    if (count <= 1 || isDragging || prefersReducedMotion) return;

    let timer: number | undefined;

    const scheduleNext = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if (document.hidden) return;
        if (trackIndex >= count + 1) {
          setIsAnimating(false);
          setTrackIndex(1);
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              setIsAnimating(true);
              setTrackIndex(2);
            });
          });
          return;
        }
        goToRelative(1);
      }, autoPlayMs);
    };

    scheduleNext();
    document.addEventListener('visibilitychange', scheduleNext);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', scheduleNext);
    };
  }, [count, isDragging, prefersReducedMotion, trackIndex, autoPlayMs, goToRelative]);

  // Seamless invisible snap when reaching either clone end
  const handleTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== trackRef.current || e.propertyName !== 'transform') return;
    if (count <= 1) return;

    if (trackIndex === count + 1 || trackIndex === 0) {
      setIsAnimating(false);
      setTrackIndex(normalizeIndex(trackIndex));
    }
  };

  // Manual mouse drag & touch swipe (left-to-right and right-to-left)
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // If pointer grabs while sitting on a clone, normalize instantly first
    if (trackIndex === 0 || trackIndex === count + 1) {
      setIsAnimating(false);
      setTrackIndex(normalizeIndex(trackIndex));
    } else {
      setIsAnimating(false);
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      lastDx: 0,
      lockedAxis: e.pointerType === 'mouse' ? 'x' : 'none',
    };
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (st.lockedAxis === 'none') {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      st.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (st.lockedAxis === 'y') return;

    st.lastDx = dx;
    setDragOffset(dx);
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const dx = st.lastDx;
    const elapsed = Math.max(1, performance.now() - st.startTime);
    const velocity = dx / elapsed; // px/ms
    const width = containerRef.current?.clientWidth || window.innerWidth;
    const threshold = Math.min(120, width * 0.14);

    dragStateRef.current.active = false;
    setIsDragging(false);
    setDragOffset(0);
    setIsAnimating(true);

    if (st.lockedAxis === 'x') {
      if (dx < -threshold || velocity < -0.45) {
        goToRelative(1); // Dragged right-to-left -> next banner
      } else if (dx > threshold || velocity > 0.45) {
        goToRelative(-1); // Dragged left-to-right -> previous banner
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToRelative(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToRelative(-1);
    }
  };

  const activeDotIndex =
    count <= 1 ? 0 : (trackIndex - 1 + count) % count;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Banner Utama OMODA JAECOO Veteran Palembang"
      className="relative w-full bg-[#06172F] overflow-hidden"
    >
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative w-full max-w-[1920px] mx-auto overflow-hidden select-none touch-pan-y cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1677FF]"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, ease: PREMIUM_EASE }}
          className="w-full overflow-hidden"
        >
          <div
            ref={trackRef}
            onTransitionEnd={handleTransitionEnd}
            style={{
              transform: `translate3d(calc(${-trackIndex * 100}% + ${dragOffset}px), 0, 0)`,
              transition:
                isAnimating && !prefersReducedMotion
                  ? 'transform 750ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'none',
            }}
            className="flex w-full will-change-transform"
          >
            {extendedBanners.map((banner, idx) => {
              const isClone =
                count > 1 && (idx === 0 || idx === extendedBanners.length - 1);
              return (
                <div
                  key={`${banner.id}-${idx}`}
                  aria-hidden={isClone || idx - 1 !== activeDotIndex}
                  className="min-w-full shrink-0 aspect-[16/9] bg-[#06172F]"
                >
                  <img
                    src={banner.src}
                    alt={banner.alt}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover block pointer-events-none select-none"
                  />
                </div>
              );
            })}
          </div>
        </motion.div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 sm:h-12 bg-gradient-to-t from-[#06172F] to-transparent" />
      </div>
    </section>
  );
}
