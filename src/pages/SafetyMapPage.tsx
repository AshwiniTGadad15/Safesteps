import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Info,
  Loader2,
  MapPin,
  Search,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import {
  InteractiveMapCanvas,
  type SelectedMapEntity,
} from '../components/InteractiveMapCanvas';
import { FilterTooltip, type FilterTooltipContent } from '../components/FilterTooltip';
import {
  buildCommunityReportShareUrl,
  buildMapPlaceShareUrl,
  buildMapViewShareUrl,
  parseMapDeepLinkParams,
  type SharePayload,
} from '../utils/shareLinks';
import type {
  CivicMapPlace,
  CommunityReport,
  MapPlaceCategory,
  PageRoute,
  SearchLocationResult,
} from '../types';

interface SafetyMapPageProps {
  initialFilter?: MapPlaceCategory | null;
  onNavigate: (route: PageRoute) => void;
  onShare: (payload: SharePayload) => void;
}

const CITY_PRESETS: { label: string; lat: number; lng: number }[] = [
  { label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { label: 'New Delhi', lat: 28.6139, lng: 77.209 },
  { label: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { label: 'Pune', lat: 18.5204, lng: 73.8567 },
  { label: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { label: 'Hyderabad', lat: 17.385, lng: 78.4867 },
];

const CATEGORY_FILTERS: {
  key: MapPlaceCategory | 'community';
  label: string;
  pin: string;
  tooltip: FilterTooltipContent;
}[] = [
  {
    key: 'hospital',
    label: 'Hospitals',
    pin: 'H',
    tooltip: {
      title: 'Public Hospitals',
      pinCode: 'H',
      represents: 'Mapped government and public hospitals with emergency medical departments.',
      whyUseful:
        'Helps you locate the nearest medical care before travelling or during an unexpected health emergency.',
      dataNote: 'Sourced from OpenStreetMap civic records; verify 24/7 emergency intake locally.',
    },
  },
  {
    key: 'police',
    label: 'Police Stations',
    pin: 'P',
    tooltip: {
      title: 'Police Stations',
      pinCode: 'P',
      represents: 'Official local police stations, outposts, and law-enforcement help desks.',
      whyUseful:
        'Shows nearby staffed law-enforcement locations when planning unfamiliar routes or seeking formal assistance.',
      dataNote: 'For immediate emergencies anywhere in India, dial 112 directly.',
    },
  },
  {
    key: 'emergency',
    label: 'Emergency Services',
    pin: 'E',
    tooltip: {
      title: 'Emergency Services',
      pinCode: 'E',
      represents: 'Fire & rescue stations, trauma clinics, and urgent response points.',
      whyUseful:
        'Identifies rapid-response civic stations and urgent medical clinics in densely populated districts.',
      dataNote: 'Mapped from OpenStreetMap; availability and contact numbers should be confirmed locally.',
    },
  },
  {
    key: 'transport',
    label: 'Public Transport',
    pin: 'T',
    tooltip: {
      title: 'Public Transport Stations',
      pinCode: 'T',
      represents: 'Metro stations, railway hubs, and official municipal bus terminals.',
      whyUseful:
        'Helps you plan staffed transit transfers, well-lit pickup points, and reliable last-mile connections.',
      dataNote: 'Check local transit schedules for last bus or train timings after dark.',
    },
  },
  {
    key: 'lighting',
    label: 'Public Lighting',
    pin: 'L',
    tooltip: {
      title: 'Mapped Public Lighting',
      pinCode: 'L',
      represents: 'Recorded streetlights and illuminated pedestrian corridors in OpenStreetMap.',
      whyUseful:
        'Supports evening route planning by showing stretches where public street lighting has been mapped.',
      dataNote:
        'Coverage depends on OpenStreetMap mapping; unmapped streets may still have working lights.',
    },
  },
  {
    key: 'facility',
    label: 'Public Facilities',
    pin: 'F',
    tooltip: {
      title: 'Public Facilities',
      pinCode: 'F',
      represents: 'Community centres, public shelters, restrooms, and public drinking water points.',
      whyUseful:
        'Highlights accessible civic amenities useful for families, senior citizens, and long urban walks.',
      dataNote: 'Opening hours and accessibility features vary by municipality.',
    },
  },
  {
    key: 'community',
    label: 'Community Reports',
    pin: '!',
    tooltip: {
      title: 'Community-Reported Concerns',
      pinCode: '!',
      represents:
        'Area-level observations of broken streetlights, damaged footpaths, or unsafe pedestrian crossings.',
      whyUseful:
        'Alerts pedestrians to recent infrastructure issues that may not yet appear on standard civic maps.',
      dataNote:
        'Clearly labelled unverified until reviewed by moderators; coordinates are rounded for privacy.',
    },
  },
];

export function SafetyMapPage({
  initialFilter = null,
  onNavigate,
  onShare,
}: SafetyMapPageProps) {
  const initialDeepLink = useMemo(() => parseMapDeepLinkParams(), []);

  const [center, setCenter] = useState<[number, number]>(() =>
    initialDeepLink.lat !== null && initialDeepLink.lng !== null
      ? [initialDeepLink.lat, initialDeepLink.lng]
      : [12.9716, 77.5946],
  );
  const [zoom, setZoom] = useState(() => initialDeepLink.zoom ?? 13);
  const [activeAreaName, setActiveAreaName] = useState(
    () => initialDeepLink.placeName || initialDeepLink.area || 'Bengaluru, India',
  );
  const [pendingPlaceId, setPendingPlaceId] = useState<string | null>(initialDeepLink.placeId);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchLocationResult[]>([]);
  const [searching, setSearching] = useState(false);

  const [places, setPlaces] = useState<CivicMapPlace[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [sourceMode, setSourceMode] = useState<'osm_live' | 'demo_fallback'>('osm_live');
  const [loadingPlaces, setLoadingPlaces] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);

  const [enabledCategories, setEnabledCategories] = useState<Set<MapPlaceCategory | 'community'>>(
    () => {
      if (initialFilter) {
        return new Set([initialFilter]);
      }
      if (initialDeepLink.category) {
        return new Set([initialDeepLink.category, 'community']);
      }
      return new Set([
        'hospital',
        'police',
        'emergency',
        'transport',
        'lighting',
        'facility',
        'community',
      ]);
    },
  );

  const [selectedEntity, setSelectedEntity] = useState<SelectedMapEntity | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [showLocationConsent, setShowLocationConsent] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    if (initialFilter) {
      setEnabledCategories(new Set([initialFilter]));
    }
  }, [initialFilter]);

  const loadAreaData = useCallback(async (lat: number, lng: number) => {
    setLoadingPlaces(true);
    setMapError(null);
    try {
      const [placesRes, reportsRes] = await Promise.all([
        fetch(`/api/map/places?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&radius=2800`),
        fetch('/api/reports'),
      ]);

      if (!placesRes.ok) {
        throw new Error('Could not load civic map records for this area.');
      }
      const placesJson = (await placesRes.json()) as {
        places: CivicMapPlace[];
        sourceMode: 'osm_live' | 'demo_fallback';
      };
      setPlaces(placesJson.places || []);
      setSourceMode(placesJson.sourceMode || 'osm_live');

      if (reportsRes.ok) {
        const reportsJson = (await reportsRes.json()) as { reports: CommunityReport[] };
        setReports(reportsJson.reports || []);
      }
    } catch {
      setMapError('Unable to reach civic map service right now. Please try another location or retry.');
    } finally {
      setLoadingPlaces(false);
    }
  }, []);

  useEffect(() => {
    void loadAreaData(center[0], center[1]);
  }, [center[0], center[1], loadAreaData]);

  useEffect(() => {
    if (!pendingPlaceId || places.length === 0) return;
    const match = places.find((p) => p.id === pendingPlaceId);
    if (match) {
      setSelectedEntity({ kind: 'place', data: match });
      setPendingPlaceId(null);
    }
  }, [pendingPlaceId, places]);

  const handleShareCurrentMapView = () => {
    const isPrivate = activeAreaName.includes('(Private)');
    const activeNonCommunity = Array.from(enabledCategories).filter(
      (c): c is MapPlaceCategory => c !== 'community',
    );
    const singleCategory = activeNonCommunity.length === 1 ? activeNonCommunity[0] : null;
    onShare({
      title: isPrivate ? 'SafeSteps — Shared Public Area Map' : `SafeSteps Map — ${activeAreaName}`,
      subtitle: 'Explore nearby public hospitals, police stations, transit hubs, and community reports.',
      url: buildMapViewShareUrl({
        lat: center[0],
        lng: center[1],
        zoom,
        areaName: activeAreaName,
        isPrivateUserLocation: isPrivate,
        category: singleCategory,
      }),
      privacyNote: isPrivate
        ? 'Your private browser location was automatically rounded to general neighborhood precision (~1.1 km) before generating this link.'
        : undefined,
    });
  };

  const handleSharePlace = (place: CivicMapPlace) => {
    onShare({
      title: `${place.name} (${place.categoryLabel})`,
      subtitle: `${place.address} · Source: ${place.source}`,
      url: buildMapPlaceShareUrl(place),
    });
  };

  const handleShareReportFromMap = (report: CommunityReport) => {
    const label =
      report.status === 'Verified' || report.status === 'Resolved'
        ? `${report.status} Community Report`
        : 'Unverified Community Report';
    onShare({
      title: `${report.category} — ${report.location}`,
      subtitle: `${label} in ${report.city}. Shared with area-level coordinates only.`,
      url: buildCommunityReportShareUrl(report),
    });
  };

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q.length < 2) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(`/api/map/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = (await res.json()) as { results: SearchLocationResult[] };
        setSearchResults(data.results || []);
        if (data.results && data.results.length === 1) {
          selectLocationResult(data.results[0]);
        }
      }
    } finally {
      setSearching(false);
    }
  };

  const selectLocationResult = (result: SearchLocationResult) => {
    setCenter([result.lat, result.lng]);
    setZoom(14);
    setActiveAreaName(result.displayName);
    setSearchResults([]);
    setSelectedEntity(null);
  };

  const requestCurrentLocation = () => {
    setShowLocationConsent(false);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        setCenter(coords);
        setZoom(14);
        setActiveAreaName('Current Browser Area (Private)');
        setSelectedEntity(null);
        setLocating(false);
      },
      () => {
        setLocationError(
          'Location permission was declined or unavailable. You can still search any city or area above.',
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const toggleCategory = (cat: MapPlaceCategory | 'community') => {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const showAllCategories = () => {
    setEnabledCategories(
      new Set(['hospital', 'police', 'emergency', 'transport', 'lighting', 'facility', 'community']),
    );
  };

  const filteredPlaces = useMemo(
    () => places.filter((p) => enabledCategories.has(p.category)),
    [places, enabledCategories],
  );

  const filteredReports = useMemo(
    () => (enabledCategories.has('community') ? reports.filter((r) => r.lat !== null && r.lng !== null) : []),
    [reports, enabledCategories],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<MapPlaceCategory | 'community', number> = {
      hospital: 0,
      police: 0,
      emergency: 0,
      transport: 0,
      lighting: 0,
      facility: 0,
      community: reports.filter((r) => r.lat !== null && r.lng !== null).length,
    };
    for (const p of places) {
      counts[p.category] += 1;
    }
    return counts;
  }, [places, reports]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header & Honest Data Policy Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-2">
          <p className="text-sm font-semibold text-[#1D4ED8]">
            Interactive Safety Map · OpenStreetMap & Community Observations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1B3D] tracking-tight">
            Explore Nearby Civic Facilities & Safety Context
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Locate real hospitals, police stations, emergency stations, public transport hubs,
            mapped street lighting, and moderated community observations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={handleShareCurrentMapView}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <span>Share Map View</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1B3D] hover:bg-[#132A5A] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-[#DDD6FE]" aria-hidden="true" />
            <span>Report a Public Space Issue</span>
          </button>
        </div>
      </div>

      {/* Transparency Notice */}
      <div className="bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl px-5 py-4 flex items-start gap-3 text-sm text-[#0B1B3D]">
        <Info className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Evidence-First Policy:</strong> SafeSteps never invents area safety scores or
          labels neighbourhoods as safe or dangerous. Each marker states whether it comes from{' '}
          <span className="font-semibold">OpenStreetMap public records</span>,{' '}
          <span className="font-semibold">unverified community reports</span>, or{' '}
          <span className="font-semibold">demonstration fallback data</span> when live upstream
          records are unavailable.
        </p>
      </div>

      {/* Search & Location Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 relative">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search a city, locality, or public area (e.g., Indiranagar Bengaluru, Connaught Place Delhi)..."
                aria-label="Search city, area, or location"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setShowLocationConsent(true)}
            disabled={locating}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B3D] bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            {locating ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Crosshair className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            )}
            <span>Use Current Location</span>
          </button>
        </div>

        {/* Location Permission Prompt */}
        {showLocationConsent && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-[#0B1B3D]">Privacy permission:</strong> Your coordinates are
              used solely inside your browser to center the map and look up nearby public facilities.
              SafeSteps never publishes or stores your personal location.
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowLocationConsent(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-[#0B1B3D] rounded-lg border border-slate-200 bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={requestCurrentLocation}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                Allow Browser Location
              </button>
            </div>
          </div>
        )}

        {locationError && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {locationError}
          </p>
        )}

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white overflow-hidden">
            {searchResults.map((res) => (
              <button
                key={`${res.lat}-${res.lng}-${res.displayName}`}
                type="button"
                onClick={() => selectLocationResult(res)}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#F5F3FF] flex items-center gap-2.5 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                <span className="truncate text-[#0B1B3D]">{res.displayName}</span>
              </button>
            ))}
          </div>
        )}

        {/* Quick City Presets & Category Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">Quick cities:</span>
            {CITY_PRESETS.map((city) => (
              <button
                key={city.label}
                type="button"
                onClick={() => {
                  setCenter([city.lat, city.lng]);
                  setZoom(13);
                  setActiveAreaName(`${city.label}, India`);
                  setSelectedEntity(null);
                }}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-[#F5F3FF] rounded-md transition-colors cursor-pointer"
              >
                {city.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_FILTERS.map((cat) => {
              const active = enabledCategories.has(cat.key);
              return (
                <FilterTooltip
                  key={cat.key}
                  content={cat.tooltip}
                  isActive={active}
                  itemCount={categoryCounts[cat.key]}
                  loading={loadingPlaces}
                  areaName={activeAreaName}
                >
                  {({ ariaDescribedBy, onFocus, onBlur }) => (
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.key)}
                      onFocus={onFocus}
                      onBlur={onBlur}
                      aria-pressed={active}
                      aria-describedby={ariaDescribedBy}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#0B1B3D] text-white border-[#0B1B3D]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-mono mr-1.5 opacity-75">{cat.pin}</span>
                      {cat.label}
                    </button>
                  )}
                </FilterTooltip>
              );
            })}
            <button
              type="button"
              onClick={showAllCategories}
              className="px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Show all
            </button>
          </div>
        </div>
      </div>

      {/* Map + Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#0B1B3D]">{activeAreaName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {filteredPlaces.length} civic locations, {filteredReports.length} community reports
              </span>
            </div>
            <div>
              {loadingPlaces ? (
                <span className="inline-flex items-center gap-1.5 text-[#1D4ED8] font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  Loading OpenStreetMap data...
                </span>
              ) : sourceMode === 'demo_fallback' ? (
                <span className="text-amber-800 font-medium">
                  Live OSM rate-limited — showing labelled demonstration civic references
                </span>
              ) : (
                <span className="text-slate-500">Source: Live OpenStreetMap Civic Data</span>
              )}
            </div>
          </div>

          {mapError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{mapError}</span>
            </div>
          )}

          <InteractiveMapCanvas
            center={center}
            zoom={zoom}
            places={filteredPlaces}
            reports={filteredReports}
            userLocation={userLocation}
            selectedId={selectedEntity ? selectedEntity.data.id : null}
            onSelectEntity={setSelectedEntity}
            heightClass="h-[540px]"
          />
        </div>

        {/* Right Side Panel: Selected Marker Details & List */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-5 max-h-[580px] overflow-y-auto">
          {selectedEntity ? (
            <div className="space-y-4 pb-5 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1D4ED8]">
                  {selectedEntity.kind === 'place'
                    ? selectedEntity.data.categoryLabel
                    : `Community Report · ${selectedEntity.data.status}`}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedEntity(null)}
                  className="text-xs text-slate-500 hover:text-[#0B1B3D] cursor-pointer"
                >
                  Clear selection
                </button>
              </div>

              {selectedEntity.kind === 'place' ? (
                <>
                  <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                    {selectedEntity.data.name}
                  </h2>
                  <dl className="space-y-2.5 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Address</dt>
                      <dd className="text-slate-700 mt-0.5">{selectedEntity.data.address}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Contact Information</dt>
                      <dd className="text-slate-700 mt-0.5">{selectedEntity.data.contact}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Data Source</dt>
                      <dd className="text-slate-700 mt-0.5">{selectedEntity.data.source}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-slate-500">Last Verified</dt>
                      <dd className="text-slate-700 mt-0.5">{selectedEntity.data.lastVerified}</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => handleSharePlace(selectedEntity.data)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-xl transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share This Location Link</span>
                  </button>
                </>
              ) : (
                <>
                  <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                    {selectedEntity.data.category}
                  </h2>
                  <p className="text-xs font-semibold text-amber-800">
                    {selectedEntity.data.status === 'Verified' ||
                    selectedEntity.data.status === 'Resolved'
                      ? `${selectedEntity.data.status} by Moderation`
                      : 'Unverified Community Report — Pending Review'}
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedEntity.data.description}
                  </p>
                  <dl className="space-y-2 text-xs text-slate-600">
                    <div>
                      <dt className="font-semibold text-slate-500">Area / Landmark</dt>
                      <dd>
                        {selectedEntity.data.location}, {selectedEntity.data.city}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Verification Note</dt>
                      <dd>{selectedEntity.data.verificationNote}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Source Type</dt>
                      <dd>
                        {selectedEntity.data.isDemoData
                          ? 'Demonstration Sample Community Report'
                          : 'Community Submission (Area-level pin)'}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => handleShareReportFromMap(selectedEntity.data)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-xl transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Share Community Report Link</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="pb-4 border-b border-slate-100">
              <h2 className="font-display text-base font-bold text-[#0B1B3D]">
                Mapped Locations in This Area
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Select any pin on the map or choose a location below to inspect source and contact
                details.
              </p>
            </div>
          )}

          {/* Location List */}
          {!loadingPlaces && filteredPlaces.length === 0 && filteredReports.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0B1B3D]">
                No mapped records found for the active filters
              </p>
              <p className="text-xs text-slate-500">
                Try enabling additional categories, searching a nearby major town, or clicking Show
                all.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredPlaces.slice(0, 18).map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    setSelectedEntity({ kind: 'place', data: place });
                    setCenter([place.lat, place.lng]);
                    setZoom(15);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    selectedEntity?.data.id === place.id
                      ? 'bg-[#F5F3FF] border-[#C4B5FD]'
                      : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-[#1D4ED8]">
                    {place.categoryLabel}
                  </div>
                  <div className="text-sm font-semibold text-[#0B1B3D] truncate mt-0.5">
                    {place.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{place.address}</div>
                </button>
              ))}

              {filteredReports.map((report) => (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => {
                    setSelectedEntity({ kind: 'report', data: report });
                    if (report.lat !== null && report.lng !== null) {
                      setCenter([report.lat, report.lng]);
                      setZoom(14);
                    }
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    selectedEntity?.data.id === report.id
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-amber-50/40 border-amber-200/80 hover:bg-amber-50'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-amber-800">
                    {report.status === 'Verified' || report.status === 'Resolved'
                      ? `Community Report · ${report.status}`
                      : `Unverified Community Report · ${report.status}`}
                  </div>
                  <div className="text-sm font-semibold text-[#0B1B3D] truncate mt-0.5">
                    {report.category}
                  </div>
                  <div className="text-xs text-slate-600 truncate mt-0.5">
                    {report.location}, {report.city}
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
