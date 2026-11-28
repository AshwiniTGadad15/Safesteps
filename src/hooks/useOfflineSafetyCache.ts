import { useCallback, useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { GUIDE_IMAGES } from '../data/guidesData';

const ESSENTIAL_CACHE_NAME = 'safesteps-essential-offline-v1';

const ESSENTIAL_OFFLINE_URLS: string[] = [
  '/',
  '/offline-safety-pack.json',
  '/offline-emergency.html',
  GUIDE_IMAGES.hero,
  GUIDE_IMAGES.streetNight,
  GUIDE_IMAGES.transport,
  GUIDE_IMAGES.community,
  GUIDE_IMAGES.mission,
];

export interface OfflineSafetyCacheState {
  isOnline: boolean;
  swSupported: boolean;
  offlineReady: boolean;
  syncing: boolean;
  cachedItemCount: number;
  lastSyncedAt: string | null;
  refreshOfflineCache: () => Promise<void>;
}

let swRegisteredOnce = false;

export function useOfflineSafetyCache(): OfflineSafetyCacheState {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [swSupported] = useState(
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  );
  const [offlineReady, setOfflineReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [cachedItemCount, setCachedItemCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const inspectCacheCount = useCallback(async () => {
    if (typeof caches === 'undefined') return 0;
    try {
      const cache = await caches.open(ESSENTIAL_CACHE_NAME);
      const keys = await cache.keys();
      setCachedItemCount(keys.length);
      if (keys.length >= 2) {
        setOfflineReady(true);
      }
      return keys.length;
    } catch {
      return 0;
    }
  }, []);

  const refreshOfflineCache = useCallback(async () => {
    if (typeof caches === 'undefined') return;
    setSyncing(true);
    try {
      const cache = await caches.open(ESSENTIAL_CACHE_NAME);
      await Promise.allSettled(
        ESSENTIAL_OFFLINE_URLS.map(async (url) => {
          const res = await fetch(url, { cache: 'no-cache' });
          if (res.ok) {
            await cache.put(url, res.clone());
          }
        }),
      );
      const count = await inspectCacheCount();
      if (count > 0) {
        setOfflineReady(true);
        setLastSyncedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        );
      }
    } finally {
      setSyncing(false);
    }
  }, [inspectCacheCount]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if (swSupported && !swRegisteredOnce) {
      swRegisteredOnce = true;
      try {
        registerSW({
          immediate: true,
          onOfflineReady() {
            setOfflineReady(true);
          },
          onRegisteredSW() {
            void refreshOfflineCache();
          },
        });
      } catch {
        // Fallback to direct Cache Storage warming below
      }
    }

    // Warm essential safety guides & emergency contact cache on initial online load
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      void refreshOfflineCache();
    } else {
      void inspectCacheCount();
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [swSupported, refreshOfflineCache, inspectCacheCount]);

  return {
    isOnline,
    swSupported,
    offlineReady,
    syncing,
    cachedItemCount,
    lastSyncedAt,
    refreshOfflineCache,
  };
}
