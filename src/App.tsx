/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AboutContactView } from './components/AboutContactView';
import { AdminDashboard } from './components/AdminDashboard';
import { CatalogView } from './components/CatalogView';
import { CompareView } from './components/CompareView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { GalleryView } from './components/GalleryView';
import { HomeView } from './components/HomeView';
import { CustomCursor } from './components/motion/CustomCursor';
import {
  BackToTopButton,
  PREMIUM_EASE,
  ScrollProgressBar,
} from './components/motion/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { PromoView } from './components/PromoView';
import { SimulationView } from './components/SimulationView';
import { VehicleDetailView } from './components/VehicleDetailView';
import {
  SEED_GALLERY,
  SEED_PROMOS,
  SEED_SETTINGS,
  SEED_VEHICLES,
} from './data/seedCatalog';
import { testConnection } from './lib/firebase';
import { loadShowroomData } from './lib/showroomStore';
import type {
  GalleryItem,
  Promo,
  RouteView,
  SiteSettings,
  Vehicle,
} from './types/showroom';

export default function App() {
  const [route, setRoute] = useState<RouteView>('home');
  const [vehicles, setVehicles] = useState<Vehicle[]>(SEED_VEHICLES);
  const [promos, setPromos] = useState<Promo[]>(SEED_PROMOS);
  const [gallery, setGallery] = useState<GalleryItem[]>(SEED_GALLERY);
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [dataSource, setDataSource] = useState<'firestore' | 'seed'>('seed');

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    SEED_VEHICLES[0]?.id || '',
  );
  const [simulationVehicleId, setSimulationVehicleId] = useState<string>(
    SEED_VEHICLES[0]?.id || '',
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const refreshShowroom = useCallback(async () => {
    const bundle = await loadShowroomData();
    setVehicles(bundle.vehicles);
    setPromos(bundle.promos);
    setGallery(bundle.gallery);
    setSettings(bundle.settings);
    setDataSource(bundle.source);
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshShowroom();
  }, [refreshShowroom]);

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0] || null;

  const handleViewDetail = (vehicle: Vehicle) => {
    setSelectedVehicleId(vehicle.id);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (vehicleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      }
      if (prev.length >= 2) {
        return [prev[1], vehicleId];
      }
      return [...prev, vehicleId];
    });
  };

  const handleOpenSimulation = (vehicleId: string) => {
    setSimulationVehicleId(vehicleId);
    setRoute('simulasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewKey = route === 'detail' ? `detail-${selectedVehicle?.id ?? ''}` : route;

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-white text-[#111827]">
          <ScrollProgressBar />
          <CustomCursor />

          <Navbar
            activeRoute={route}
            settings={settings}
            onNavigate={setRoute}
          />

          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: PREMIUM_EASE }}
              >
                {route === 'home' ? (
                  <HomeView
                    settings={settings}
                    vehicles={vehicles}
                    promos={promos}
                    compareIds={compareIds}
                    onNavigate={setRoute}
                    onViewDetail={handleViewDetail}
                    onToggleCompare={handleToggleCompare}
                    onOpenSimulation={handleOpenSimulation}
                  />
                ) : null}

                {route === 'katalog' ? (
                  <CatalogView
                    vehicles={vehicles}
                    settings={settings}
                    compareIds={compareIds}
                    onViewDetail={handleViewDetail}
                    onToggleCompare={handleToggleCompare}
                    onClearCompare={() => setCompareIds([])}
                    onOpenCompare={() => {
                      setRoute('compare');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ) : null}

                {route === 'detail' && selectedVehicle ? (
                  <VehicleDetailView
                    vehicle={selectedVehicle}
                    allVehicles={vehicles}
                    settings={settings}
                    isCompared={compareIds.includes(selectedVehicle.id)}
                    onBack={() => {
                      setRoute('katalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onSelectVariant={handleViewDetail}
                    onToggleCompare={handleToggleCompare}
                    onOpenCompare={() => {
                      setRoute('compare');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenSimulation={handleOpenSimulation}
                  />
                ) : null}

                {route === 'compare' ? (
                  <CompareView
                    vehicles={vehicles}
                    settings={settings}
                    initialIds={compareIds}
                    onViewDetail={handleViewDetail}
                  />
                ) : null}

                {route === 'promo' ? (
                  <PromoView
                    promos={promos}
                    settings={settings}
                    onNavigate={setRoute}
                  />
                ) : null}

                {route === 'simulasi' ? (
                  <SimulationView
                    vehicles={vehicles}
                    settings={settings}
                    initialVehicleId={simulationVehicleId}
                  />
                ) : null}

                {route === 'galeri' ? (
                  <GalleryView items={gallery} settings={settings} />
                ) : null}

                {route === 'tentang' || route === 'kontak' ? (
                  <AboutContactView
                    mode={route}
                    settings={settings}
                    vehicles={vehicles}
                  />
                ) : null}

                {route === 'admin' ? (
                  <AdminDashboard
                    vehicles={vehicles}
                    promos={promos}
                    gallery={gallery}
                    settings={settings}
                    dataSource={dataSource}
                    onRefresh={refreshShowroom}
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </main>

          <Footer settings={settings} onNavigate={setRoute} />
          <BackToTopButton />
          <FloatingWhatsApp
            settings={settings}
            activeVehicle={route === 'detail' ? selectedVehicle : null}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
