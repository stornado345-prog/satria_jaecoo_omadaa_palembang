import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Database,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ASSETS, HUBUNGI_SALES_TEXT } from '../data/seedCatalog';
import { formatRupiah, getStatusLabel } from '../lib/formatters';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdminUser,
  removeGalleryItem,
  removePromo,
  removeVehicle,
  saveGalleryItem,
  savePromo,
  saveSiteSettings,
  saveVehicle,
  seedInitialDatabase,
} from '../lib/showroomStore';
import type {
  Brand,
  GalleryCategory,
  GalleryItem,
  Powertrain,
  Promo,
  SiteSettings,
  Vehicle,
  VehicleStatus,
} from '../types/showroom';

interface AdminDashboardProps {
  vehicles: Vehicle[];
  promos: Promo[];
  gallery: GalleryItem[];
  settings: SiteSettings;
  dataSource: 'firestore' | 'seed';
  onRefresh: () => Promise<void>;
}

type AdminTab = 'vehicles' | 'promos' | 'gallery' | 'settings';

function createBlankVehicle(nextOrder: number): Vehicle {
  return {
    id: `unit-${Date.now()}`,
    brand: 'JAECOO',
    model: '',
    variant: '',
    powertrain: 'EV',
    tagline: '',
    description: '',
    priceOtr: 0,
    priceDisplayNote: 'OTR Palembang',
    status: 'Contact for Price',
    isActive: true,
    isFeatured: false,
    heroImage: ASSETS.jaecooJ5Ev,
    galleryImages: [ASSETS.jaecooJ5Ev],
    interiorImages: [ASSETS.suvInterior],
    colors: [],
    highlights: [],
    specsBattery: HUBUNGI_SALES_TEXT,
    specsPower: HUBUNGI_SALES_TEXT,
    specsCharging: HUBUNGI_SALES_TEXT,
    specsAdas: HUBUNGI_SALES_TEXT,
    specsChassis: HUBUNGI_SALES_TEXT,
    specsSafety: HUBUNGI_SALES_TEXT,
    specsEngine: HUBUNGI_SALES_TEXT,
    idealFor: '',
    sortOrder: nextOrder,
  };
}

function createBlankPromo(nextOrder: number): Promo {
  return {
    id: `promo-${Date.now()}`,
    title: '',
    subtitle: '',
    description: '',
    benefitTag: 'Promo Spesial',
    modelRef: '',
    dpInfo: 'Hubungi Sales untuk informasi DP terbaru',
    installmentInfo: 'Tersedia simulasi kredit',
    validUntil: 'Selama periode promo berlangsung',
    isActive: true,
    isExpired: false,
    bannerImage: ASSETS.jaecooJ5Ev,
    ctaLabel: 'Cek Promo Sekarang',
    whatsappTemplate: '',
    sortOrder: nextOrder,
  };
}

function createBlankGallery(nextOrder: number): GalleryItem {
  return {
    id: `gal-${Date.now()}`,
    title: '',
    category: 'Unit Kendaraan',
    caption: '',
    imageUrl: ASSETS.heroShowroom,
    externalUrl: '',
    isActive: true,
    sortOrder: nextOrder,
  };
}

