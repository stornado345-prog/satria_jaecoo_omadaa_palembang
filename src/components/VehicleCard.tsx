import { motion } from 'framer-motion';
import { ArrowRight, Check, MessageCircle, Scale } from 'lucide-react';
import {
  buildVehicleWaMessage,
  buildWhatsAppUrl,
  formatRupiah,
  getStatusLabel,
  parseColorOption,
} from '../lib/formatters';
import type { SiteSettings, Vehicle } from '../types/showroom';
import { TiltCard } from './motion/MotionPrimitives';
import { SafeImage } from './SafeImage';

interface VehicleCardProps {
  vehicle: Vehicle;
  settings: SiteSettings;
  isCompared: boolean;
  onViewDetail: (vehicle: Vehicle) => void;
  onToggleCompare: (vehicleId: string) => void;
}

export function VehicleCard({
  vehicle,
  settings,
  isCompared,
  onViewDetail,
  onToggleCompare,
}: VehicleCardProps) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildVehicleWaMessage(vehicle, 'price'),
  );

  return (
    <TiltCard
      maxTilt={4}
      className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-[#1677FF]/45 shadow-sm hover:shadow-[0_20px_45px_-16px_rgba(6,23,47,0.2)] flex flex-col"
    >
      {/* Large uniform 4:3 visual */}
      <button
        type="button"
        data-cursor="image"
        onClick={() => onViewDetail(vehicle)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F6FA] block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1677FF]"
      >
        <SafeImage
          src={vehicle.heroImage}
          alt={`${vehicle.model} ${vehicle.variant}`}
          fallbackTitle={`${vehicle.model} ${vehicle.variant}`}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#06172F]/60 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-white/95">
          <span>
            {vehicle.powertrain}
            <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
            {getStatusLabel(vehicle.status)}
          </span>
        </div>
      </button>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-500">
            {vehicle.brand}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {vehicle.variant}
          </p>
          {vehicle.colors.length > 0 ? (
            <div className="flex items-center gap-1" aria-label="Pilihan warna tersedia">
              {vehicle.colors.slice(0, 3).map((c) => {
                const { name, hex } = parseColorOption(c);
                return (
                  <span
                    key={c}
                    title={name}
                    className="w-3 h-3 rounded-full border border-slate-300"
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>
          ) : null}
        </div>

        <h3 className="font-display text-xl font-bold text-[#06172F] group-hover:text-[#0755B8] transition-colors mt-1">
          {vehicle.model}
        </h3>

        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
          {vehicle.tagline || vehicle.description}
        </p>

        {/* Key highlight preview */}
        {vehicle.highlights.length > 0 ? (
          <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100 line-clamp-2 leading-relaxed">
            {vehicle.highlights[0]}
          </p>
        ) : null}

        {/* Price baseline aligned */}
        <div className="mt-auto pt-5">
          <p className="text-xs text-slate-500">{vehicle.priceDisplayNote || 'OTR Palembang'}</p>
          <p className="font-display text-xl font-extrabold text-[#06172F] tabular-nums mt-0.5 transition-transform duration-200 origin-left group-hover:scale-[1.02]">
            {vehicle.priceOtr > 0 ? formatRupiah(vehicle.priceOtr) : 'Hubungi Sales'}
          </p>

          <div className="mt-4 flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onViewDetail(vehicle)}
              className="group/btn flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#06172F] hover:bg-[#0755B8] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Lihat Detail
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
            <motion.a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.96 }}
              className="btn-sheen flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-gradient-to-r from-[#1677FF] to-[#0755B8] hover:from-[#2B85FF] hover:to-[#1677FF] text-white text-xs font-semibold transition-all hover:shadow-[0_4px_16px_rgba(22,119,255,0.35)] whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Tanya Harga
            </motion.a>
          </div>

          <button
            type="button"
            onClick={() => onToggleCompare(vehicle.id)}
            className={`mt-2.5 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              isCompared
                ? 'bg-[#1677FF]/12 text-[#0755B8]'
                : 'text-slate-500 hover:bg-[#F3F6FA] hover:text-[#06172F]'
            }`}
          >
            {isCompared ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Dipilih untuk Dibandingkan
              </>
            ) : (
              <>
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                Bandingkan Varian
              </>
            )}
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
