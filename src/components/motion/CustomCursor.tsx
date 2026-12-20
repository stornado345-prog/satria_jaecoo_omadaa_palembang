import { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'pointer' | 'image';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const mouse = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isTouch = 'ontouchstart' in window && navigator.maxTouchPoints > 0 && !isFinePointer;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || isTouch || prefersReduced) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        return;
      }

      if (target.closest('[data-cursor="image"]')) {
        setMode('image');
      } else if (
        target.closest('a, button, select, input[type="range"], [role="button"], [data-cursor="pointer"]')
      ) {
        setMode('pointer');
      } else {
        setMode('default');
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const tick = () => {
      ring.current.x += (mouse.current.x - ring.current.x) * 0.16;
      ring.current.y += (mouse.current.y - ring.current.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  const ringSize =
    mode === 'image'
      ? 'w-16 h-16 bg-[#1677FF]/20 border-[#1677FF] backdrop-blur-[2px]'
      : mode === 'pointer'
        ? 'w-11 h-11 bg-[#1677FF]/12 border-[#1677FF]/80'
        : 'w-8 h-8 bg-transparent border-[#1677FF]/45';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 flex items-center justify-center shadow-[0_0_24px_rgba(22,119,255,0.22)] ${ringSize} ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${pressed ? 'scale-90' : 'scale-100'}`}
      >
        {mode === 'image' ? (
          <span className="text-[10px] font-bold tracking-wider text-white drop-shadow-sm">
            LIHAT
          </span>
        ) : null}
      </div>

      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full bg-[#1677FF] shadow-[0_0_12px_rgba(22,119,255,0.75)] transition-[width,height,opacity] duration-150 ${
          mode === 'image' ? 'w-1.5 h-1.5 opacity-0' : mode === 'pointer' ? 'w-2 h-2 opacity-100' : 'w-2 h-2 opacity-90'
        } ${visible ? '' : 'opacity-0'}`}
      />
    </div>
  );
}