export function AdminDashboard({
  vehicles,
  promos,
  gallery,
  settings,
  dataSource,
  onRefresh,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<AdminTab>('vehicles');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Edit modals state
  const [editingVehicle, setEditingVehicle] = useState<{ data: Vehicle; isNew: boolean } | null>(
    null,
  );
  const [editingPromo, setEditingPromo] = useState<{ data: Promo; isNew: boolean } | null>(null);
  const [editingGallery, setEditingGallery] = useState<{
    data: GalleryItem;
    isNew: boolean;
  } | null>(null);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const ok = await checkIsAdminUser();
        setIsAdmin(ok);
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const handleSignIn = async () => {
    try {
      setBusy(true);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      showNotice(
        'err',
        err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    try {
      setBusy(true);
      await seedInitialDatabase();
      await onRefresh();
      showNotice('ok', 'Data awal showroom berhasil disimpan ke database Firestore.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal memuat data awal.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVehicle = async () => {
    if (!editingVehicle) return;
    if (!editingVehicle.data.model.trim() || !editingVehicle.data.variant.trim()) {
      showNotice('err', 'Nama model dan varian wajib diisi.');
      return;
    }
    try {
      setBusy(true);
      await saveVehicle(editingVehicle.data, editingVehicle.isNew);
      setEditingVehicle(null);
      await onRefresh();
      showNotice('ok', 'Data kendaraan berhasil diperbarui.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menyimpan kendaraan.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    try {
      setBusy(true);
      await removeVehicle(id);
      setConfirmDeleteId(null);
      await onRefresh();
      showNotice('ok', 'Unit kendaraan berhasil dihapus.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menghapus kendaraan.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePromo = async () => {
    if (!editingPromo) return;
    if (!editingPromo.data.title.trim()) {
      showNotice('err', 'Judul promo wajib diisi.');
      return;
    }
    try {
      setBusy(true);
      await savePromo(editingPromo.data, editingPromo.isNew);
      setEditingPromo(null);
      await onRefresh();
      showNotice('ok', 'Promo berhasil disimpan.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menyimpan promo.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePromo = async (id: string) => {
    try {
      setBusy(true);
      await removePromo(id);
      setConfirmDeleteId(null);
      await onRefresh();
      showNotice('ok', 'Promo berhasil dihapus.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menghapus promo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGallery = async () => {
    if (!editingGallery) return;
    if (!editingGallery.data.title.trim()) {
      showNotice('err', 'Judul item galeri wajib diisi.');
      return;
    }
    try {
      setBusy(true);
      await saveGalleryItem(editingGallery.data, editingGallery.isNew);
      setEditingGallery(null);
      await onRefresh();
      showNotice('ok', 'Item galeri berhasil disimpan.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menyimpan galeri.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    try {
      setBusy(true);
      await removeGalleryItem(id);
      setConfirmDeleteId(null);
      await onRefresh();
      showNotice('ok', 'Item galeri berhasil dihapus.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menghapus item galeri.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setBusy(true);
      await saveSiteSettings(draftSettings);
      await onRefresh();
      showNotice('ok', 'Profil dan informasi kontak berhasil diperbarui.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#F3F6FA]">
        <p className="text-sm text-slate-600">Memeriksa sesi admin...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F3F6FA] px-5 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#06172F] text-white flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#06172F]">
              Admin Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Masuk dengan akun Google admin resmi untuk mengelola katalog kendaraan, harga OTR, promo, galeri, dan informasi kontak showroom.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleSignIn}
            className="w-full py-3 px-5 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Menghubungkan...' : 'Masuk dengan Google'}
          </button>
          {notice ? (
            <p className="text-xs font-medium text-red-600">{notice.text}</p>
          ) : null}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F3F6FA] px-5 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-[#06172F]">
            Akses Admin Terbatas
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Akun <strong>{user.email}</strong> tidak terdaftar sebagai administrator showroom ini.
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#06172F] text-white text-sm font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F3F6FA] min-h-[80vh] py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#06172F]">
              Dashboard Pengelolaan Showroom
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Masuk sebagai {user.email} · Sumber data aktif:{' '}
              <strong className="text-[#0755B8]">
                {dataSource === 'firestore' ? 'Firestore Database' : 'Katalog Awal (Belum disinkronkan)'}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {dataSource === 'seed' ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleSeed}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                Simpan Data Awal ke Database
              </button>
            ) : null}
            <button
              type="button"
              disabled={busy}
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#06172F] hover:border-[#1677FF] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06172F] text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>

        {notice ? (
          <div
            className={`mt-5 rounded-lg px-4 py-3 text-sm font-medium ${
              notice.type === 'ok'
                ? 'bg-blue-50 text-[#0755B8] border border-blue-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {notice.text}
          </div>
        ) : null}

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'vehicles' as AdminTab, label: `Kendaraan (${vehicles.length})` },
            { id: 'promos' as AdminTab, label: `Promo & Banner (${promos.length})` },
            { id: 'gallery' as AdminTab, label: `Galeri (${gallery.length})` },
            { id: 'settings' as AdminTab, label: 'Profil & Kontak' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setConfirmDeleteId(null);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#06172F] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1677FF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* VEHICLES TAB */}
        {tab === 'vehicles' ? (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-5 flex items-center justify-between border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#06172F]">
                Daftar Model & Varian
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingVehicle({
                    data: createBlankVehicle(vehicles.length + 1),
                    isNew: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Unit
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F3F6FA] text-left text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="py-3 px-4">Model / Varian</th>
                    <th className="py-3 px-4">Tipe</th>
                    <th className="py-3 px-4">Harga OTR</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Aktif</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vehicles.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F3F6FA]/60">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#06172F]">{v.model}</p>
                        <p className="text-xs text-slate-500">
                          {v.brand} · {v.variant}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">{v.powertrain}</td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums text-[#06172F]">
                        {formatRupiah(v.priceOtr)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {getStatusLabel(v.status)}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {v.isActive ? 'Aktif' : 'Nonaktif'}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setEditingVehicle({ data: { ...v }, isNew: false })}
                          className="text-xs font-semibold text-[#0755B8] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === v.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteVehicle(v.id)}
                            className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                          >
                            Konfirmasi Hapus
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(v.id)}
                            className="text-xs font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Hapus ${v.model} ${v.variant}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* PROMOS TAB */}
        {tab === 'promos' ? (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-5 flex items-center justify-between border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#06172F]">
                Kelola Promo & Banner
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingPromo({
                    data: createBlankPromo(promos.length + 1),
                    isNew: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Promo
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {promos.map((p) => (
                <div
                  key={p.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#0755B8] font-medium">
                      {p.benefitTag} · {p.isExpired ? 'Kedaluwarsa' : p.isActive ? 'Aktif' : 'Nonaktif'}
                    </p>
                    <p className="font-display font-bold text-[#06172F] mt-0.5">{p.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{p.validUntil}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingPromo({ data: { ...p }, isNew: false })}
                      className="text-xs font-semibold text-[#0755B8] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteId === p.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeletePromo(p.id)}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Konfirmasi Hapus
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="text-xs font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* GALLERY TAB */}
        {tab === 'gallery' ? (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-5 flex items-center justify-between border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-[#06172F]">
                Kelola Galeri Showroom
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingGallery({
                    data: createBlankGallery(gallery.length + 1),
                    isNew: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Foto/Konten
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#0755B8] font-medium">
                      {g.category} · {g.isActive ? 'Tampil' : 'Disembunyikan'}
                    </p>
                    <p className="font-display font-bold text-[#06172F] mt-0.5">{g.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{g.caption}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingGallery({ data: { ...g }, isNew: false })}
                      className="text-xs font-semibold text-[#0755B8] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteId === g.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(g.id)}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Konfirmasi Hapus
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(g.id)}
                        className="text-xs font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* SETTINGS TAB */}
        {tab === 'settings' ? (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="font-display text-lg font-bold text-[#06172F]">
              Informasi Profil, Kontak & Hero
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {[
                { key: 'consultantName' as const, label: 'Nama Konsultan' },
                { key: 'consultantTitle' as const, label: 'Jabatan' },
                { key: 'dealerName' as const, label: 'Nama Dealer' },
                { key: 'dealerGroup' as const, label: 'Grup Dealer' },
                { key: 'whatsappDisplay' as const, label: 'Nomor WhatsApp (Tampilan)' },
                { key: 'whatsappNumber' as const, label: 'Nomor WhatsApp (Angka, 628...)' },
                { key: 'instagramHandle' as const, label: 'Username Instagram' },
                { key: 'instagramUrl' as const, label: 'Link Instagram' },
                { key: 'tiktokHandle' as const, label: 'Username TikTok' },
                { key: 'tiktokUrl' as const, label: 'Link TikTok' },
                { key: 'portraitUrl' as const, label: 'URL Foto Profil' },
                { key: 'heroBackdropUrl' as const, label: 'URL Background Hero' },
                { key: 'mapsUrl' as const, label: 'Link Google Maps' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={draftSettings[field.key]}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                  />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Showroom
                </label>
                <input
                  type="text"
                  value={draftSettings.address}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, address: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Headline Hero
                </label>
                <input
                  type="text"
                  value={draftSettings.heroHeadline}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, heroHeadline: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Subheadline Hero
                </label>
                <textarea
                  rows={2}
                  value={draftSettings.heroSubheadline}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, heroSubheadline: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Profil (Tentang Saya)
                </label>
                <textarea
                  rows={4}
                  value={draftSettings.aboutBio}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, aboutBio: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1677FF]"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleSaveSettings}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1677FF] hover:bg-[#0755B8] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              Simpan Perubahan
            </button>
          </div>
        ) : null}
      </div>

      {/* VEHICLE EDIT MODAL */}
      {editingVehicle ? (
        <div className="fixed inset-0 z-50 bg-[#06172F]/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#06172F]">
                {editingVehicle.isNew ? 'Tambah Kendaraan' : 'Edit Kendaraan'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="p-1.5 text-slate-500 hover:text-[#06172F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs font-semibold text-slate-700">Brand</label>
                <select
                  value={editingVehicle.data.brand}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, brand: e.target.value as Brand },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="OMODA">OMODA</option>
                  <option value="JAECOO">JAECOO</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Tipe Penggerak</label>
                <select
                  value={editingVehicle.data.powertrain}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: {
                        ...editingVehicle.data,
                        powertrain: e.target.value as Powertrain,
                      },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="EV">EV</option>
                  <option value="PHEV">PHEV</option>
                  <option value="ICE">ICE</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Nama Model</label>
                <input
                  type="text"
                  value={editingVehicle.data.model}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, model: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Nama Varian</label>
                <input
                  type="text"
                  value={editingVehicle.data.variant}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, variant: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Harga OTR (Rp)</label>
                <input
                  type="number"
                  value={editingVehicle.data.priceOtr}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, priceOtr: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Status</label>
                <select
                  value={editingVehicle.data.status}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: {
                        ...editingVehicle.data,
                        status: e.target.value as VehicleStatus,
                      },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="Available">Available</option>
                  <option value="Pre-Order">Pre-Order</option>
                  <option value="Coming Soon">Coming Soon</option>
                  <option value="Contact for Price">Contact for Price</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">URL Foto Utama</label>
                <input
                  type="text"
                  value={editingVehicle.data.heroImage}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: {
                        ...editingVehicle.data,
                        heroImage: e.target.value,
                        galleryImages: [e.target.value],
                      },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Deskripsi</label>
                <textarea
                  rows={2}
                  value={editingVehicle.data.description}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, description: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">
                  Keunggulan Utama (1 baris per poin)
                </label>
                <textarea
                  rows={3}
                  value={editingVehicle.data.highlights.join('\n')}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: {
                        ...editingVehicle.data,
                        highlights: e.target.value.split('\n'),
                      },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Baterai & Jarak</label>
                <input
                  type="text"
                  value={editingVehicle.data.specsBattery}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, specsBattery: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Tenaga & Torsi</label>
                <input
                  type="text"
                  value={editingVehicle.data.specsPower}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, specsPower: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Charging & V2L</label>
                <input
                  type="text"
                  value={editingVehicle.data.specsCharging}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, specsCharging: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">ADAS</label>
                <input
                  type="text"
                  value={editingVehicle.data.specsAdas}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      data: { ...editingVehicle.data, specsAdas: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingVehicle.data.isActive}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        data: { ...editingVehicle.data, isActive: e.target.checked },
                      })
                    }
                  />
                  Tampilkan di Katalog
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingVehicle.data.isFeatured}
                    onChange={(e) =>
                      setEditingVehicle({
                        ...editingVehicle,
                        data: { ...editingVehicle.data, isFeatured: e.target.checked },
                      })
                    }
                  />
                  Unggulan
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveVehicle}
                className="px-5 py-2 rounded-lg bg-[#1677FF] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                Simpan Unit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* PROMO EDIT MODAL */}
      {editingPromo ? (
        <div className="fixed inset-0 z-50 bg-[#06172F]/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#06172F]">
                {editingPromo.isNew ? 'Tambah Promo' : 'Edit Promo'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPromo(null)}
                className="p-1.5 text-slate-500 hover:text-[#06172F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                type="text"
                placeholder="Judul Promo"
                value={editingPromo.data.title}
                onChange={(e) =>
                  setEditingPromo({
                    ...editingPromo,
                    data: { ...editingPromo.data, title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                placeholder="Subjudul"
                value={editingPromo.data.subtitle}
                onChange={(e) =>
                  setEditingPromo({
                    ...editingPromo,
                    data: { ...editingPromo.data, subtitle: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <textarea
                rows={3}
                placeholder="Deskripsi Promo"
                value={editingPromo.data.description}
                onChange={(e) =>
                  setEditingPromo({
                    ...editingPromo,
                    data: { ...editingPromo.data, description: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Label Benefit (mis. Free Wall Charger)"
                  value={editingPromo.data.benefitTag}
                  onChange={(e) =>
                    setEditingPromo({
                      ...editingPromo,
                      data: { ...editingPromo.data, benefitTag: e.target.value },
                    })
                  }
                  className="px-3 py-2 border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Model Terkait"
                  value={editingPromo.data.modelRef}
                  onChange={(e) =>
                    setEditingPromo({
                      ...editingPromo,
                      data: { ...editingPromo.data, modelRef: e.target.value },
                    })
                  }
                  className="px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <input
                type="text"
                placeholder="URL Gambar Banner"
                value={editingPromo.data.bannerImage}
                onChange={(e) =>
                  setEditingPromo({
                    ...editingPromo,
                    data: { ...editingPromo.data, bannerImage: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                placeholder="Periode Berlaku"
                value={editingPromo.data.validUntil}
                onChange={(e) =>
                  setEditingPromo({
                    ...editingPromo,
                    data: { ...editingPromo.data, validUntil: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={editingPromo.data.isActive}
                    onChange={(e) =>
                      setEditingPromo({
                        ...editingPromo,
                        data: { ...editingPromo.data, isActive: e.target.checked },
                      })
                    }
                  />
                  Aktif
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={editingPromo.data.isExpired}
                    onChange={(e) =>
                      setEditingPromo({
                        ...editingPromo,
                        data: { ...editingPromo.data, isExpired: e.target.checked },
                      })
                    }
                  />
                  Tandai Kedaluwarsa
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPromo(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSavePromo}
                className="px-5 py-2 rounded-lg bg-[#1677FF] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                Simpan Promo
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* GALLERY EDIT MODAL */}
      {editingGallery ? (
        <div className="fixed inset-0 z-50 bg-[#06172F]/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#06172F]">
                {editingGallery.isNew ? 'Tambah Item Galeri' : 'Edit Item Galeri'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="p-1.5 text-slate-500 hover:text-[#06172F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                type="text"
                placeholder="Judul"
                value={editingGallery.data.title}
                onChange={(e) =>
                  setEditingGallery({
                    ...editingGallery,
                    data: { ...editingGallery.data, title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <select
                value={editingGallery.data.category}
                onChange={(e) =>
                  setEditingGallery({
                    ...editingGallery,
                    data: {
                      ...editingGallery.data,
                      category: e.target.value as GalleryCategory,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              >
                <option value="Unit Kendaraan">Unit Kendaraan</option>
                <option value="Showroom">Showroom</option>
                <option value="Penyerahan Unit">Penyerahan Unit</option>
                <option value="Test Drive">Test Drive</option>
                <option value="Edukasi & Video">Edukasi & Video</option>
              </select>
              <input
                type="text"
                placeholder="URL Foto"
                value={editingGallery.data.imageUrl}
                onChange={(e) =>
                  setEditingGallery({
                    ...editingGallery,
                    data: { ...editingGallery.data, imageUrl: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                placeholder="Link Konten Eksternal (Instagram/TikTok, opsional)"
                value={editingGallery.data.externalUrl}
                onChange={(e) =>
                  setEditingGallery({
                    ...editingGallery,
                    data: { ...editingGallery.data, externalUrl: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <textarea
                rows={2}
                placeholder="Keterangan singkat"
                value={editingGallery.data.caption}
                onChange={(e) =>
                  setEditingGallery({
                    ...editingGallery,
                    data: { ...editingGallery.data, caption: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={editingGallery.data.isActive}
                  onChange={(e) =>
                    setEditingGallery({
                      ...editingGallery,
                      data: { ...editingGallery.data, isActive: e.target.checked },
                    })
                  }
                />
                Tampilkan di Halaman Galeri
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveGallery}
                className="px-5 py-2 rounded-lg bg-[#1677FF] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                Simpan Item
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
