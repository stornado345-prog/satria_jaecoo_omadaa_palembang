import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Scale,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { HERO_BANNERS } from '../data/seedCatalog';
import { buildWhatsAppUrl } from '../lib/formatters';
import type {
  Brand,
  Powertrain,
  Promo,
  RouteView,
  SiteSettings,
  Vehicle,
} from '../types/showroom';
import {
  AmbientParticles,
  MagneticWrapper,
  MaskReveal,
  PREMIUM_EASE,
  ScrollReveal,
  TextStagger,
} from './motion/MotionPrimitives';
import { useGsapParallax, useGsapScrollFloat } from './motion/useGsapParallax';
import { HeroBannerCarousel } from './HeroBannerCarousel';
import { SafeImage } from './SafeImage';
import { VehicleCard } from './VehicleCard';

interface HomeViewProps {
  settings: SiteSettings;
  vehicles: Vehicle[];
  promos: Promo[];
  compareIds: string[];
  onNavigate: (route: RouteView) => void;
  onViewDetail: (vehicle: Vehicle) => void;
  onToggleCompare: (vehicleId: string) => void;
  onOpenSimulation: (vehicleId: string) => void;
}

export function HomeView({
  settings,
  vehicles,
  promos,
  compareIds,
  onNavigate,
  onViewDetail,
  onToggleCompare,
  onOpenSimulation,
}: HomeViewProps) {
  const [brandFilter, setBrandFilter] = useState<'ALL' | Brand>('ALL');
  const [powertrainFilter, setPowertrainFilter] = useState<'ALL' | Powertrain>('ALL');

  const heroParallaxRef = useGsapParallax<HTMLDivElement>({ yPercent: 14, scale: 1.08 });
  const portraitFloatRef = useGsapScrollFloat<HTMLDivElement>(18);
  const promoParallaxRef = useGsapParallax<HTMLDivElement>({ yPercent: 10, scale: 1.08 });

  const activeVehicles = useMemo(
    () => vehicles.filter((v) => v.isActive),
    [vehicles],
  );

  const filteredVehicles = useMemo(() => {
    return activeVehicles.filter((v) => {
      if (brandFilter !== 'ALL' && v.brand !== brandFilter) return false;
      if (powertrainFilter !== 'ALL' && v.powertrain !== powertrainFilter) return false;
      return true;
    });
  }, [activeVehicles, brandFilter, powertrainFilter]);

  const activePromos = useMemo(
    () => promos.filter((p) => p.isActive && !p.isExpired),
    [promos],
  );

  const modelCount = useMemo(
    () => new Set(activeVehicles.map((v) => v.model)).size,
    [activeVehicles],
  );

  const contactWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Satria, saya tertarik berkonsultasi mengenai kendaraan OMODA dan JAECOO di ${settings.dealerName}.`,
  );

  const primaryPromo = activePromos[0];

  return (
    <div>
      {/* 1. PRIMARY LANDSCAPE HERO BANNER CAROUSEL */}
      <HeroBannerCarousel banners={HERO_BANNERS} autoPlayMs={4500} />

      {/* 2. OFFICIAL SALES CONSULTANT SECTION */}
      <section className="relative bg-[#06172F] text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            ref={heroParallaxRef}
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 0.42, scale: 1.06 }}
            transition={{ duration: 1.1, ease: PREMIUM_EASE }}
            className="w-full h-full will-change-transform"
          >
            <SafeImage
              src={settings.heroBackdropUrl}
              alt="Showroom OMODA JAECOO Veteran Palembang"
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#06172F] via-[#06172F]/90 to-[#0755B8]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06172F] via-transparent to-[#06172F]/50" />
          <AmbientParticles />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.55, ease: PREMIUM_EASE }}
                className="text-sm font-medium text-[#7DB4FF] mb-4"
              >
                Official Sales Consultant
                <span className="mx-2 text-white/35" aria-hidden="true">·</span>
                Jaecoo Veteran Palembang
              </motion.p>

              <TextStagger
                text={settings.heroHeadline}
                delayStart={0.08}
                className="font-display font-extrabold text-white tracking-tight text-balance text-[clamp(2.1rem,4.2vw,3.65rem)] leading-[1.12]"
              />

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.65, delay: 0.25, ease: PREMIUM_EASE }}
                className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl"
              >
                {settings.heroSubheadline}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: 0.35, ease: PREMIUM_EASE }}
                className="mt-8 flex flex-wrap items-center gap-3.5"
              >
                <MagneticWrapper strength={0.2}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('katalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group btn-sheen inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-sm font-semibold transition-all hover:shadow-[0_0_24px_rgba(22,119,255,0.45)] active:scale-[0.97] whitespace-nowrap cursor-pointer"
                  >
                    Lihat Katalog Mobil
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </MagneticWrapper>

                <MagneticWrapper strength={0.18}>
                  <a
                    href={contactWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 hover:border-[#7DB4FF] hover:bg-white/10 text-white text-sm font-semibold transition-colors active:scale-[0.97] whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Hubungi Saya
                  </a>
                </MagneticWrapper>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="mt-8 flex flex-wrap items-center gap-5 text-xs text-slate-300"
              >
                <span>{settings.dealerGroup}</span>
                <span className="text-white/25" aria-hidden="true">·</span>
                <span>WhatsApp {settings.whatsappDisplay}</span>
                <span className="text-white/25" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('simulasi')}
                  className="inline-flex items-center gap-1.5 text-white hover:text-[#7DB4FF] transition-colors cursor-pointer link-underline"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  Hitung Simulasi Kredit
                </button>
              </motion.div>
            </div>

            {/* Right Consultant Portrait Card — Clean Cutout + Reveal + Scroll Float */}
            <div className="lg:col-span-5 flex items-end justify-center lg:justify-end">
              <div ref={portraitFloatRef} className="w-full max-w-sm will-change-transform">
                <motion.div
                  initial={{ opacity: 0, y: 32, scale: 0.96, filter: 'blur(6px)' }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.8, delay: 0.15, ease: PREMIUM_EASE }}
                  className="group relative w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#0C2A56] via-[#0A2247] to-[#06172F] border border-white/15 hover:border-[#1677FF]/60 transition-colors duration-300 shadow-2xl"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden flex items-end justify-center px-3 pt-6">
                    <SafeImage
                      src={settings.portraitUrl}
                      alt={`${settings.consultantName} — ${settings.consultantTitle}`}
                      fallbackTitle={settings.consultantName}
                      className="w-full h-full object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06172F] via-[#06172F]/90 to-transparent pt-14 pb-5 px-5">
                    <p className="font-display text-lg font-bold text-white">
                      {settings.consultantName}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {settings.consultantTitle} · {settings.dealerName}
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column info strip with staggered entrance */}
          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { kicker: 'Lini Utama', value: `${modelCount} Model`, sub: 'OMODA & JAECOO', tabular: true },
              { kicker: 'Pilihan Varian', value: `${activeVehicles.length} Varian`, sub: 'EV · PHEV · ICE', tabular: true },
              { kicker: 'Konsultasi Langsung', value: settings.whatsappDisplay, sub: 'Respon via WhatsApp', tabular: true },
              { kicker: 'Lokasi Showroom', value: 'Veteran Palembang', sub: 'Ilir Timur II, Palembang', tabular: false },
            ].map((stat, idx) => (
              <motion.div
                key={stat.kicker}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: idx * 0.07, ease: PREMIUM_EASE }}
              >
                <p className="text-xs text-slate-400">{stat.kicker}</p>
                <p
                  className={`font-display text-xl sm:text-2xl font-bold text-white mt-1 ${
                    stat.tabular ? 'tabular-nums' : ''
                  }`}
                >
                  {stat.value}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">{stat.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATALOG PREVIEW */}
      <section className="py-20 bg-[#F3F6FA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <ScrollReveal variant="fade-up">
              <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
                Digital Showroom
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight text-balance">
                Katalog Kendaraan OMODA & JAECOO
              </h2>
              <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
                Pilih berdasarkan merek atau teknologi penggerak. Setiap varian ditampilkan secara terpisah agar Anda mudah membandingkan harga OTR dan spesifikasinya.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="slide-right" delay={0.1} className="flex flex-wrap items-center gap-3">
              {/* Brand filter with animated layoutId indicator */}
              <div className="inline-flex items-center p-1 bg-white rounded-lg border border-slate-200/80">
                {(['ALL', 'OMODA', 'JAECOO'] as const).map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setBrandFilter(brand)}
                    className={`relative px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      brandFilter === brand ? 'text-white' : 'text-slate-600 hover:text-[#06172F]'
                    }`}
                  >
                    {brandFilter === brand ? (
                      <motion.span
                        layoutId="home-brand-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 bg-[#06172F] rounded-md"
                      />
                    ) : null}
                    <span className="relative z-10">{brand === 'ALL' ? 'Semua' : brand}</span>
                  </button>
                ))}
              </div>

              {/* Powertrain filter with animated layoutId indicator */}
              <div className="inline-flex items-center p-1 bg-white rounded-lg border border-slate-200/80">
                {(['ALL', 'EV', 'PHEV', 'ICE'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPowertrainFilter(pt)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      powertrainFilter === pt ? 'text-white' : 'text-slate-600 hover:text-[#06172F]'
                    }`}
                  >
                    {powertrainFilter === pt ? (
                      <motion.span
                        layoutId="home-powertrain-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 bg-[#1677FF] rounded-md"
                      />
                    ) : null}
                    <span className="relative z-10">{pt === 'ALL' ? 'Semua Tipe' : pt}</span>
                  </button>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {filteredVehicles.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80">
              <p className="font-display text-lg font-bold text-[#06172F]">
                Belum ada unit sesuai filter ini
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Ubah filter merek atau tipe penggerak untuk melihat pilihan lainnya.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBrandFilter('ALL');
                  setPowertrainFilter('ALL');
                }}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#06172F] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredVehicles.map((vehicle, idx) => (
                  <motion.div
                    key={vehicle.id}
                    layout
                    initial={{ opacity: 0, y: 26, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.5,
                      delay: Math.min(idx * 0.06, 0.36),
                      ease: PREMIUM_EASE,
                    }}
                  >
                    <VehicleCard
                      vehicle={vehicle}
                      settings={settings}
                      isCompared={compareIds.includes(vehicle.id)}
                      onViewDetail={onViewDetail}
                      onToggleCompare={onToggleCompare}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          <ScrollReveal variant="fade-up" delay={0.12} className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                onNavigate('compare');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
            >
              <Scale className="w-4 h-4 text-[#0755B8]" aria-hidden="true" />
              Bandingkan Dua Model
              {compareIds.length > 0 ? ` (${compareIds.length}/2)` : ''}
            </button>
            <MagneticWrapper strength={0.18}>
              <button
                type="button"
                onClick={() => {
                  onNavigate('simulasi');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#06172F] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Calculator className="w-4 h-4" aria-hidden="true" />
                Buka Kalkulator Kredit
              </button>
            </MagneticWrapper>
          </ScrollReveal>
        </div>
      </section>

      {/* ACTIVE PROMO BANNER with Mask Reveal & Parallax */}
      {primaryPromo ? (
        <section className="py-20 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <MaskReveal>
              <div className="rounded-2xl overflow-hidden bg-[#06172F] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xl">
                <div className="lg:col-span-5 relative min-h-[260px] overflow-hidden">
                  <div ref={promoParallaxRef} className="w-full h-full will-change-transform">
                    <SafeImage
                      src={primaryPromo.bannerImage}
                      alt={primaryPromo.title}
                      fallbackTitle={primaryPromo.modelRef}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#06172F]/60 to-transparent" />
                </div>
                <ScrollReveal
                  variant="slide-right"
                  delay={0.15}
                  className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center"
                >
                  <p className="text-xs font-semibold text-[#7DB4FF] tracking-wide mb-2">
                    Penawaran Aktif
                    <span className="mx-2 text-white/30" aria-hidden="true">·</span>
                    {primaryPromo.benefitTag}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                    {primaryPromo.title}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                    {primaryPromo.description}
                  </p>
                  <p className="mt-4 text-xs text-slate-400">
                    Berlaku: {primaryPromo.validUntil}
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <MagneticWrapper strength={0.2}>
                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          primaryPromo.whatsappTemplate ||
                            `Halo Satria, saya tertarik dengan promo ${primaryPromo.title}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-sm font-semibold transition-all hover:shadow-[0_0_20px_rgba(22,119,255,0.45)]"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        {primaryPromo.ctaLabel}
                      </a>
                    </MagneticWrapper>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('promo');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="group inline-flex items-center gap-1.5 px-5 py-3 rounded-lg border border-white/25 hover:border-[#7DB4FF] hover:bg-white/10 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Lihat Semua Promo
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </ScrollReveal>
              </div>
            </MaskReveal>
          </div>
        </section>
      ) : null}

      {/* ABOUT CONSULTANT */}
      <section className="py-20 bg-[#F3F6FA] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollReveal variant="blur-clear" className="lg:col-span-5">
              <div className="group aspect-[4/5] max-w-md mx-auto rounded-2xl overflow-hidden bg-gradient-to-b from-[#0755B8] to-[#06172F] shadow-xl flex items-end justify-center px-4 pt-6 border border-[#1677FF]/20">
                <SafeImage
                  src={settings.portraitUrl}
                  alt={`${settings.consultantName} — ${settings.dealerName}`}
                  fallbackTitle={settings.consultantName}
                  className="w-full h-full object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </ScrollReveal>

            <ScrollReveal variant="slide-right" delay={0.12} className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
                Profil Konsultan
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight text-balance">
                Kenali Sales Consultant Anda
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {settings.consultantName} · {settings.consultantTitle} · {settings.dealerName}
              </p>
              <div className="mt-5 space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                {settings.aboutBio.split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticWrapper strength={0.18}>
                  <a
                    href={contactWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    WhatsApp {settings.whatsappDisplay}
                  </a>
                </MagneticWrapper>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-sm font-semibold transition-all hover:-translate-y-0.5"
                >
                  <Instagram className="w-4 h-4 text-[#0755B8]" aria-hidden="true" />
                  Instagram
                </a>
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-sm font-semibold transition-all hover:-translate-y-0.5"
                >
                  TikTok
                </a>
              </div>

              {activeVehicles[0] ? (
                <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-slate-600">
                    Ingin tahu estimasi DP dan cicilan per bulan?
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(activeVehicles[0].id)}
                    className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0755B8] hover:text-[#1677FF] transition-colors cursor-pointer link-underline"
                  >
                    Mulai Simulasi Kredit
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              ) : null}
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SHOWROOM LOCATION STRIP */}
      <section className="py-20 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <ScrollReveal variant="slide-left" className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
                Kunjungi Showroom
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#06172F] tracking-tight">
                {settings.dealerName}
              </h2>
              <p className="text-xs text-slate-500 mt-1">{settings.dealerGroup}</p>

              <div className="mt-6 flex items-start gap-3 text-slate-700 text-sm sm:text-base leading-relaxed">
                <MapPin className="w-5 h-5 text-[#1677FF] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{settings.address}</span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <MagneticWrapper strength={0.18}>
                  <a
                    href={settings.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#06172F] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    Petunjuk Arah Showroom
                  </a>
                </MagneticWrapper>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('kontak');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-sm font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  Halaman Kontak
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal
              variant="scale-in"
              delay={0.12}
              className="lg:col-span-7 min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 bg-[#F3F6FA] shadow-sm"
            >
              <iframe
                title="Peta Lokasi OMODA JAECOO Veteran Palembang"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full min-h-[300px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
