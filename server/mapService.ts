export type MapPlaceCategory =
  | 'hospital'
  | 'police'
  | 'emergency'
  | 'transport'
  | 'lighting'
  | 'facility';

export interface CivicMapPlace {
  id: string;
  name: string;
  category: MapPlaceCategory;
  categoryLabel: string;
  lat: number;
  lng: number;
  address: string;
  contact: string;
  source: string;
  lastVerified: string;
  isDemoFallback: boolean;
}

export interface SearchLocationResult {
  displayName: string;
  lat: number;
  lng: number;
  city: string;
}

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const placeCache = new Map<string, CacheEntry<{ places: CivicMapPlace[]; sourceMode: 'osm_live' | 'demo_fallback' }>>();
const CACHE_TTL_MS = 5 * 60 * 1000;

const FALLBACK_CITY_PLACES: Record<string, { lat: number; lng: number; places: Omit<CivicMapPlace, 'isDemoFallback'>[] }> = {
  bengaluru: {
    lat: 12.9716,
    lng: 77.5946,
    places: [
      {
        id: 'demo-blr-1',
        name: 'Victoria Hospital (BMCRI)',
        category: 'hospital',
        categoryLabel: 'Public Hospital',
        lat: 12.9634,
        lng: 77.5738,
        address: 'Fort Road, Kalasipalyam, Bengaluru, Karnataka',
        contact: 'Emergency: 108 / 112 (verify direct hospital desk locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-blr-2',
        name: 'Cubbon Park Police Station',
        category: 'police',
        categoryLabel: 'Police Station',
        lat: 12.9776,
        lng: 77.5993,
        address: 'Kasturba Road, Shanthala Nagar, Bengaluru, Karnataka',
        contact: 'Emergency: 112 / 100',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-blr-3',
        name: 'MG Road Metro Station',
        category: 'transport',
        categoryLabel: 'Public Transport Station',
        lat: 12.9756,
        lng: 77.6066,
        address: 'Mahatma Gandhi Road, Bengaluru, Karnataka',
        contact: 'Namma Metro Helpline (verify current station contact)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-blr-4',
        name: 'High Grounds Fire & Emergency Station',
        category: 'emergency',
        categoryLabel: 'Emergency Service',
        lat: 12.9878,
        lng: 77.5877,
        address: 'Sankey Road, High Grounds, Bengaluru, Karnataka',
        contact: 'Emergency: 112 / 101',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-blr-5',
        name: 'Church Street Illuminated Pedestrian Corridor',
        category: 'lighting',
        categoryLabel: 'Public Lighting',
        lat: 12.9749,
        lng: 77.6038,
        address: 'Church Street, Shanthala Nagar, Bengaluru, Karnataka',
        contact: 'Municipal Streetlight Helpline (verify locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-blr-6',
        name: 'Cubbon Park Public Restroom & Civic Shelter',
        category: 'facility',
        categoryLabel: 'Public Facility',
        lat: 12.9751,
        lng: 77.5929,
        address: 'Central Cubbon Park Walkway, Bengaluru, Karnataka',
        contact: 'Not listed — public civic facility',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
    ],
  },
  delhi: {
    lat: 28.6139,
    lng: 77.209,
    places: [
      {
        id: 'demo-del-1',
        name: 'Safdarjung Hospital',
        category: 'hospital',
        categoryLabel: 'Public Hospital',
        lat: 28.5678,
        lng: 77.2071,
        address: 'Ansari Nagar East, New Delhi',
        contact: 'Emergency: 108 / 112',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-del-2',
        name: 'Connaught Place Police Station',
        category: 'police',
        categoryLabel: 'Police Station',
        lat: 28.6327,
        lng: 77.2167,
        address: 'Baba Kharak Singh Marg, Connaught Place, New Delhi',
        contact: 'Emergency: 112 / 100',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-del-3',
        name: 'Rajiv Chowk Metro Station',
        category: 'transport',
        categoryLabel: 'Public Transport Station',
        lat: 28.6328,
        lng: 77.2197,
        address: 'Connaught Place, New Delhi',
        contact: 'Metro Passenger Assistance (verify locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-del-4',
        name: 'Connaught Circus Fire & Rescue Station',
        category: 'emergency',
        categoryLabel: 'Emergency Service',
        lat: 28.6345,
        lng: 77.2242,
        address: 'Barakhamba Road, New Delhi',
        contact: 'Emergency: 112 / 101',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-del-5',
        name: 'Central Park Pedestrian Plaza Facilities',
        category: 'facility',
        categoryLabel: 'Public Facility',
        lat: 28.6326,
        lng: 77.2195,
        address: 'Inner Circle, Connaught Place, New Delhi',
        contact: 'Not listed — public civic facility',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
    ],
  },
  mumbai: {
    lat: 19.076,
    lng: 72.8777,
    places: [
      {
        id: 'demo-bom-1',
        name: 'KEM Hospital (King Edward Memorial)',
        category: 'hospital',
        categoryLabel: 'Public Hospital',
        lat: 19.0024,
        lng: 72.8419,
        address: 'Acharya Donde Marg, Parel, Mumbai, Maharashtra',
        contact: 'Emergency: 108 / 112',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-bom-2',
        name: 'Bandra Police Station',
        category: 'police',
        categoryLabel: 'Police Station',
        lat: 19.0544,
        lng: 72.8396,
        address: 'Hill Road, Bandra West, Mumbai, Maharashtra',
        contact: 'Emergency: 112 / 100',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-bom-3',
        name: 'Dadar Railway & Bus Interchange',
        category: 'transport',
        categoryLabel: 'Public Transport Station',
        lat: 19.0178,
        lng: 72.8432,
        address: 'Dadar, Mumbai, Maharashtra',
        contact: 'Railway & Civic Transit Help Desk (verify locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-bom-4',
        name: 'Byculla Fire Brigade Headquarters',
        category: 'emergency',
        categoryLabel: 'Emergency Service',
        lat: 18.9765,
        lng: 72.8328,
        address: 'Byculla West, Mumbai, Maharashtra',
        contact: 'Emergency: 112 / 101',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
    ],
  },
  pune: {
    lat: 18.5204,
    lng: 73.8567,
    places: [
      {
        id: 'demo-pnq-1',
        name: 'Sassoon General Hospital',
        category: 'hospital',
        categoryLabel: 'Public Hospital',
        lat: 18.5256,
        lng: 73.8712,
        address: 'Station Road, Agarkar Nagar, Pune, Maharashtra',
        contact: 'Emergency: 108 / 112',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-pnq-2',
        name: 'Shivajinagar Police Station',
        category: 'police',
        categoryLabel: 'Police Station',
        lat: 18.5308,
        lng: 73.8475,
        address: 'Shivajinagar, Pune, Maharashtra',
        contact: 'Emergency: 112 / 100',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-pnq-3',
        name: 'Shivajinagar Metro & Transit Hub',
        category: 'transport',
        categoryLabel: 'Public Transport Station',
        lat: 18.5322,
        lng: 73.8511,
        address: 'Old Mumbai-Pune Highway, Shivajinagar, Pune',
        contact: 'Pune Metro Passenger Assistance (verify locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
    ],
  },
  chennai: {
    lat: 13.0827,
    lng: 80.2707,
    places: [
      {
        id: 'demo-maa-1',
        name: 'Rajiv Gandhi Government General Hospital',
        category: 'hospital',
        categoryLabel: 'Public Hospital',
        lat: 13.0815,
        lng: 80.2764,
        address: 'Poonamallee High Road, Park Town, Chennai, Tamil Nadu',
        contact: 'Emergency: 108 / 112',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-maa-2',
        name: 'Egmore Police Station',
        category: 'police',
        categoryLabel: 'Police Station',
        lat: 13.0732,
        lng: 80.2609,
        address: 'Egmore High Road, Chennai, Tamil Nadu',
        contact: 'Emergency: 112 / 100',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-maa-3',
        name: 'Chennai Central Metro & Railway Hub',
        category: 'transport',
        categoryLabel: 'Public Transport Station',
        lat: 13.0827,
        lng: 80.275,
        address: 'Park Town, Chennai, Tamil Nadu',
        contact: 'Station Passenger Help Desk (verify locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
    ],
  },
  hyderabad: {
    lat: 17.385,
    lng: 78.4867,
    places: [
      {
        id: 'demo-hyd-1',
        name: 'Osmania General Hospital',
        category: 'hospital',
        categoryLabel: 'Public Hospital',
        lat: 17.3732,
        lng: 78.4744,
        address: 'Afzal Gunj, Hyderabad, Telangana',
        contact: 'Emergency: 108 / 112',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-hyd-2',
        name: 'Abids Police Station',
        category: 'police',
        categoryLabel: 'Police Station',
        lat: 17.3905,
        lng: 78.4782,
        address: 'Abids Road, Hyderabad, Telangana',
        contact: 'Emergency: 112 / 100',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
      {
        id: 'demo-hyd-3',
        name: 'Ameerpet Metro Interchange Station',
        category: 'transport',
        categoryLabel: 'Public Transport Station',
        lat: 17.4357,
        lng: 78.4446,
        address: 'Ameerpet, Hyderabad, Telangana',
        contact: 'Metro Passenger Assistance (verify locally)',
        source: 'Demonstration Civic Reference (Live OSM unavailable)',
        lastVerified: 'Unavailable — verify locally',
      },
    ],
  },
};

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getFallbackPlacesNear(lat: number, lng: number): CivicMapPlace[] {
  const allCities = Object.values(FALLBACK_CITY_PLACES);
  let nearest = allCities[0];
  let bestDist = Infinity;
  for (const city of allCities) {
    const d = haversineKm(lat, lng, city.lat, city.lng);
    if (d < bestDist) {
      bestDist = d;
      nearest = city;
    }
  }
  if (bestDist <= 65) {
    return nearest.places.map((p) => ({ ...p, isDemoFallback: true }));
  }
  return [];
}

export async function searchLocations(query: string): Promise<SearchLocationResult[]> {
  const clean = query.trim().slice(0, 120);
  if (clean.length < 2) return [];

  const presetMatches: SearchLocationResult[] = Object.entries(FALLBACK_CITY_PLACES)
    .filter(([key]) => key.includes(clean.toLowerCase()) || clean.toLowerCase().includes(key))
    .map(([key, val]) => ({
      displayName: `${key.charAt(0).toUpperCase() + key.slice(1)}, India`,
      lat: val.lat,
      lng: val.lng,
      city: key.charAt(0).toUpperCase() + key.slice(1),
    }));

  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', clean);
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('limit', '6');
    url.searchParams.set('addressdetails', '1');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SafeSteps-PublicSafetyInfo/1.0 (civic-awareness-platform)',
        Accept: 'application/json',
      },
    });
    clearTimeout(timer);

    if (!res.ok) return presetMatches;
    const raw = (await res.json()) as Array<{
      display_name?: string;
      lat?: string;
      lon?: string;
      address?: { city?: string; town?: string; state_district?: string; state?: string };
    }>;

    const results: SearchLocationResult[] = [];
    for (const item of raw) {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || !item.display_name) continue;
      const city =
        item.address?.city ||
        item.address?.town ||
        item.address?.state_district ||
        item.address?.state ||
        clean;
      results.push({
        displayName: item.display_name,
        lat,
        lng,
        city,
      });
    }
    return results.length > 0 ? results : presetMatches;
  } catch {
    return presetMatches;
  }
}

interface OverpassElement {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  timestamp?: string;
  tags?: Record<string, string>;
}

function classifyOsmElement(tags: Record<string, string>): {
  category: MapPlaceCategory;
  categoryLabel: string;
  defaultName: string;
} | null {
  const amenity = tags.amenity || '';
  const railway = tags.railway || '';
  const publicTransport = tags.public_transport || '';
  const highway = tags.highway || '';

  if (amenity === 'hospital') {
    return { category: 'hospital', categoryLabel: 'Public Hospital', defaultName: 'Hospital' };
  }
  if (amenity === 'police') {
    return { category: 'police', categoryLabel: 'Police Station', defaultName: 'Police Station' };
  }
  if (amenity === 'fire_station' || amenity === 'clinic' || tags.emergency) {
    return {
      category: 'emergency',
      categoryLabel: 'Emergency Service',
      defaultName: amenity === 'fire_station' ? 'Fire & Emergency Station' : 'Medical / Emergency Point',
    };
  }
  if (
    amenity === 'bus_station' ||
    railway === 'station' ||
    railway === 'subway_entrance' ||
    publicTransport === 'station'
  ) {
    return {
      category: 'transport',
      categoryLabel: 'Public Transport Station',
      defaultName: 'Public Transit Station',
    };
  }
  if (highway === 'street_lamp' || tags.lit === 'yes') {
    return {
      category: 'lighting',
      categoryLabel: 'Mapped Public Lighting',
      defaultName: 'Mapped Street Lighting Point',
    };
  }
  if (
    amenity === 'toilets' ||
    amenity === 'community_centre' ||
    amenity === 'shelter' ||
    amenity === 'drinking_water'
  ) {
    return {
      category: 'facility',
      categoryLabel: 'Public Facility',
      defaultName:
        amenity === 'toilets'
          ? 'Public Restroom'
          : amenity === 'drinking_water'
            ? 'Public Drinking Water'
            : amenity === 'shelter'
              ? 'Public Shelter'
              : 'Community Centre',
    };
  }
  return null;
}

function formatOsmAddress(tags: Record<string, string>): string {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:district'],
    tags['addr:postcode'],
  ].filter(Boolean);

  if (parts.length > 0) return parts.join(', ');
  if (tags['addr:full']) return tags['addr:full'];
  return 'Street address not listed in OpenStreetMap — verify locally';
}

