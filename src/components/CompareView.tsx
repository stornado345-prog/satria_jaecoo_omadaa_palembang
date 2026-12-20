import { motion } from 'framer-motion';
import { ArrowLeftRight, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  buildWhatsAppUrl,
  formatRupiah,
  getPowertrainLabel,
  getStatusLabel,
} from '../lib/formatters';
import type { SiteSettings, Vehicle } from '../types/showroom';
import { MagneticWrapper, PREMIUM_EASE, ScrollReveal } from './motion/MotionPrimitives';
import { SafeImage } from './SafeImage';

interface CompareViewProps {
  vehicles: Vehicle[];
  settings: SiteSettings;
  initialIds: string[];
  onViewDetail: (vehicle: Vehicle) => void;
}

export function CompareView({
  vehicles,
  settings,
  initialIds,
  onViewDetail,
}: CompareViewProps) {
  const activeVehicles = vehicles.filter((v) => v.isActive);
  const [leftId, setLeftId] = useState<string>(
    initialIds[0] || activeVehicles[0]?.id || '',
  );
  const [rightId, setRightId] = useState<string>(
    initialIds[1] ||
      activeVehicles.find((v) => v.id !== (initialIds[0] || activeVehicles[0]?.id))?.id ||
      activeVehicles[0]?.id ||
      '',
  );

  useEffect(() => {
    if (initialIds[0]) setLeftId(initialIds[0]);
    if (initialIds[1]) setRightId(initialIds[1]);
  }, [initialIds]);

  const left = activeVehicles.find((v) => v.id === leftId) || activeVehicles[0];
  const right =
    activeVehicles.find((v) => v.id === rightId) || activeVehicles[1] || activeVehicles[0];

  if (!left || !right) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-20 text-center">
        <p className="font-display text-xl font-bold text-[#06172F]">
          Data kendaraan belum tersedia untuk dibandingkan.
        </p>
      </div>
    );
  }

  const rows = [
    { label: 'Brand', a: left.brand, b: right.brand },
    { label: 'Varian', a: left.variant, b: right.variant },
    {
      label: 'Penggerak',
      a: getPowertrainLabel(left.powertrain),
      b: getPowertrainLabel(right.powertrain),
    },
    { label: 'Status', a: getStatusLabel(left.status), b: getStatusLabel(right.status) },
    {
      label: 'Harga OTR',
      a: left.priceOtr > 0 ? formatRupiah(left.priceOtr) : 'Hubungi Sales',
      b: right.priceOtr > 0 ? formatRupiah(right.priceOtr) : 'Hubungi Sales',
      bold: true,
    },
    { label: 'Baterai & Jarak Tempuh', a: left.specsBattery, b: right.specsBattery },
    { label: 'Tenaga & Performa', a: left.specsPower, b: right.specsPower },
    { label: 'Pengisian Daya / V2L', a: left.specsCharging, b: right.specsCharging },
    { label: 'Mesin / Sistem', a: left.specsEngine, b: right.specsEngine },
    { label: 'Fitur ADAS', a: left.specsAdas, b: right.specsAdas },
    { label: 'Teknologi Keselamatan', a: left.specsSafety, b: right.specsSafety },
    { label: 'Sasis & Desain', a: left.specsChassis, b: right.specsChassis },
    { label: 'Profil Pengguna Ideal', a: left.idealFor, b: right.idealFor },
  ];

  const swap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  const compareWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Halo Satria, saya sedang membandingkan ${left.model} ${left.variant} dengan ${right.model} ${right.variant}. Mohon rekomendasi mana yang paling sesuai beserta perbedaan fitur dan promo terbarunya.`,
  );

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal
          variant="fade-up"
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
        >
          <div>
            <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
              Perbandingan Kendaraan
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight">
              Bandingkan Dua Model Sekaligus
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Pilih dua varian OMODA atau JAECOO untuk membandingkan harga OTR dan spesifikasi secara berdampingan.
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={swap}
            className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-sm font-semibold text-[#06172F] transition-colors self-start cursor-pointer"
          >
            <ArrowLeftRight
              className="w-4 h-4 text-[#0755B8] transition-transform duration-300 group-hover:rotate-180"
              aria-hidden="true"
            />
            Tukar Posisi
          </motion.button>
        </ScrollReveal>

        <ScrollReveal
          variant="scale-in"
          className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {[
              { side: 'left', value: leftId, setter: setLeftId, vehicle: left },
              { side: 'right', value: rightId, setter: setRightId, vehicle: right },
            ].map((slot) => (
              <div key={slot.side} className="p-6 space-y-4">
                <select
                  aria-label={
                    slot.side === 'left'
                      ? 'Pilih kendaraan pertama'
                      : 'Pilih kendaraan kedua'
                  }
                  value={slot.value}
                  onChange={(e) => slot.setter(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-[#F3F6FA] text-sm font-semibold text-[#06172F] focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                >
                  {activeVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} · {v.model} ({v.variant})
                    </option>
                  ))}
                </select>
                <div
                  data-cursor="image"
                  onClick={() => onViewDetail(slot.vehicle)}
                  className="group aspect-[16/10] rounded-xl overflow-hidden bg-[#F3F6FA] cursor-pointer"
                >
                  <motion.div
                    key={slot.vehicle.id}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: PREMIUM_EASE }}
                    className="w-full h-full"
                  >
                    <SafeImage
                      src={slot.vehicle.heroImage}
                      alt={`${slot.vehicle.model} ${slot.vehicle.variant}`}
                      fallbackTitle={slot.vehicle.model}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </motion.div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#06172F]">
                      {slot.vehicle.model}
                    </h2>
                    <p className="text-xs text-slate-500">{slot.vehicle.variant}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewDetail(slot.vehicle)}
                    className="text-xs font-semibold text-[#0755B8] hover:text-[#1677FF] cursor-pointer link-underline whitespace-nowrap"
                  >
                    Lihat Detail
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-200">
                {rows.map((row, idx) => (
                  <motion.tr
                    key={row.label}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ delay: idx * 0.025, duration: 0.3, ease: PREMIUM_EASE }}
                    className="hover:bg-[#F3F6FA]/70 transition-colors"
                  >
                    <th className="w-1/4 py-4 px-5 text-left font-semibold text-[#06172F] align-top bg-[#F3F6FA]/50">
                      {row.label}
                    </th>
                    <td
                      className={`w-[37.5%] py-4 px-5 align-top ${
                        row.bold
                          ? 'font-display text-base font-extrabold text-[#06172F] tabular-nums'
                          : 'text-slate-700'
                      }`}
                    >
                      {row.a || 'Hubungi Sales untuk Informasi Terbaru'}
                    </td>
                    <td
                      className={`w-[37.5%] py-4 px-5 align-top border-l border-slate-100 ${
                        row.bold
                          ? 'font-display text-base font-extrabold text-[#06172F] tabular-nums'
                          : 'text-slate-700'
                      }`}
                    >
                      {row.b || 'Hubungi Sales untuk Informasi Terbaru'}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        <ScrollReveal
          variant="fade-up"
          delay={0.1}
          className="mt-8 bg-[#06172F] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg"
        >
          <div>
            <p className="font-display text-lg font-bold">
              Masih bingung memilih antara {left.model} dan {right.model}?
            </p>
            <p className="text-sm text-slate-300 mt-1">
              Konsultasikan kebutuhan harian, rute perjalanan, dan anggaran Anda bersama {settings.consultantName}.
            </p>
          </div>
          <MagneticWrapper strength={0.2}>
            <a
              href={compareWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sheen inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] text-white text-sm font-semibold transition-all hover:shadow-[0_0_20px_rgba(22,119,255,0.4)] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Tanya Rekomendasi
            </a>
          </MagneticWrapper>
        </ScrollReveal>
      </div>
    </div>
  );
}
