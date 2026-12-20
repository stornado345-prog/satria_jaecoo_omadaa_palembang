import { Instagram, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { RouteView, SiteSettings } from '../types/showroom';
import { ScrollReveal } from './motion/MotionPrimitives';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: RouteView) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Satria, saya ingin berkonsultasi mengenai kendaraan OMODA & JAECOO.`,
  );

  const go = (route: RouteView) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#06172F] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <ScrollReveal variant="fade-up" duration={0.6}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Identity */}
            <div className="md:col-span-5 space-y-4">
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight text-white">
                  {settings.consultantName.toUpperCase()}
                </p>
                <p className="text-sm text-slate-300 mt-1">
                  {settings.consultantTitle} · {settings.dealerName}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{settings.dealerGroup}</p>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#1677FF]" aria-hidden="true" />
                <span>{settings.address}</span>
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#7DB4FF] transition-colors link-underline"
                >
                  <MessageCircle className="w-4 h-4 text-[#1677FF]" aria-hidden="true" />
                  {settings.whatsappDisplay}
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-4">
              <h2 className="text-xs font-semibold tracking-wider text-white mb-4">
                Quick Links
              </h2>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm">
                {[
                  { label: 'Home', route: 'home' as RouteView },
                  { label: 'Katalog Mobil', route: 'katalog' as RouteView },
                  { label: 'Promo', route: 'promo' as RouteView },
                  { label: 'Simulasi Kredit', route: 'simulasi' as RouteView },
                  { label: 'Galeri', route: 'galeri' as RouteView },
                  { label: 'Tentang Saya', route: 'tentang' as RouteView },
                  { label: 'Bandingkan Mobil', route: 'compare' as RouteView },
                  { label: 'Kontak', route: 'kontak' as RouteView },
                ].map((link) => (
                  <li key={link.route}>
                    <button
                      type="button"
                      onClick={() => go(link.route)}
                      className="text-slate-300 hover:text-white transition-colors cursor-pointer link-underline"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social */}
            <div className="md:col-span-3 space-y-4">
              <h2 className="text-xs font-semibold tracking-wider text-white">
                Social Media
              </h2>
              <div className="space-y-3 text-sm">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Instagram
                    className="w-4 h-4 text-[#1677FF] transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="link-underline">Instagram · {settings.instagramHandle}</span>
                </a>
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2.5 text-slate-300 hover:text-white transition-colors"
                >
                  <svg
                    className="w-4 h-4 text-[#1677FF] shrink-0 transition-transform duration-200 group-hover:scale-110"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span className="link-underline">TikTok · {settings.tiktokHandle}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2026 {settings.consultantName}. All Rights Reserved.</p>
            <button
              type="button"
              onClick={() => go('admin')}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer link-underline"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Admin Dashboard
            </button>
          </div>
        </ScrollReveal>
      </div>
    </footer>
  );
}