export async function fetchCivicPlaces(
  lat: number,
  lng: number,
  radiusMeters = 2500,
): Promise<{ places: CivicMapPlace[]; sourceMode: 'osm_live' | 'demo_fallback' }> {
  const safeLat = Math.max(-85, Math.min(85, lat));
  const safeLng = Math.max(-180, Math.min(180, lng));
  const safeRadius = Math.max(500, Math.min(5000, Math.round(radiusMeters)));

  const cacheKey = `${safeLat.toFixed(2)}:${safeLng.toFixed(2)}:${safeRadius}`;
  const cached = placeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const query = `
[out:json][timeout:6];
(
  nwr["amenity"="hospital"](around:${safeRadius},${safeLat},${safeLng});
  nwr["amenity"="police"](around:${safeRadius},${safeLat},${safeLng});
  nwr["amenity"="fire_station"](around:${safeRadius},${safeLat},${safeLng});
  nwr["amenity"="bus_station"](around:${safeRadius},${safeLat},${safeLng});
  nwr["railway"="station"](around:${safeRadius},${safeLat},${safeLng});
  node["highway"="street_lamp"](around:${Math.min(safeRadius, 900)},${safeLat},${safeLng});
  nwr["amenity"~"toilets|community_centre|shelter"](around:${Math.min(safeRadius, 1500)},${safeLat},${safeLng});
);
out center meta 75;
`.trim();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'SafeSteps-PublicSafetyInfo/1.0 (civic-awareness-platform)',
      },
      body: `data=${encodeURIComponent(query)}`,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Overpass status ${res.status}`);
    }

    const json = (await res.json()) as { elements?: OverpassElement[] };
    const elements = Array.isArray(json.elements) ? json.elements : [];

    const places: CivicMapPlace[] = [];
    const perCategoryCount: Record<MapPlaceCategory, number> = {
      hospital: 0,
      police: 0,
      emergency: 0,
      transport: 0,
      lighting: 0,
      facility: 0,
    };

    for (const el of elements) {
      const tags = el.tags || {};
      const classified = classifyOsmElement(tags);
      if (!classified) continue;

      if (perCategoryCount[classified.category] >= 12) continue;

      const elLat = el.lat ?? el.center?.lat;
      const elLng = el.lon ?? el.center?.lon;
      if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

      perCategoryCount[classified.category] += 1;

      const phone = tags.phone || tags['contact:phone'] || tags['contact:mobile'] || '';
      const verifiedDate = el.timestamp
        ? new Date(el.timestamp).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })
        : 'Not listed in source';

      places.push({
        id: `osm-${el.type}-${el.id}`,
        name: tags.name || tags['name:en'] || classified.defaultName,
        category: classified.category,
        categoryLabel: classified.categoryLabel,
        lat: elLat,
        lng: elLng,
        address: formatOsmAddress(tags),
        contact: phone || 'Contact number not listed — verify locally',
        source: 'OpenStreetMap Public Civic Data',
        lastVerified: `OSM record updated ${verifiedDate}`,
        isDemoFallback: false,
      });
    }

    if (places.length > 0) {
      const result = { places, sourceMode: 'osm_live' as const };
      placeCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: result });
      return result;
    }

    // If OSM returned empty for the query, provide demo fallback if near a preset Indian city
    const fallback = getFallbackPlacesNear(safeLat, safeLng);
    const result = {
      places: fallback,
      sourceMode: fallback.length > 0 ? ('demo_fallback' as const) : ('osm_live' as const),
    };
    placeCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: result });
    return result;
  } catch {
    const fallback = getFallbackPlacesNear(safeLat, safeLng);
    return {
      places: fallback,
      sourceMode: 'demo_fallback',
    };
  }
}
