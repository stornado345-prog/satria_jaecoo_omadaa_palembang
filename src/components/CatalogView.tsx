import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Scale, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Brand, Powertrain, SiteSettings, Vehicle, VehicleStatus } from '../types/showroom';
import { PREMIUM_EASE, ScrollReveal } from './motion/MotionPrimitives';
import { VehicleCard } from './VehicleCard';

interface CatalogViewProps {
  vehicles: Vehicle[];
  settings: SiteSettings;
  compareIds: string[];
  onViewDetail: (vehicle: Vehicle) => void;
  onToggleCompare: (vehicleId: string) => void;
  onClearCompare: () => void;
  onOpenCompare: () => void;
}

export function CatalogView({
  vehicles,
  settings,
  compareIds,
  onViewDetail,
  onToggleCompare,
  onClearCompare,
  onOpenCompare,
}: CatalogViewProps) {
  const [brand, setBrand] = useState<'ALL' | Brand>('ALL');
  const [powertrain, setPowertrain] = useState<'ALL' | Powertrain>('ALL');
  const [status, setStatus] = useState<'ALL' | VehicleStatus>('ALL');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'order' | 'price-asc' | 'price-desc'>('order');

  const activeVehicles = useMemo(
    () => vehicles.filter((v) => v.isActive),
    [vehicles],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeVehicles.filter((v) => {
      if (brand !== 'ALL' && v.brand !== brand) return false;
      if (powertrain !== 'ALL' && v.powertrain !== powertrain) return false;
      if (status !== 'ALL' && v.status !== status) return false;
      if (q) {
        const hay = `${v.brand} ${v.model} ${v.variant} ${v.tagline} ${v.powertrain}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.priceOtr || Infinity) - (b.priceOtr || Infinity));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.priceOtr || 0) - (a.priceOtr || 0));
    }
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [activeVehicles, brand, powertrain, status, query, sortBy]);

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal variant="fade-up" className="max-w-3xl mb-10">
          <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
            Digital Showroom · {settings.dealerName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight text-balance">
            Katalog Lengkap OMODA & JAECOO
          </h1>
          <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            Seluruh model dan varian disajikan terpisah lengkap dengan status ketersediaan, harga OTR Palembang, serta tombol konsultasi langsung via WhatsApp.
          </p>
        </ScrollReveal>

        {/* Filter Toolbar */}
        <ScrollReveal
          variant="fade-up"
          delay={0.08}
          className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm mb-8 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari model atau varian (mis. J5 EV, J7 SHS, OMODA O4)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1677FF] focus:border-transparent transition-shadow"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter status unit"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'ALL' | VehicleStatus)}
                className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
              >
                <option value="ALL">Semua Status</option>
                <option value="Available">Tersedia</option>
                <option value="Pre-Order">Pre-Order</option>
                <option value="Coming Soon">Segera Hadir</option>
                <option value="Contact for Price">Hubungi Sales</option>
              </select>

              <select
                aria-label="Urutkan harga"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'order' | 'price-asc' | 'price-desc')
                }
                className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
              >
                <option value="order">Urutan Rekomendasi</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center p-1 bg-[#F3F6FA] rounded-lg">
                {(['ALL', 'OMODA', 'JAECOO'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(b)}
                    className={`relative px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      brand === b ? 'text-white' : 'text-slate-600 hover:text-[#06172F]'
                    }`}
                  >
                    {brand === b ? (
                      <motion.span
                        layoutId="catalog-brand-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 bg-[#06172F] rounded-md"
                      />
                    ) : null}
                    <span className="relative z-10">
                      {b === 'ALL' ? 'Semua Brand' : b}
                    </span>
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center p-1 bg-[#F3F6FA] rounded-lg">
                {(['ALL', 'EV', 'PHEV', 'ICE'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPowertrain(pt)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      powertrain === pt ? 'text-white' : 'text-slate-600 hover:text-[#06172F]'
                    }`}
                  >
                    {powertrain === pt ? (
                      <motion.span
                        layoutId="catalog-powertrain-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 bg-[#1677FF] rounded-md"
                      />
                    ) : null}
                    <span className="relative z-10">
                      {pt === 'ALL' ? 'Semua Penggerak' : pt}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-500 tabular-nums">
              Menampilkan {filtered.length} dari {activeVehicles.length} varian
            </p>
          </div>
        </ScrollReveal>

        {/* Animated Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80">
            <p className="font-display text-lg font-bold text-[#06172F]">
              Tidak ditemukan kendaraan yang cocok
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Coba kata kunci lain atau reset filter pencarian Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setBrand('ALL');
                setPowertrain('ALL');
                setStatus('ALL');
                setQuery('');
              }}
              className="mt-4 px-5 py-2.5 rounded-lg bg-[#06172F] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((vehicle, idx) => (
                <motion.div
                  key={vehicle.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.05, 0.3),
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

        {/* Animated Sticky Compare Bar */}
        <AnimatePresence>
          {compareIds.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="fixed bottom-5 left-5 right-20 sm:right-auto z-30 bg-[#06172F] text-white rounded-xl px-4 py-3 shadow-xl border border-white/15 flex items-center gap-3"
            >
              <Scale className="w-4 h-4 text-[#7DB4FF] shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
                {compareIds.length}/2 dipilih
              </span>
              <button
                type="button"
                onClick={onOpenCompare}
                className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                Bandingkan
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={onClearCompare}
                aria-label="Hapus pilihan perbandingan"
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
