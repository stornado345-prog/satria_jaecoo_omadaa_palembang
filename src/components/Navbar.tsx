import { AnimatePresence, motion } from 'framer-motion';
import { Menu, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { RouteView, SiteSettings } from '../types/showroom';
import { MagneticWrapper, PREMIUM_EASE } from './motion/MotionPrimitives';

interface NavbarProps {
  activeRoute: RouteView;
  settings: SiteSettings;
  onNavigate: (route: RouteView) => void;
}

const NAV_ITEMS: { label: string; route: RouteView }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Tentang Saya', route: 'tentang' },
  { label: 'Katalog Mobil', route: 'katalog' },
  { label: 'Promo', route: 'promo' },
  { label: 'Galeri', route: 'galeri' },
  { label: 'Kontak', route: 'kontak' },
];

export function Navbar({ activeRoute, settings, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const consultationUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Satria, saya mengunjungi website Anda dan ingin berkonsultasi mengenai unit OMODA & JAECOO di ${settings.dealerName}.`,
  );

  const handleSelect = (route: RouteView) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled
          ? 'bg-[#06172F]/92 backdrop-blur-xl shadow-lg shadow-[#06172F]/25 border-b border-white/15'
          : 'bg-[#06172F]/85 backdrop-blur-md border-b border-white/10'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-4 lg:gap-6 xl:gap-8 transition-[height] duration-300 ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-sm sm:text-base xl:text-lg font-extrabold tracking-tight text-white hover:text-[#7DB4FF] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677FF] rounded"
        >
          OMODA | JAECOO Veteran Palembang
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-4 xl:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeRoute === item.route ||
              (item.route === 'katalog' &&
                (activeRoute === 'detail' || activeRoute === 'compare'));
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677FF] rounded ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-300 hover:text-white link-underline'
                }`}
              >
                {item.label}
                {isActive ? (
                  <motion.span
                    layoutId="active-nav-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-[#1677FF] to-[#7DB4FF] rounded-full"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticWrapper className="hidden sm:inline-flex" strength={0.18}>
            <a
              href={consultationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-xs font-semibold tracking-wide transition-all duration-200 hover:shadow-[0_0_20px_rgba(22,119,255,0.45)] active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Konsultasi Sekarang
            </a>
          </MagneticWrapper>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: PREMIUM_EASE }}
            className="lg:hidden overflow-hidden bg-[#06172F] border-t border-white/10"
          >
            <div className="px-5 pt-4 pb-6 space-y-1">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeRoute === item.route;
                return (
                  <motion.button
                    key={item.route}
                    type="button"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.035, duration: 0.22 }}
                    onClick={() => handleSelect(item.route)}
                    className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0755B8]/30 text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </motion.button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSelect('simulasi')}
                className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
              >
                Simulasi Kredit
              </button>
              <div className="pt-3">
                <a
                  href={consultationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1677FF] text-white text-sm font-semibold hover:bg-[#0755B8] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Konsultasi Sekarang
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
