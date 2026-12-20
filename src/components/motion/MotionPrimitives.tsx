import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import {
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

export const PREMIUM_EASE = [0.16, 1, 0.3, 1] as const;

type RevealVariant = 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'scale-in' | 'blur-clear';

interface ScrollRevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 0.65,
  className = '',
}: ScrollRevealProps) {
  const initialMap: Record<RevealVariant, Record<string, string | number>> = {
    'fade-up': { opacity: 0, y: 28 },
    'fade-in': { opacity: 0 },
    'slide-left': { opacity: 0, x: -32 },
    'slide-right': { opacity: 0, x: 32 },
    'scale-in': { opacity: 0, scale: 0.94 },
    'blur-clear': { opacity: 0, scale: 1.03, filter: 'blur(8px)' },
  };

  const animateMap: Record<RevealVariant, Record<string, string | number>> = {
    'fade-up': { opacity: 1, y: 0 },
    'fade-in': { opacity: 1 },
    'slide-left': { opacity: 1, x: 0 },
    'slide-right': { opacity: 1, x: 0 },
    'scale-in': { opacity: 1, scale: 1 },
    'blur-clear': { opacity: 1, scale: 1, filter: 'blur(0px)' },
  };

  return (
    <motion.div
      initial={initialMap[variant]}
      whileInView={animateMap[variant]}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration, delay, ease: PREMIUM_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MaskRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function MaskReveal({ children, delay = 0, className = '' }: MaskRevealProps) {
  return (
    <motion.div
      initial={{ clipPath: 'inset(8% 0% 0% 0% round 16px)', opacity: 0, scale: 1.03 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.85, delay, ease: PREMIUM_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface TextStaggerProps {
  text: string;
  className?: string;
  delayStart?: number;
}

export function TextStagger({ text, className = '', delayStart = 0.06 }: TextStaggerProps) {
  const words = text.split(' ');

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: delayStart,
        staggerChildren: 0.05,
      },
    },
  };

  const wordVariants = {
    hidden: { y: '100%', opacity: 0 },
    visible: {
      y: '0%',
      opacity: 1,
      transition: {
        duration: 0.65,
        ease: PREMIUM_EASE,
      },
    },
  };

  return (
    <motion.h1
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      className={className}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
            <motion.span variants={wordVariants} className="inline-block">
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </motion.h1>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltCard({ children, className = '', maxTilt = 4.5 }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
    hovered: false,
  });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setStyle({
      rotateX: (0.5 - py) * maxTilt * 2,
      rotateY: (px - 0.5) * maxTilt * 2,
      glareX: px * 100,
      glareY: py * 100,
      hovered: true,
    });
  };

  const handleLeave = () => {
    setStyle((prev) => ({ ...prev, rotateX: 0, rotateY: 0, hovered: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        perspective: '1100px',
      }}
      className="h-full"
    >
      <div
        style={{
          transform: `rotateX(${style.rotateX}deg) rotateY(${style.rotateY}deg) translateY(${style.hovered ? -5 : 0}px)`,
          transition: style.hovered
            ? 'transform 120ms ease-out, box-shadow 260ms ease, border-color 260ms ease'
            : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 360ms ease, border-color 360ms ease',
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full ${className}`}
      >
        {children}
        {/* Dynamic radial light reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: style.hovered ? 1 : 0,
            background: `radial-gradient(360px circle at ${style.glareX}% ${style.glareY}%, rgba(22, 119, 255, 0.12), transparent 55%)`,
          }}
        />
      </div>
    </div>
  );
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface MagneticWrapperProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticWrapper({
  children,
  className = '',
  strength = 0.22,
}: MagneticWrapperProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: Math.max(-8, Math.min(8, dx)), y: Math.max(-6, Math.min(6, dy)) });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 580);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 120ms ease-out',
      }}
      className={`relative inline-flex overflow-hidden rounded-lg ${className}`}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute w-16 h-16 rounded-full bg-white/40 animate-ui-ripple"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </div>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#0755B8] via-[#1677FF] to-[#7DB4FF] z-[70] pointer-events-none"
    />
  );
}

export function BackToTopButton() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.button
      type="button"
      aria-label="Kembali ke atas"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      initial={false}
      animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.85 }}
      transition={{ duration: 0.25, ease: PREMIUM_EASE }}
      className={`fixed bottom-20 right-5 z-30 w-10 h-10 rounded-full bg-[#06172F]/90 hover:bg-[#1677FF] text-white border border-white/15 shadow-lg flex items-center justify-center transition-colors cursor-pointer ${
        show ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <ArrowUp className="w-4 h-4" aria-hidden="true" />
    </motion.button>
  );
}

const PARTICLES = [
  { left: '12%', top: '24%', size: 4, dur: '7.5s', delay: '0s' },
  { left: '28%', top: '68%', size: 3, dur: '9s', delay: '1.2s' },
  { left: '46%', top: '18%', size: 5, dur: '8.2s', delay: '0.6s' },
  { left: '62%', top: '76%', size: 3, dur: '10s', delay: '2s' },
  { left: '78%', top: '32%', size: 4, dur: '7.8s', delay: '1.4s' },
  { left: '88%', top: '58%', size: 3, dur: '8.6s', delay: '0.4s' },
  { left: '36%', top: '42%', size: 2.5, dur: '11s', delay: '2.5s' },
  { left: '71%', top: '14%', size: 3.5, dur: '9.4s', delay: '1.7s' },
];

export function AmbientParticles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="absolute rounded-full bg-[#7DB4FF] shadow-[0_0_12px_rgba(22,119,255,0.7)] animate-float-particle"
          style={
            {
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              '--dur': p.dur,
              '--delay': p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
