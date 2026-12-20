export type Brand = 'OMODA' | 'JAECOO';
export type Powertrain = 'EV' | 'PHEV' | 'ICE';
export type VehicleStatus = 'Available' | 'Coming Soon' | 'Pre-Order' | 'Contact for Price';
export type GalleryCategory =
  | 'Unit Kendaraan'
  | 'Showroom'
  | 'Penyerahan Unit'
  | 'Test Drive'
  | 'Edukasi & Video';

export type RouteView =
  | 'home'
  | 'katalog'
  | 'detail'
  | 'compare'
  | 'promo'
  | 'simulasi'
  | 'galeri'
  | 'tentang'
  | 'kontak'
  | 'admin';

export interface Vehicle {
  id: string;
  brand: Brand;
  model: string;
  variant: string;
  powertrain: Powertrain;
  tagline: string;
  description: string;
  priceOtr: number; // 0 means "Hubungi Sales untuk Informasi Terbaru"
  priceDisplayNote: string;
  status: VehicleStatus;
  isActive: boolean;
  isFeatured: boolean;
  heroImage: string;
  galleryImages: string[];
  interiorImages: string[];
  colors: string[]; // Format: "Nama Warna|#HexCode"
  highlights: string[];
  specsBattery: string;
  specsPower: string;
  specsCharging: string;
  specsAdas: string;
  specsChassis: string;
  specsSafety: string;
  specsEngine: string;
  idealFor: string;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Promo {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  benefitTag: string;
  modelRef: string;
  dpInfo: string;
  installmentInfo: string;
  validUntil: string;
  isActive: boolean;
  isExpired: boolean;
  bannerImage: string;
  ctaLabel: string;
  whatsappTemplate: string;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  imageUrl: string;
  externalUrl: string;
  isActive: boolean;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  consultantName: string;
  consultantTitle: string;
  dealerName: string;
  dealerGroup: string;
  whatsappDisplay: string;
  whatsappNumber: string; // Digits only with country code e.g. 6285764679505
  address: string;
  mapsUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  tiktokUrl: string;
  tiktokHandle: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutBio: string;
  portraitUrl: string;
  heroBackdropUrl: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface ShowroomBundle {
  vehicles: Vehicle[];
  promos: Promo[];
  gallery: GalleryItem[];
  settings: SiteSettings;
  source: 'firestore' | 'seed';
}
