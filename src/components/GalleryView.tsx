import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Instagram, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GalleryCategory, GalleryItem, SiteSettings } from '../types/showroom';
import { PREMIUM_EASE, ScrollReveal, TiltCard } from './motion/MotionPrimitives';
import { SafeImage } from './SafeImage';

interface GalleryViewProps {
  items: GalleryItem[];
  settings: SiteSettings;
}

const CATEGORIES: ('ALL' | GalleryCategory)[] = [
  'ALL',
  'Unit Kendaraan',
  'Showroom',
  'Penyerahan Unit',
  'Test Drive',
  'Edukasi & Video',
];

export function GalleryView({ items, settings }: GalleryViewProps) {
  const [category, setCategory] = useState<'ALL' | GalleryCategory>('ALL');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const activeItems = useMemo(
    () => items.filter((g) => g.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    [items],
  );

  const filtered = useMemo(() => {
    if (category === 'ALL') return activeItems;
    return activeItems.filter((item) => item.category === category);
  }, [activeItems, category]);

  return (
    <div className="bg-white min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal variant="fade-up" className="max-w-3xl mb-10">
          <p className="text-xs font-semibold text-[#0755B8] tracking-wide mb-2">
            Galeri & Dokumentasi
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#06172F] tracking-tight">
            Unit, Showroom & Aktivitas
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Jelajahi visual lini OMODA dan JAECOO, suasana showroom, serta dokumentasi penyerahan unit dan edukasi otomotif bersama {settings.consultantName}.
          </p>
        </ScrollReveal>

        {/* Animated Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                category === cat ? 'text-white' : 'bg-[#F3F6FA] text-slate-700 hover:bg-slate-200'
              }`}
            >
              {category === cat ? (
                <motion.span
                  layoutId="gallery-cat-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  className="absolute inset-0 bg-[#06172F] rounded-lg"
                />
              ) : null}
              <span className="relative z-10">{cat === 'ALL' ? 'Semua' : cat}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#F3F6FA] rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-bold text-[#06172F]">
              Belum ada dokumentasi pada kategori ini
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Kunjungi Instagram atau TikTok resmi untuk melihat update terbaru.
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.05, 0.25),
                    ease: PREMIUM_EASE,
                  }}
                >
                  <TiltCard
                    maxTilt={3.5}
                    className="group bg-[#F3F6FA] rounded-2xl overflow-hidden border border-slate-200/70 hover:border-[#1677FF]/45 hover:shadow-lg flex flex-col"
                  >
                    <button
                      type="button"
                      data-cursor="image"
                      onClick={() => setLightboxItem(item)}
                      className="aspect-[4/3] w-full overflow-hidden bg-slate-200 cursor-pointer block"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    </button>
                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-xs font-medium text-[#0755B8]">{item.category}</p>
                      <h2 className="font-display text-lg font-bold text-[#06172F] mt-1 group-hover:text-[#0755B8] transition-colors">
                        {item.title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed flex-1">
                        {item.caption}
                      </p>
                      {item.externalUrl ? (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0755B8] hover:text-[#1677FF] transition-colors link-underline self-start"
                        >
                          Lihat Konten Asli
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Follow My Automotive Journey */}
        <ScrollReveal
          variant="fade-up"
          delay={0.1}
          className="mt-16 rounded-2xl bg-[#06172F] text-white p-8 sm:p-12 shadow-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#7DB4FF] tracking-wide mb-2">
                Social Media Resmi
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                Follow My Automotive Journey
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Ikuti akun resmi Instagram dan TikTok saya untuk melihat review unit terbaru, video edukasi kendaraan listrik & hybrid, jadwal test drive, serta momen serah terima konsumen di Palembang.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <motion.a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 4 }}
                className="btn-sheen inline-flex items-center justify-between gap-4 px-5 py-4 rounded-xl bg-white/10 hover:bg-[#1677FF] border border-white/15 transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <Instagram className="w-5 h-5" aria-hidden="true" />
                  <span className="text-left">
                    <span className="block text-sm font-bold">Instagram</span>
                    <span className="block text-xs text-slate-300">
                      {settings.instagramHandle}
                    </span>
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </motion.a>

              <motion.a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 4 }}
                className="btn-sheen inline-flex items-center justify-between gap-4 px-5 py-4 rounded-xl bg-white/10 hover:bg-[#1677FF] border border-white/15 transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <svg
                    className="w-5 h-5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span className="text-left">
                    <span className="block text-sm font-bold">TikTok</span>
                    <span className="block text-xs text-slate-300">
                      {settings.tiktokHandle}
                    </span>
                  </span>
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </motion.a>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Animated Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[#06172F]/90 backdrop-blur-sm flex items-center justify-center p-5"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: PREMIUM_EASE }}
              className="max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative bg-[#06172F]">
                <SafeImage
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  fallbackTitle={lightboxItem.title}
                  className="w-full max-h-[70vh] object-contain mx-auto"
                />
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Tutup pratinjau"
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#06172F]/80 text-white hover:bg-[#1677FF] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold text-[#0755B8]">
                  {lightboxItem.category}
                </p>
                <h3 className="font-display text-xl font-bold text-[#06172F] mt-1">
                  {lightboxItem.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">{lightboxItem.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
