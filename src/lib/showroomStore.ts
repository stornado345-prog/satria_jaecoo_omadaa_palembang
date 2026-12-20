import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  SEED_GALLERY,
  SEED_PROMOS,
  SEED_SETTINGS,
  SEED_VEHICLES,
} from '../data/seedCatalog';
import type {
  GalleryItem,
  Promo,
  ShowroomBundle,
  SiteSettings,
  Vehicle,
} from '../types/showroom';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

function safeString(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function safeStringArray(values: string[] | undefined | null, maxItems: number): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((v) => String(v).trim())
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
}

export function sanitizeDocId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `item-${Date.now()}`;
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function loadShowroomData(): Promise<ShowroomBundle> {
  try {
    const [vehiclesSnap, promosSnap, gallerySnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'vehicles'), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(collection(db, 'promos'), orderBy('sortOrder', 'asc'), limit(30))),
      getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(50))),
      getDoc(doc(db, 'siteSettings', 'main')),
    ]);

    const hasFirestoreCatalog = !vehiclesSnap.empty;

    const vehicles: Vehicle[] = hasFirestoreCatalog
      ? vehiclesSnap.docs.map((d) => d.data() as Vehicle)
      : SEED_VEHICLES;

    const promos: Promo[] = !promosSnap.empty
      ? promosSnap.docs.map((d) => d.data() as Promo)
      : SEED_PROMOS;

    const gallery: GalleryItem[] = !gallerySnap.empty
      ? gallerySnap.docs.map((d) => d.data() as GalleryItem)
      : SEED_GALLERY;

    const settings: SiteSettings = settingsSnap.exists()
      ? (settingsSnap.data() as SiteSettings)
      : SEED_SETTINGS;

    return {
      vehicles,
      promos,
      gallery,
      settings,
      source: hasFirestoreCatalog ? 'firestore' : 'seed',
    };
  } catch (error) {
    console.warn('Menggunakan katalog awal sementara:', error);
    return {
      vehicles: SEED_VEHICLES,
      promos: SEED_PROMOS,
      gallery: SEED_GALLERY,
      settings: SEED_SETTINGS,
      source: 'seed',
    };
  }
}

