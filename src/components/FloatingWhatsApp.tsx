import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { SiteSettings, Vehicle } from '../types/showroom';

interface FloatingWhatsAppProps {
  settings: SiteSettings;
  activeVehicle?: Vehicle | null;
}

export function FloatingWhatsApp({ settings, activeVehicle }: FloatingWhatsAppProps) {
  const message = activeVehicle
    ? `Halo Satria, saya tertarik dengan ${activeVehicle.model} ${activeVehicle.variant}. Mohon informasi harga, promo, dan ketersediaannya.`
    : `Halo Satria, saya ingin berkonsultasi mengenai pembelian unit OMODA & JAECOO di ${settings.dealerName}.`;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-[#1677FF]/45 animate-wa-ring"
      />
      <motion.a
        href={buildWhatsAppUrl(settings.whatsappNumber, message)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Konsultasi via WhatsApp"
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="btn-sheen relative inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#1677FF] to-[#0755B8] text-white shadow-lg shadow-[#06172F]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1677FF]"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
          WhatsApp Satria
        </span>
      </motion.a>
    </div>
  );
}
