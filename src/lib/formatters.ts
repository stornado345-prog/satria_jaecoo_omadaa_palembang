import type { Vehicle } from '../types/showroom';

export function formatRupiah(amount: number): string {
  if (!amount || amount <= 0) {
    return 'Hubungi Sales';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '') || '6285764679505';
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildVehicleWaMessage(
  vehicle: Vehicle,
  action: 'price' | 'brochure' | 'credit' | 'testdrive' | 'booking',
): string {
  const label = `${vehicle.model}${vehicle.variant && vehicle.variant !== vehicle.model ? ` ${vehicle.variant}` : ''}`;
  switch (action) {
    case 'brochure':
      return `Halo Satria, saya ingin meminta brosur resmi dan spesifikasi lengkap ${label}. Mohon dikirimkan ya.`;
    case 'credit':
      return `Halo Satria, saya tertarik konsultasi simulasi kredit (DP & cicilan) untuk ${label}. Mohon informasi program pembiayaan terbarunya.`;
    case 'testdrive':
      return `Halo Satria, saya ingin menjadwalkan test drive ${label} di OMODA | JAECOO Veteran Palembang. Kapan jadwal yang tersedia?`;
    case 'booking':
      return `Halo Satria, saya siap melanjutkan pemesanan / booking kendaraan ${label}. Mohon panduan proses, stok warna, dan ketentuannya.`;
    case 'price':
    default:
      return `Halo Satria, saya tertarik dengan ${label}. Mohon informasi harga, promo, spesifikasi, dan cara pemesanannya.`;
  }
}

export function parseColorOption(raw: string): { name: string; hex: string } {
  const [name, hex] = raw.split('|');
  return {
    name: (name || 'Warna').trim(),
    hex: (hex || '#0755B8').trim(),
  };
}

export interface CreditResult {
  otrPrice: number;
  dpAmount: number;
  loanPrincipal: number;
  totalInterest: number;
  totalPayment: number;
  monthlyInstallment: number;
}

export function calculateCreditSimulation(
  otrPrice: number,
  dpPercent: number,
  tenorMonths: number,
  annualFlatRatePercent: number,
): CreditResult {
  const safeOtr = Math.max(0, otrPrice);
  const safeDpPct = Math.min(80, Math.max(10, dpPercent));
  const safeTenor = Math.max(12, tenorMonths);
  const safeRate = Math.max(0, annualFlatRatePercent);

  const dpAmount = Math.round(safeOtr * (safeDpPct / 100));
  const loanPrincipal = Math.max(0, safeOtr - dpAmount);
  const years = safeTenor / 12;
  const totalInterest = Math.round(loanPrincipal * (safeRate / 100) * years);
  const totalPayment = loanPrincipal + totalInterest;
  const monthlyInstallment = Math.round(totalPayment / safeTenor);

  return {
    otrPrice: safeOtr,
    dpAmount,
    loanPrincipal,
    totalInterest,
    totalPayment,
    monthlyInstallment,
  };
}

export function getStatusLabel(status: Vehicle['status']): string {
  switch (status) {
    case 'Available':
      return 'Tersedia';
    case 'Pre-Order':
      return 'Pre-Order';
    case 'Coming Soon':
      return 'Segera Hadir';
    case 'Contact for Price':
    default:
      return 'Hubungi Sales';
  }
}

export function getPowertrainLabel(powertrain: Vehicle['powertrain']): string {
  switch (powertrain) {
    case 'EV':
      return 'Full Electric (EV)';
    case 'PHEV':
      return 'Plug-in Hybrid (PHEV)';
    case 'ICE':
    default:
      return 'Mesin Bensin (ICE)';
  }
}
