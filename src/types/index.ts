export type PageRoute =
  | 'home'
  | 'explore'
  | 'map'
  | 'guides'
  | 'emergency'
  | 'community'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';

export type GuideSlug =
  | 'street-safety'
  | 'public-transport-safety'
  | 'night-time-safety'
  | 'womens-safety'
  | 'child-safety'
  | 'senior-citizen-safety';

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

export type ReportCategory =
  | 'Broken Streetlights'
  | 'Damaged Footpaths'
  | 'Unsafe Pedestrian Crossings'
  | 'Poorly Maintained Public Spaces'
  | 'Missing Public Facilities'
  | 'Harassment or Suspicious Activity Concerns';

export type ReportStatus = 'Submitted' | 'Under Review' | 'Verified' | 'Resolved' | 'Hidden';

export interface CommunityReport {
  id: string;
  category: ReportCategory;
  location: string;
  city: string;
  lat: number | null;
  lng: number | null;
  description: string;
  observedAt: string;
  photoUrl: string | null;
  status: ReportStatus;
  verificationNote: string;
  verifiedAt: string | null;
  createdAt: string;
  isDemoData: boolean;
}

export interface SearchLocationResult {
  displayName: string;
  lat: number;
  lng: number;
  city: string;
}

export interface SystemStatus {
  storageMode: 'mongodb' | 'demo';
  message: string;
  mongoConfigured: boolean;
  moderationMode: 'env' | 'claimed' | 'unclaimed';
}
