import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calculator,
  Calendar,
  Check,
  FileText,
  MessageCircle,
  Scale,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildVehicleWaMessage,
  buildWhatsAppUrl,
  formatRupiah,
  getPowertrainLabel,
  getStatusLabel,
  parseColorOption,
} from '../lib/formatters';
import type { SiteSettings, Vehicle } from '../types/showroom';
import { MagneticWrapper, PREMIUM_EASE, ScrollReveal } from './motion/MotionPrimitives';
import { SafeImage } from './SafeImage';

interface VehicleDetailViewProps {
  vehicle: Vehicle;
  allVehicles: Vehicle[];
  settings: SiteSettings;
  isCompared: boolean;
  onBack: () => void;
  onSelectVariant: (vehicle: Vehicle) => void;
  onToggleCompare: (vehicleId: string) => void;
  onOpenCompare: () => void;
  onOpenSimulation: (vehicleId: string) => void;
}

export function VehicleDetailView({
  vehicle,
  allVehicles,
  settings,
  isCompared,
  onBack,
  onSelectVariant,
  onToggleCompare,
  onOpenCompare,
  onOpenSimulation,
}: VehicleDetailViewProps) {
  const [galleryTab, setGalleryTab] = useState<'exterior' | 'interior'>('exterior');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>('');

  useEffect(() => {
    setGalleryTab('exterior');
    setActiveImageIdx(0);
    setSelectedColor(vehicle.colors[0] || '');
  }, [vehicle.id, vehicle.colors]);

  const siblingVariants = useMemo(
    () =>
      allVehicles
        .filter((v) => v.isActive && v.model === vehicle.model)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [allVehicles, vehicle.model],
  );

  const activeGallery =
    galleryTab === 'interior' && vehicle.interiorImages.length > 0
      ? vehicle.interiorImages
      : vehicle.galleryImages.length > 0
        ? vehicle.galleryImages
        : [vehicle.heroImage];

  const mainImage = activeGallery[activeImageIdx] || vehicle.heroImage;

  const specRows = [
    { label: 'Baterai & Jarak Tempuh', value: vehicle.specsBattery },
    { label: 'Tenaga & Performa', value: vehicle.specsPower },
    { label: 'Pengisian Daya / V2L', value: vehicle.specsCharging },
    { label: 'Mesin / Sistem Penggerak', value: vehicle.specsEngine },
    { label: 'Fitur ADAS', value: vehicle.specsAdas },
    { label: 'Teknologi Keselamatan', value: vehicle.specsSafety },
    { label: 'Sasis, Dimensi & Desain', value: vehicle.specsChassis },
  ];

  const parsedColor = selectedColor ? parseColorOption(selectedColor) : null;

  return (
    <div className="bg-white min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#06172F] transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          Kembali ke Katalog
        </button>

        {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="inline-flex p-1 bg-[#F3F6FA] rounded-lg">
              {(['exterior', 'interior'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setGalleryTab(tab);
                    setActiveImageIdx(0);
                  }}
                  className={`relative px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    galleryTab === tab ? 'text-white' : 'text-slate-600 hover:text-[#06172F]'
                  }`}
                >
                  {galleryTab === tab ? (
                    <motion.span
                      layoutId="pdp-gallery-tab"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 bg-[#06172F] rounded-md"
                    />
                  ) : null}
                  <span className="relative z-10">
                    {tab === 'exterior' ? 'Exterior Gallery' : 'Interior Gallery'}
                  </span>
                </button>
              ))}
            </div>

            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F3F6FA] border border-slate-200/80 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${vehicle.id}-${galleryTab}-${activeImageIdx}`}
                  initial={{ opacity: 0, scale: 1.03, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.35, ease: PREMIUM_EASE }}
                  className="w-full h-full"
                >
                  <SafeImage
                    src={mainImage}
                    alt={`${vehicle.model} ${vehicle.variant} — ${galleryTab}`}
                    fallbackTitle={`${vehicle.model} ${vehicle.variant}`}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {activeGallery.length > 1 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {activeGallery.map((imgUrl, idx) => (
                  <motion.button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-colors cursor-pointer ${
                      idx === activeImageIdx
                        ? 'border-[#1677FF]'
                        : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${vehicle.model} tampilan ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </motion.button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right Purchase / Consultation Module */}
          <ScrollReveal
            variant="slide-right"
            duration={0.6}
            className="lg:col-span-5 bg-[#F3F6FA] rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm"
          >
            <p className="text-xs font-semibold text-[#0755B8]">
              {vehicle.brand}
              <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
              {getPowertrainLabel(vehicle.powertrain)}
              <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
              {getStatusLabel(vehicle.status)}
            </p>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight mt-2">
              {vehicle.model}
            </h1>
            <p className="text-base font-semibold text-slate-700 mt-1">
              Varian {vehicle.variant}
            </p>

            {/* Price with subtle key transition when switching variant */}
            <div className="mt-6 pb-6 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                {vehicle.priceDisplayNote || 'OTR Palembang'}
              </p>
              <motion.p
                key={vehicle.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="font-display text-3xl font-extrabold text-[#06172F] tabular-nums mt-1"
              >
                {vehicle.priceOtr > 0
                  ? formatRupiah(vehicle.priceOtr)
                  : 'Hubungi Sales'}
              </motion.p>
            </div>

            {/* Sibling Variant Switcher */}
            {siblingVariants.length > 1 ? (
              <div className="mt-5">
                <p className="text-xs font-semibold text-slate-700 mb-2.5">
                  Pilih Varian {vehicle.model}
                </p>
                <div className="flex flex-wrap gap-2">
                  {siblingVariants.map((sib) => (
                    <motion.button
                      key={sib.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onSelectVariant(sib)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        sib.id === vehicle.id
                          ? 'bg-[#06172F] text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1677FF]'
                      }`}
                    >
                      {sib.variant}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Color Selector */}
            {vehicle.colors.length > 0 ? (
              <div className="mt-5">
                <p className="text-xs font-semibold text-slate-700 mb-2.5">
                  Referensi Warna:{' '}
                  <span className="font-normal text-slate-500">
                    {parsedColor?.name || 'Hubungi Sales untuk ketersediaan warna'}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {vehicle.colors.map((c) => {
                    const { name, hex } = parseColorOption(c);
                    const isSelected = selectedColor === c;
                    return (
                      <motion.button
                        key={c}
                        type="button"
                        whileHover={{ scale: 1.12 }}
                        whileTap={{ scale: 0.94 }}
                        title={name}
                        onClick={() => setSelectedColor(c)}
                        className={`w-8 h-8 rounded-full border-2 transition-shadow cursor-pointer ${
                          isSelected
                            ? 'border-[#1677FF] ring-2 ring-[#1677FF]/30'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Pilih warna ${name}`}
                      />
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-5 text-xs text-slate-500">
                Pilihan warna resmi: hubungi Sales untuk ketersediaan stok terbaru.
              </p>
            )}

            <p className="mt-5 text-sm text-slate-600 leading-relaxed">
              {vehicle.description}
            </p>

            {/* Primary WhatsApp Actions */}
            <div className="mt-6 space-y-2.5">
              <MagneticWrapper className="w-full" strength={0.14}>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildVehicleWaMessage(vehicle, 'price'),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-sm font-semibold transition-all hover:shadow-[0_6px_20px_rgba(22,119,255,0.35)]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Tanya Harga & Promo
                </a>
              </MagneticWrapper>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildVehicleWaMessage(vehicle, 'brochure'),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-xs font-semibold transition-all hover:-translate-y-0.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[#0755B8]" aria-hidden="true" />
                  Minta Brosur
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildVehicleWaMessage(vehicle, 'testdrive'),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-xs font-semibold transition-all hover:-translate-y-0.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#0755B8]" aria-hidden="true" />
                  Jadwalkan Test Drive
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildVehicleWaMessage(vehicle, 'credit'),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-xs font-semibold transition-all hover:-translate-y-0.5"
                >
                  <Calculator className="w-3.5 h-3.5 text-[#0755B8]" aria-hidden="true" />
                  Konsultasi Kredit
                </a>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    buildVehicleWaMessage(vehicle, 'booking'),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#06172F] hover:bg-[#0755B8] text-white text-xs font-semibold transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  Booking Unit
                </a>
              </div>
            </div>

            {/* Utility Actions */}
            <div className="mt-5 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpenSimulation(vehicle.id)}
                className="text-xs font-semibold text-[#0755B8] hover:text-[#1677FF] inline-flex items-center gap-1.5 cursor-pointer link-underline"
              >
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                Hitung Cicilan Unit Ini
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleCompare(vehicle.id);
                  if (!isCompared) {
                    onOpenCompare();
                  }
                }}
                className="text-xs font-semibold text-slate-700 hover:text-[#06172F] inline-flex items-center gap-1.5 cursor-pointer link-underline"
              >
                {isCompared ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1677FF]" aria-hidden="true" />
                    Di Perbandingan
                  </>
                ) : (
                  <>
                    <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                    Bandingkan Model
                  </>
                )}
              </button>
            </div>
          </ScrollReveal>
        </div>

        {/* Highlights & Technical Specs with Stagger */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <ScrollReveal variant="fade-up" className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#06172F] mb-5">
              Fitur & Keunggulan Utama
            </h2>
            <ul className="space-y-3">
              {vehicle.highlights.map((item, idx) => (
                <motion.li
                  key={idx}
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05, duration: 0.4, ease: PREMIUM_EASE }}
                  className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
                >
                  <Check
                    className="w-4 h-4 text-[#1677FF] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>

            {vehicle.idealFor ? (
              <div className="mt-8 p-5 rounded-xl bg-[#F3F6FA]">
                <p className="text-xs font-semibold text-[#0755B8] mb-1">
                  Cocok Untuk
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {vehicle.idealFor}
                </p>
              </div>
            ) : null}
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={0.1} className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#06172F] mb-5">
              Spesifikasi Teknis & Keselamatan
            </h2>
            <div className="border-t border-slate-200 divide-y divide-slate-200">
              {specRows.map((row, idx) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.04, duration: 0.35, ease: PREMIUM_EASE }}
                  className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 hover:bg-[#F3F6FA]/60 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <p className="sm:col-span-5 text-sm font-semibold text-[#06172F]">
                    {row.label}
                  </p>
                  <p className="sm:col-span-7 text-sm text-slate-600 leading-relaxed">
                    {row.value || 'Hubungi Sales untuk Informasi Terbaru'}
                  </p>
                </motion.div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Catatan: Spesifikasi di atas bersumber dari informasi resmi dealer yang tersedia. Untuk rincian teknis terbaru per varian, silakan hubungi {settings.consultantName}.
            </p>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
