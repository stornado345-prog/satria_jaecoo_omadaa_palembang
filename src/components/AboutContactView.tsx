import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { buildWhatsAppUrl } from '../lib/formatters';
import type { SiteSettings, Vehicle } from '../types/showroom';
import { MagneticWrapper, PREMIUM_EASE, ScrollReveal } from './motion/MotionPrimitives';
import { SafeImage } from './SafeImage';

interface AboutContactViewProps {
  mode: 'tentang' | 'kontak';
  settings: SiteSettings;
  vehicles: Vehicle[];
}

export function AboutContactView({
  mode,
  settings,
  vehicles,
}: AboutContactViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [modelInterest, setModelInterest] = useState(
    vehicles[0] ? `${vehicles[0].model} ${vehicles[0].variant}` : 'OMODA / JAECOO',
  );
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Mohon masukkan nama Anda.');
      return;
    }
    if (!phone.trim() || phone.replace(/[^0-9]/g, '').length < 9) {
      setErrorMsg('Mohon masukkan nomor WhatsApp atau telepon yang valid.');
      return;
    }
    setErrorMsg('');

    const message = `Halo Satria, saya ${name.trim()} (${phone.trim()}).
Saya tertarik dengan: ${modelInterest}.
${notes.trim() ? `Catatan: ${notes.trim()}` : 'Mohon informasi harga OTR, promo terbaru, dan jadwal konsultasi.'}`;

    setSubmittedUrl(buildWhatsAppUrl(settings.whatsappNumber, message));
  };

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
        {/* Profile Block */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <ScrollReveal variant="blur-clear" className="lg:col-span-5">
            <div className="group aspect-[4/5] max-w-md mx-auto rounded-2xl overflow-hidden bg-gradient-to-b from-[#0755B8] to-[#06172F] shadow-xl flex items-end justify-center px-4 pt-6 border border-[#1677FF]/20">
              <SafeImage
                src={settings.portraitUrl}
                alt={`${settings.consultantName} — ${settings.consultantTitle}`}
                fallbackTitle={settings.consultantName}
                className="w-full h-full object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right" delay={0.1} className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
              {mode === 'tentang' ? 'Tentang Sales Consultant' : 'Hubungi Konsultan Resmi'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight">
              {mode === 'tentang'
                ? 'Kenali Sales Consultant Anda'
                : 'Konsultasi & Lokasi Showroom'}
            </h1>
            <p className="mt-2 text-sm font-semibold text-slate-700">
              {settings.consultantName} · {settings.consultantTitle} · {settings.dealerName}
            </p>
            <div className="mt-5 space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.aboutBio.split('\n\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 hover:border-[#1677FF]/40 transition-colors">
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0755B8]" aria-hidden="true" />
                  WhatsApp Langsung
                </p>
                <p className="font-display font-bold text-[#06172F] mt-1 tabular-nums">
                  {settings.whatsappDisplay}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200/80 hover:border-[#1677FF]/40 transition-colors">
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0755B8]" aria-hidden="true" />
                  Dealer Resmi
                </p>
                <p className="font-semibold text-[#06172F] mt-1">
                  {settings.dealerName}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <MagneticWrapper strength={0.18}>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `Halo Satria, saya ingin berkonsultasi mengenai kendaraan OMODA & JAECOO di ${settings.dealerName}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Chat WhatsApp
                </a>
              </MagneticWrapper>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-sm font-semibold transition-all hover:-translate-y-0.5"
              >
                <Instagram className="w-4 h-4 text-[#0755B8]" aria-hidden="true" />
                {settings.instagramHandle}
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#06172F] text-sm font-semibold transition-all hover:-translate-y-0.5"
              >
                TikTok {settings.tiktokHandle}
                <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>
        </section>

        {/* Inquiry Form + Showroom Map */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <ScrollReveal
            variant="slide-left"
            className="lg:col-span-6 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm"
          >
            <h2 className="font-display text-2xl font-bold text-[#06172F]">
              Kirim Permintaan Konsultasi
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Isi formulir singkat ini untuk menyiapkan pesan konsultasi terstruktur langsung ke WhatsApp {settings.consultantName}.
            </p>

            <AnimatePresence mode="wait">
              {submittedUrl ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: PREMIUM_EASE }}
                  className="mt-6 rounded-xl bg-[#F3F6FA] p-6 text-center space-y-4"
                >
                  <CheckCircle2 className="w-10 h-10 text-[#1677FF] mx-auto" />
                  <div>
                    <p className="font-display text-lg font-bold text-[#06172F]">
                      Pesan Siap Dikirim ke WhatsApp
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Klik tombol di bawah untuk langsung terhubung dengan {settings.consultantName}.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <MagneticWrapper>
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        Buka WhatsApp Sekarang
                      </a>
                    </MagneticWrapper>
                    <button
                      type="button"
                      onClick={() => setSubmittedUrl('')}
                      className="px-4 py-3 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-white cursor-pointer"
                    >
                      Ubah Pesan
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-4"
                  noValidate
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#06172F] mb-1.5"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-[#06172F] mb-1.5"
                    >
                      Nomor WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Contoh: 0812-xxxx-xxxx"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-model"
                      className="block text-xs font-semibold text-[#06172F] mb-1.5"
                    >
                      Unit yang Diminati
                    </label>
                    <select
                      id="contact-model"
                      value={modelInterest}
                      onChange={(e) => setModelInterest(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                    >
                      {vehicles.map((v) => {
                        const label = `${v.model} ${v.variant}`;
                        return (
                          <option key={v.id} value={label}>
                            {label}
                          </option>
                        );
                      })}
                      <option value="Konsultasi Umum OMODA / JAECOO">
                        Konsultasi Umum OMODA / JAECOO
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-notes"
                      className="block text-xs font-semibold text-[#06172F] mb-1.5"
                    >
                      Kebutuhan / Pertanyaan (Opsional)
                    </label>
                    <textarea
                      id="contact-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Misal: tanya DP, jadwal test drive, atau tukar tambah..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                    />
                  </div>

                  {errorMsg ? (
                    <p className="text-xs font-medium text-red-600">{errorMsg}</p>
                  ) : null}

                  <MagneticWrapper className="w-full" strength={0.12}>
                    <button
                      type="submit"
                      className="btn-sheen w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#06172F] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      Siapkan Pesan WhatsApp
                    </button>
                  </MagneticWrapper>
                </motion.form>
              )}
            </AnimatePresence>
          </ScrollReveal>

          <ScrollReveal
            variant="slide-right"
            delay={0.1}
            className="lg:col-span-6 bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm flex flex-col"
          >
            <div className="p-6 border-b border-slate-100">
              <h2 className="font-display text-xl font-bold text-[#06172F]">
                Lokasi Showroom Resmi
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#1677FF] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{settings.address}</span>
              </p>
              <MagneticWrapper className="mt-4" strength={0.18}>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-xs font-semibold transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  Petunjuk Arah Showroom
                </a>
              </MagneticWrapper>
            </div>
            <div className="flex-1 min-h-[300px] bg-[#F3F6FA]">
              <iframe
                title="Peta Lokasi OMODA JAECOO Veteran Palembang"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full min-h-[300px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </ScrollReveal>
        </section>
      </div>
    </div>
  );
}