export async function saveVehicle(vehicle: Vehicle, isNew: boolean): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk sebagai Admin terlebih dahulu.');

  const id = sanitizeDocId(vehicle.id || `${vehicle.model}-${vehicle.variant}`);
  const path = `vehicles/${id}`;

  const payload = {
    id,
    brand: vehicle.brand,
    model: safeString(vehicle.model, 80),
    variant: safeString(vehicle.variant, 80),
    powertrain: vehicle.powertrain,
    tagline: safeString(vehicle.tagline, 160),
    description: safeString(vehicle.description, 1200),
    priceOtr: Math.max(0, Math.min(10000000000, Number(vehicle.priceOtr) || 0)),
    priceDisplayNote: safeString(vehicle.priceDisplayNote, 120),
    status: vehicle.status,
    isActive: Boolean(vehicle.isActive),
    isFeatured: Boolean(vehicle.isFeatured),
    heroImage: safeString(vehicle.heroImage, 500),
    galleryImages: safeStringArray(vehicle.galleryImages, 10),
    interiorImages: safeStringArray(vehicle.interiorImages, 10),
    colors: safeStringArray(vehicle.colors, 10),
    highlights: safeStringArray(vehicle.highlights, 12),
    specsBattery: safeString(vehicle.specsBattery, 300),
    specsPower: safeString(vehicle.specsPower, 300),
    specsCharging: safeString(vehicle.specsCharging, 300),
    specsAdas: safeString(vehicle.specsAdas, 300),
    specsChassis: safeString(vehicle.specsChassis, 300),
    specsSafety: safeString(vehicle.specsSafety, 300),
    specsEngine: safeString(vehicle.specsEngine, 300),
    idealFor: safeString(vehicle.idealFor, 300),
    sortOrder: Math.max(0, Math.min(10000, Number(vehicle.sortOrder) || 0)),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'vehicles', id);
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      const existingSnap = await getDoc(ref);
      if (!existingSnap.exists()) {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      } else {
        const { id: _ignoreId, ...updateFields } = payload;
        void _ignoreId;
        await updateDoc(ref, updateFields);
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeVehicle(id: string): Promise<void> {
  const path = `vehicles/${id}`;
  try {
    await deleteDoc(doc(db, 'vehicles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePromo(promo: Promo, isNew: boolean): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk sebagai Admin terlebih dahulu.');

  const id = sanitizeDocId(promo.id || promo.title);
  const path = `promos/${id}`;

  const payload = {
    id,
    title: safeString(promo.title, 140),
    subtitle: safeString(promo.subtitle, 200),
    description: safeString(promo.description, 800),
    benefitTag: safeString(promo.benefitTag, 100),
    modelRef: safeString(promo.modelRef, 100),
    dpInfo: safeString(promo.dpInfo, 120),
    installmentInfo: safeString(promo.installmentInfo, 120),
    validUntil: safeString(promo.validUntil, 60),
    isActive: Boolean(promo.isActive),
    isExpired: Boolean(promo.isExpired),
    bannerImage: safeString(promo.bannerImage, 500),
    ctaLabel: safeString(promo.ctaLabel || 'Cek Promo Sekarang', 60),
    whatsappTemplate: safeString(promo.whatsappTemplate, 400),
    sortOrder: Math.max(0, Math.min(10000, Number(promo.sortOrder) || 0)),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'promos', id);
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      const existingSnap = await getDoc(ref);
      if (!existingSnap.exists()) {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      } else {
        const { id: _ignoreId, ...updateFields } = payload;
        void _ignoreId;
        await updateDoc(ref, updateFields);
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removePromo(id: string): Promise<void> {
  const path = `promos/${id}`;
  try {
    await deleteDoc(doc(db, 'promos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryItem(item: GalleryItem, isNew: boolean): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk sebagai Admin terlebih dahulu.');

  const id = sanitizeDocId(item.id || item.title);
  const path = `gallery/${id}`;

  const payload = {
    id,
    title: safeString(item.title, 140),
    category: item.category,
    caption: safeString(item.caption, 400),
    imageUrl: safeString(item.imageUrl, 500),
    externalUrl: safeString(item.externalUrl, 500),
    isActive: Boolean(item.isActive),
    sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'gallery', id);
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      const existingSnap = await getDoc(ref);
      if (!existingSnap.exists()) {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      } else {
        const { id: _ignoreId, ...updateFields } = payload;
        void _ignoreId;
        await updateDoc(ref, updateFields);
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk sebagai Admin terlebih dahulu.');

  const path = 'siteSettings/main';
  const digits = settings.whatsappNumber.replace(/[^0-9]/g, '').slice(0, 30) || '6285764679505';

  const payload = {
    consultantName: safeString(settings.consultantName, 100),
    consultantTitle: safeString(settings.consultantTitle, 100),
    dealerName: safeString(settings.dealerName, 120),
    dealerGroup: safeString(settings.dealerGroup, 120),
    whatsappDisplay: safeString(settings.whatsappDisplay, 40),
    whatsappNumber: digits,
    address: safeString(settings.address, 300),
    mapsUrl: safeString(settings.mapsUrl, 500),
    instagramUrl: safeString(settings.instagramUrl, 500),
    instagramHandle: safeString(settings.instagramHandle, 80),
    tiktokUrl: safeString(settings.tiktokUrl, 500),
    tiktokHandle: safeString(settings.tiktokHandle, 80),
    heroHeadline: safeString(settings.heroHeadline, 140),
    heroSubheadline: safeString(settings.heroSubheadline, 400),
    aboutBio: safeString(settings.aboutBio, 1200),
    portraitUrl: safeString(settings.portraitUrl, 500),
    heroBackdropUrl: safeString(settings.heroBackdropUrl, 500),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'siteSettings', 'main');
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedInitialDatabase(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk sebagai Admin terlebih dahulu.');

  for (const v of SEED_VEHICLES) {
    await saveVehicle(v, true);
  }
  for (const p of SEED_PROMOS) {
    await savePromo(p, true);
  }
  for (const g of SEED_GALLERY) {
    await saveGalleryItem(g, true);
  }
  await saveSiteSettings(SEED_SETTINGS);
}
