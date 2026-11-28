import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { CivicMapPlace, CommunityReport, MapPlaceCategory } from '../types';

export type SelectedMapEntity =
  | { kind: 'place'; data: CivicMapPlace }
  | { kind: 'report'; data: CommunityReport };

interface InteractiveMapCanvasProps {
  center: [number, number];
  zoom?: number;
  places: CivicMapPlace[];
  reports: CommunityReport[];
  userLocation?: [number, number] | null;
  selectedId?: string | null;
  onSelectEntity?: (entity: SelectedMapEntity) => void;
  onMapClick?: (lat: number, lng: number) => void;
  heightClass?: string;
}

const CATEGORY_STYLE: Record<MapPlaceCategory, { bg: string; label: string }> = {
  hospital: { bg: '#DC2626', label: 'H' },
  police: { bg: '#1D4ED8', label: 'P' },
  emergency: { bg: '#EA580C', label: 'E' },
  transport: { bg: '#0F766E', label: 'T' },
  lighting: { bg: '#B45309', label: 'L' },
  facility: { bg: '#6D28D9', label: 'F' },
};

function createMarkerIcon(bg: string, label: string, selected: boolean): L.DivIcon {
  const size = selected ? 36 : 30;
  const ring = selected ? '0 0 0 4px rgba(37,99,235,0.28)' : '0 4px 10px rgba(11,27,61,0.24)';
  return L.divIcon({
    className: 'safesteps-map-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#ffffff;border:2.5px solid #ffffff;box-shadow:${ring};display:flex;align-items:center;justify-content:center;font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:12px;line-height:1;">${label}</div>`,
  });
}

function buildPlacePopupNode(place: CivicMapPlace): HTMLElement {
  const root = document.createElement('div');
  root.style.padding = '14px 16px';
  root.style.maxWidth = '280px';
  root.style.color = '#0B1B3D';

  const kicker = document.createElement('div');
  kicker.style.fontSize = '11px';
  kicker.style.fontWeight = '600';
  kicker.style.color = '#1D4ED8';
  kicker.style.marginBottom = '4px';
  kicker.textContent = place.categoryLabel;
  root.appendChild(kicker);

  const title = document.createElement('div');
  title.style.fontSize = '14px';
  title.style.fontWeight = '700';
  title.style.marginBottom = '8px';
  title.style.lineHeight = '1.3';
  title.textContent = place.name;
  root.appendChild(title);

  const rows: [string, string][] = [
    ['Address', place.address],
    ['Contact', place.contact],
    ['Source', place.source],
    ['Last verified', place.lastVerified],
  ];

  for (const [label, value] of rows) {
    const row = document.createElement('div');
    row.style.fontSize = '12px';
    row.style.marginBottom = '4px';
    row.style.lineHeight = '1.4';

    const strong = document.createElement('span');
    strong.style.fontWeight = '600';
    strong.style.color = '#334155';
    strong.textContent = `${label}: `;

    const valSpan = document.createElement('span');
    valSpan.style.color = '#475569';
    valSpan.textContent = value;

    row.appendChild(strong);
    row.appendChild(valSpan);
    root.appendChild(row);
  }

  return root;
}

function buildReportPopupNode(report: CommunityReport): HTMLElement {
  const root = document.createElement('div');
  root.style.padding = '14px 16px';
  root.style.maxWidth = '280px';
  root.style.color = '#0B1B3D';

  const kicker = document.createElement('div');
  kicker.style.fontSize = '11px';
  kicker.style.fontWeight = '600';
  kicker.style.color = report.status === 'Verified' || report.status === 'Resolved' ? '#047857' : '#B45309';
  kicker.style.marginBottom = '4px';
  const verifyText =
    report.status === 'Verified'
      ? 'Verified Community Report'
      : report.status === 'Resolved'
        ? 'Resolved Community Report'
        : 'Unverified Community Report';
  kicker.textContent = `${verifyText} · ${report.status}`;
  root.appendChild(kicker);

  const title = document.createElement('div');
  title.style.fontSize = '14px';
  title.style.fontWeight = '700';
  title.style.marginBottom = '6px';
  title.textContent = report.category;
  root.appendChild(title);

  const loc = document.createElement('div');
  loc.style.fontSize = '12px';
  loc.style.color = '#334155';
  loc.style.fontWeight = '600';
  loc.style.marginBottom = '6px';
  loc.textContent = `${report.location}${report.city ? `, ${report.city}` : ''}`;
  root.appendChild(loc);

  const desc = document.createElement('div');
  desc.style.fontSize = '12px';
  desc.style.color = '#475569';
  desc.style.lineHeight = '1.45';
  desc.style.marginBottom = '6px';
  desc.textContent = report.description.slice(0, 180);
  root.appendChild(desc);

  const meta = document.createElement('div');
  meta.style.fontSize = '11px';
  meta.style.color = '#64748B';
  meta.textContent = report.isDemoData
    ? 'Source: Demonstration Sample Community Report'
    : 'Source: Community-Submitted Report (Area-level pin)';
  root.appendChild(meta);

  return root;
}

export function InteractiveMapCanvas({
  center,
  zoom = 13,
  places,
  reports,
  userLocation = null,
  selectedId = null,
  onSelectEntity,
  onMapClick,
  heightClass = 'h-[540px]',
}: InteractiveMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onMapClickRef = useRef(onMapClick);
  const onSelectRef = useRef(onSelectEntity);

  onMapClickRef.current = onMapClick;
  onSelectRef.current = onSelectEntity;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (onMapClickRef.current) {
        onMapClickRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(center, zoom, { animate: true });
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (userLocation) {
      L.circleMarker(userLocation, {
        radius: 9,
        fillColor: '#2563EB',
        color: '#ffffff',
        weight: 3,
        fillOpacity: 0.95,
      })
        .bindPopup('Your current browser location (private — never shared publicly)')
        .addTo(group);
    }

    for (const place of places) {
      const style = CATEGORY_STYLE[place.category];
      const marker = L.marker([place.lat, place.lng], {
        icon: createMarkerIcon(style.bg, style.label, selectedId === place.id),
      });
      marker.bindPopup(buildPlacePopupNode(place));
      marker.on('click', () => {
        onSelectRef.current?.({ kind: 'place', data: place });
      });
      marker.addTo(group);
    }

    for (const report of reports) {
      if (report.lat === null || report.lng === null) continue;
      const bg =
        report.status === 'Verified' || report.status === 'Resolved' ? '#047857' : '#D97706';
      const marker = L.marker([report.lat, report.lng], {
        icon: createMarkerIcon(bg, '!', selectedId === report.id),
      });
      marker.bindPopup(buildReportPopupNode(report));
      marker.on('click', () => {
        onSelectRef.current?.({ kind: 'report', data: report });
      });
      marker.addTo(group);
    }
  }, [places, reports, userLocation, selectedId]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 relative z-10`}
      aria-label="Interactive SafeSteps OpenStreetMap"
    />
  );
}
