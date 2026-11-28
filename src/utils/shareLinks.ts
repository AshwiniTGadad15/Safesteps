import type { CivicMapPlace, CommunityReport, GuideSlug, MapPlaceCategory, PageRoute } from '../types';

export interface SharePayload {
  title: string;
  subtitle: string;
  url: string;
  privacyNote?: string;
}

export interface MapDeepLinkParams {
  lat: number | null;
  lng: number | null;
  zoom: number | null;
  placeId: string | null;
  placeName: string | null;
  category: MapPlaceCategory | null;
  area: string | null;
}

export interface CommunityDeepLinkParams {
  reportId: string | null;
  category: string | null;
  status: string | null;
}

function getBaseUrl(): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}`;
}

export function buildCurrentPageShareUrl(): string {
  return window.location.href;
}

export function buildRouteShareUrl(route: PageRoute): string {
  if (route === 'home') return `${getBaseUrl()}#/`;
  return `${getBaseUrl()}#/${route}`;
}

export function buildGuideShareUrl(slug: GuideSlug): string {
  return `${getBaseUrl()}#/guides/${encodeURIComponent(slug)}`;
}

export function buildMapViewShareUrl(options: {
  lat: number;
  lng: number;
  zoom: number;
  areaName: string;
  isPrivateUserLocation?: boolean;
  category?: MapPlaceCategory | null;
}): string {
  // Round coordinates when sharing from a private geolocation view so exact user position is never leaked
  const precision = options.isPrivateUserLocation ? 2 : 4;
  const params = new URLSearchParams();
  params.set('lat', options.lat.toFixed(precision));
  params.set('lng', options.lng.toFixed(precision));
  params.set('zoom', String(Math.max(5, Math.min(18, Math.round(options.zoom)))));
  const safeArea = options.isPrivateUserLocation ? 'Shared Public Area' : options.areaName.slice(0, 80);
  params.set('area', safeArea);
  if (options.category) {
    params.set('cat', options.category);
  }
  return `${getBaseUrl()}#/map?${params.toString()}`;
}

export function buildMapPlaceShareUrl(place: CivicMapPlace): string {
  const params = new URLSearchParams();
  params.set('lat', place.lat.toFixed(5));
  params.set('lng', place.lng.toFixed(5));
  params.set('zoom', '16');
  params.set('place', place.id);
  params.set('name', place.name.slice(0, 100));
  params.set('cat', place.category);
  return `${getBaseUrl()}#/map?${params.toString()}`;
}

export function buildCommunityReportShareUrl(report: CommunityReport): string {
  const params = new URLSearchParams();
  params.set('report', report.id);
  return `${getBaseUrl()}#/community?${params.toString()}`;
}

export function buildCommunityViewShareUrl(filters?: {
  category?: string;
  status?: string;
}): string {
  const params = new URLSearchParams();
  if (filters?.category) params.set('category', filters.category);
  if (filters?.status) params.set('status', filters.status);
  const qs = params.toString();
  return qs ? `${getBaseUrl()}#/community?${qs}` : `${getBaseUrl()}#/community`;
}

export function getHashQueryParams(): URLSearchParams {
  const hash = window.location.hash || '';
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return new URLSearchParams();
  return new URLSearchParams(hash.slice(qIndex + 1));
}

const VALID_MAP_CATEGORIES: readonly MapPlaceCategory[] = [
  'hospital',
  'police',
  'emergency',
  'transport',
  'lighting',
  'facility',
];

export function parseMapDeepLinkParams(): MapDeepLinkParams {
  const params = getHashQueryParams();
  const rawLat = params.get('lat');
  const rawLng = params.get('lng');
  const rawZoom = params.get('zoom');
  const rawCat = params.get('cat');

  const latNum = rawLat !== null ? Number(rawLat) : NaN;
  const lngNum = rawLng !== null ? Number(rawLng) : NaN;
  const zoomNum = rawZoom !== null ? Number(rawZoom) : NaN;

  const lat = Number.isFinite(latNum) && Math.abs(latNum) <= 90 ? latNum : null;
  const lng = Number.isFinite(lngNum) && Math.abs(lngNum) <= 180 ? lngNum : null;
  const zoom = Number.isFinite(zoomNum) ? Math.max(5, Math.min(18, Math.round(zoomNum))) : null;
  const category =
    rawCat && VALID_MAP_CATEGORIES.includes(rawCat as MapPlaceCategory)
      ? (rawCat as MapPlaceCategory)
      : null;

  return {
    lat,
    lng,
    zoom,
    placeId: params.get('place')?.slice(0, 80) || null,
    placeName: params.get('name')?.slice(0, 120) || null,
    category,
    area: params.get('area')?.slice(0, 100) || null,
  };
}

export function parseCommunityDeepLinkParams(): CommunityDeepLinkParams {
  const params = getHashQueryParams();
  return {
    reportId: params.get('report')?.slice(0, 64) || null,
    category: params.get('category')?.slice(0, 80) || null,
    status: params.get('status')?.slice(0, 40) || null,
  };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for sandboxed iframe environments
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
