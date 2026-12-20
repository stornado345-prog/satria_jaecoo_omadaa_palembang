import { motion } from 'framer-motion';
import { AlertCircle, Calculator, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildWhatsAppUrl,
  calculateCreditSimulation,
  formatRupiah,
} from '../lib/formatters';
import type { SiteSettings, Vehicle } from '../types/showroom';
import { MagneticWrapper, ScrollReveal } from './motion/MotionPrimitives';

interface SimulationViewProps {
  vehicles: Vehicle[];
  settings: SiteSettings;
  initialVehicleId?: string;
}

const TENOR_OPTIONS = [12, 24, 36, 48, 60];

export function SimulationView({
  vehicles,
  settings,
  initialVehicleId,
}: SimulationViewProps) {
  const activeVehicles = useMemo(
    () => vehicles.filter((v) => v.isActive),
    [vehicles],
  );

  const uniqueModels = useMemo(
    () => Array.from(new Set(activeVehicles.map((v) => v.model))),
    [activeVehicles],
  );

  const initialVehicle =
    activeVehicles.find((v) => v.id === initialVehicleId) || activeVehicles[0];

  const [selectedModel, setSelectedModel] = useState<string>(
    initialVehicle?.model || uniqueModels[0] || '',
  );
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVehicle?.id || '',
  );
  const [priceOtr, setPriceOtr] = useState<number>(initialVehicle?.priceOtr || 369900000);
  const [dpPercent, setDpPercent] = useState<number>(20);
  const [tenorMonths, setTenorMonths] = useState<number>(60);
  const [annualRate, setAnnualRate] = useState<number>(4.5);

  const variantsForModel = useMemo(
    () => activeVehicles.filter((v) => v.model === selectedModel),
    [activeVehicles, selectedModel],
  );

  useEffect(() => {
    if (initialVehicleId) {
      const target = activeVehicles.find((v) => v.id === initialVehicleId);
      if (target) {
        setSelectedModel(target.model);
        setSelectedVariantId(target.id);
        setPriceOtr(target.priceOtr || 0);
      }
    }
  }, [initialVehicleId, activeVehicles]);

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    const firstVariant = activeVehicles.find((v) => v.model === model);
    if (firstVariant) {
      setSelectedVariantId(firstVariant.id);
      setPriceOtr(firstVariant.priceOtr || 0);
    }
  };

  const handleVariantChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    const target = activeVehicles.find((v) => v.id === variantId);
    if (target) {
      setPriceOtr(target.priceOtr || 0);
    }
  };

  const selectedVehicle = activeVehicles.find((v) => v.id === selectedVariantId);

  const result = useMemo(
    () => calculateCreditSimulation(priceOtr, dpPercent, tenorMonths, annualRate),
    [priceOtr, dpPercent, tenorMonths, annualRate],
  );

  const waMessage = `Halo Satria, saya telah mencoba Simulasi Kredit di website dengan rincian estimasi berikut:
- Model: ${selectedVehicle ? `${selectedVehicle.model} ${selectedVehicle.variant}` : selectedModel}
- Harga OTR: ${priceOtr > 0 ? formatRupiah(priceOtr) : 'Mohon info harga'}
- Uang Muka (DP ${dpPercent}%): ${formatRupiah(result.dpAmount)}
- Tenor: ${tenorMonths} bulan
- Estimasi Angsuran: ${formatRupiah(result.monthlyInstallment)}/bulan (asumsi bunga flat ${annualRate}%/tahun)

Mohon bantuan perhitungan kredit resmi dari leasing & promo terbarunya.`;

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal variant="fade-up" className="max-w-3xl mb-10">
          <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
            Simulasi Pembelian
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight">
            Kalkulator Simulasi Kredit Kendaraan
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Hitung estimasi uang muka (DP) dan cicilan bulanan secara otomatis berdasarkan model dan varian pilihan Anda.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls */}
          <ScrollReveal
            variant="slide-left"
            className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sim-model"
                  className="block text-xs font-semibold text-[#06172F] mb-2"
                >
                  Pilih Model Mobil
                </label>
                <select
                  id="sim-model"
                  value={selectedModel}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                >
                  {uniqueModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sim-variant"
                  className="block text-xs font-semibold text-[#06172F] mb-2"
                >
                  Pilih Varian
                </label>
                <select
                  id="sim-variant"
                  value={selectedVariantId}
                  onChange={(e) => handleVariantChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                >
                  {variantsForModel.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.variant} ({v.powertrain})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="sim-price"
                className="block text-xs font-semibold text-[#06172F] mb-2"
              >
                Harga Kendaraan OTR (Rp)
              </label>
              <input
                id="sim-price"
                type="number"
                min={0}
                step={1000000}
                value={priceOtr}
                onChange={(e) => setPriceOtr(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-base font-bold text-[#06172F] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
              />
              <p className="text-xs text-slate-500 mt-1">
                Harga terisi otomatis dari katalog dealer. Anda juga dapat menyesuaikan angka secara manual.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="sim-dp" className="text-xs font-semibold text-[#06172F]">
                  Uang Muka (DP)
                </label>
                <span className="text-sm font-bold text-[#0755B8] tabular-nums">
                  {dpPercent}% · {formatRupiah(result.dpAmount)}
                </span>
              </div>
              <input
                id="sim-dp"
                type="range"
                min={10}
                max={70}
                step={5}
                value={dpPercent}
                onChange={(e) => setDpPercent(Number(e.target.value))}
                className="w-full accent-[#1677FF]"
              />
              <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
                <span>10%</span>
                <span>25%</span>
                <span>40%</span>
                <span>55%</span>
                <span>70%</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#06172F] mb-2.5">
                Tenor Cicilan (Bulan)
              </p>
              <div className="grid grid-cols-5 gap-2">
                {TENOR_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTenorMonths(t)}
                    className={`relative py-2.5 rounded-lg text-xs sm:text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                      tenorMonths === t
                        ? 'text-white'
                        : 'bg-[#F3F6FA] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tenorMonths === t ? (
                      <motion.span
                        layoutId="sim-tenor-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 bg-[#06172F] rounded-lg"
                      />
                    ) : null}
                    <span className="relative z-10">{t} bln</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="sim-rate" className="text-xs font-semibold text-[#06172F]">
                  Asumsi Suku Bunga Flat (%/tahun)
                </label>
                <span className="text-sm font-bold text-[#06172F] tabular-nums">
                  {annualRate.toFixed(1)}%
                </span>
              </div>
              <input
                id="sim-rate"
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
                className="w-full accent-[#0755B8]"
              />
              <p className="text-xs text-slate-500 mt-1">
                Geser untuk menyesuaikan estimasi bunga sesuai program leasing pilihan Anda.
              </p>
            </div>
          </ScrollReveal>

          {/* Result Panel */}
          <ScrollReveal
            variant="slide-right"
            delay={0.1}
            className="lg:col-span-5 bg-[#06172F] text-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-6"
          >
            <div className="flex items-center gap-2 text-[#7DB4FF]">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wide">
                Ringkasan Estimasi
              </span>
            </div>

            <div>
              <p className="text-xs text-slate-300">Estimasi Angsuran per Bulan</p>
              <motion.p
                key={result.monthlyInstallment}
                initial={{ opacity: 0.4, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums mt-1 text-white"
              >
                {priceOtr > 0 ? formatRupiah(result.monthlyInstallment) : 'Rp 0'}
              </motion.p>
              <p className="text-xs text-slate-400 mt-1">
                Tenor {tenorMonths} bulan · Asumsi flat {annualRate.toFixed(1)}%/tahun
              </p>
            </div>

            <div className="border-t border-white/15 pt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-300">Kendaraan</span>
                <span className="font-semibold text-right">
                  {selectedVehicle
                    ? `${selectedVehicle.model} ${selectedVehicle.variant}`
                    : selectedModel}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-300">Harga OTR</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(result.otrPrice)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-300">Uang Muka ({dpPercent}%)</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(result.dpAmount)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-300">Pokok Pinjaman</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(result.loanPrincipal)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-300">Estimasi Total Bunga</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(result.totalInterest)}
                </span>
              </div>
            </div>

            <MagneticWrapper className="w-full" strength={0.14}>
              <a
                href={buildWhatsAppUrl(settings.whatsappNumber, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-sm font-semibold transition-all hover:shadow-[0_6px_22px_rgba(22,119,255,0.4)]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Konsultasikan Simulasi Saya
              </a>
            </MagneticWrapper>

            <div className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/10">
              <AlertCircle className="w-4 h-4 text-[#7DB4FF] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Catatan: Simulasi ini hanya estimasi awal dan bukan penawaran kredit resmi. Hasil final (termasuk biaya admin, asuransi, dan bunga) mengikuti persetujuan leasing serta ketentuan dealer.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
