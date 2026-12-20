import { Calculator, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { Promo, RouteView, SiteSettings } from '../types/showroom';
import { MagneticWrapper, MaskReveal, ScrollReveal } from './motion/MotionPrimitives';
import { SafeImage } from './SafeImage';

interface PromoViewProps {
  promos: Promo[];
  settings: SiteSettings;
  onNavigate: (route: RouteView) => void;
}

export function PromoView({ promos, settings, onNavigate }: PromoViewProps) {
  const activePromos = promos
    .filter((p) => p.isActive && !p.isExpired)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal variant="fade-up" className="max-w-3xl mb-10">
          <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
            Program & Penawaran Aktif
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight text-balance">
            Penawaran Menarik untuk Mobil Impian Anda
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Hanya promo aktif dan berlaku yang ditampilkan di halaman ini. Syarat, ketersediaan bonus, cashback, serta ketentuan kredit mengikuti kebijakan resmi {settings.dealerName}.
          </p>
        </ScrollReveal>

        {activePromos.length === 0 ? (
          <ScrollReveal
            variant="scale-in"
            className="bg-white rounded-2xl p-12 text-center border border-slate-200/80"
          >
            <h2 className="font-display text-xl font-bold text-[#06172F]">
              Hubungi Sales untuk Promo Terbaru
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
              Saat ini belum ada promo publik yang aktif di halaman ini. Hubungi Satria Tornado melalui WhatsApp untuk menanyakan program bulan ini.
            </p>
            <MagneticWrapper className="mt-6">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Halo Satria, saya ingin menanyakan info promo terbaru OMODA dan JAECOO di ${settings.dealerName}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1677FF] text-white text-sm font-semibold hover:bg-[#0755B8] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Cek Promo via WhatsApp
              </a>
            </MagneticWrapper>
          </ScrollReveal>
        ) : (
          <div className="space-y-7">
            {activePromos.map((promo, idx) => {
              const waUrl = buildWhatsAppUrl(
                settings.whatsappNumber,
                promo.whatsappTemplate ||
                  `Halo Satria, saya tertarik dengan promo "${promo.title}". Mohon informasi lengkap dan ketentuannya.`,
              );
              const isDarkHero = idx === 0;

              return (
                <MaskReveal key={promo.id} delay={idx * 0.08}>
                  <article
                    className={`group rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm hover:shadow-xl transition-shadow duration-300 ${
                      isDarkHero
                        ? 'bg-[#06172F] text-white'
                        : 'bg-white text-[#111827] border border-slate-200/80'
                    }`}
                  >
                    <div
                      data-cursor="image"
                      className="lg:col-span-5 relative min-h-[240px] overflow-hidden"
                    >
                      <SafeImage
                        src={promo.bannerImage}
                        alt={promo.title}
                        fallbackTitle={promo.modelRef}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                    </div>

                    <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
                      <p
                        className={`text-xs font-semibold tracking-wide mb-2 ${
                          isDarkHero ? 'text-[#7DB4FF]' : 'text-[#0755B8]'
                        }`}
                      >
                        {promo.benefitTag}
                        <span className="mx-2 opacity-40" aria-hidden="true">·</span>
                        {promo.modelRef}
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                        {promo.title}
                      </h2>
                      <p
                        className={`mt-2 text-sm font-medium ${
                          isDarkHero ? 'text-slate-200' : 'text-slate-700'
                        }`}
                      >
                        {promo.subtitle}
                      </p>
                      <p
                        className={`mt-3 text-sm leading-relaxed ${
                          isDarkHero ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {promo.description}
                      </p>

                      <div
                        className={`mt-5 pt-5 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs ${
                          isDarkHero ? 'border-white/15' : 'border-slate-100'
                        }`}
                      >
                        <div>
                          <p className={isDarkHero ? 'text-slate-400' : 'text-slate-500'}>
                            Informasi DP
                          </p>
                          <p className="font-semibold mt-0.5">{promo.dpInfo}</p>
                        </div>
                        <div>
                          <p className={isDarkHero ? 'text-slate-400' : 'text-slate-500'}>
                            Cicilan / Kredit
                          </p>
                          <p className="font-semibold mt-0.5">{promo.installmentInfo}</p>
                        </div>
                        <div>
                          <p className={isDarkHero ? 'text-slate-400' : 'text-slate-500'}>
                            Periode Berlaku
                          </p>
                          <p className="font-semibold mt-0.5">{promo.validUntil}</p>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <MagneticWrapper strength={0.18}>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-sm font-semibold transition-all hover:shadow-[0_6px_20px_rgba(22,119,255,0.35)]"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            {promo.ctaLabel || 'Cek Promo Sekarang'}
                          </a>
                        </MagneticWrapper>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate('simulasi');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold transition-all hover:-translate-y-0.5 cursor-pointer ${
                            isDarkHero
                              ? 'border border-white/25 hover:border-[#7DB4FF] hover:bg-white/10 text-white'
                              : 'border border-slate-200 hover:border-[#1677FF] text-[#06172F]'
                          }`}
                        >
                          <Calculator className="w-4 h-4" aria-hidden="true" />
                          Simulasi Kredit
                        </button>
                      </div>
                    </div>
                  </article>
                </MaskReveal>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
