import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { MongoClient, type Db } from 'mongodb';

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

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface FeedbackSubmission {
  id: string;
  category: string;
  rating: number;
  suggestion: string;
  createdAt: string;
}

interface ModeratorAuthConfig {
  id: 'moderator_auth';
  salt: string;
  hash: string;
  claimedAt: string;
}

interface DemoStoreSchema {
  reports: CommunityReport[];
  contacts: ContactSubmission[];
  feedback: FeedbackSubmission[];
  moderatorAuth: ModeratorAuthConfig | null;
}

export const ALLOWED_CATEGORIES: readonly ReportCategory[] = [
  'Broken Streetlights',
  'Damaged Footpaths',
  'Unsafe Pedestrian Crossings',
  'Poorly Maintained Public Spaces',
  'Missing Public Facilities',
  'Harassment or Suspicious Activity Concerns',
] as const;

export const ALLOWED_STATUSES: readonly ReportStatus[] = [
  'Submitted',
  'Under Review',
  'Verified',
  'Resolved',
  'Hidden',
] as const;

const SEED_DEMO_REPORTS: CommunityReport[] = [
  {
    id: 'demo-rpt-101',
    category: 'Broken Streetlights',
    location: 'Indiranagar 100 Feet Road near Metro Pillar 48',
    city: 'Bengaluru',
    lat: 12.978,
    lng: 77.641,
    description:
      'Three consecutive streetlamps along the eastbound footpath are non-functional after sunset, reducing visibility near the pedestrian turn.',
    observedAt: '2026-11-24T20:15:00.000Z',
    photoUrl: null,
    status: 'Under Review',
    verificationNote: 'Demonstration sample — queued for civic lighting audit verification.',
    verifiedAt: null,
    createdAt: '2026-11-24T20:30:00.000Z',
    isDemoData: true,
  },
  {
    id: 'demo-rpt-102',
    category: 'Unsafe Pedestrian Crossings',
    location: 'Connaught Place Outer Circle Pedestrian Crossing (Block M)',
    city: 'New Delhi',
    lat: 28.633,
    lng: 77.222,
    description:
      'Faded zebra crossing markings and obscured pedestrian countdown signal make crossing difficult during peak evening traffic.',
    observedAt: '2026-11-22T18:45:00.000Z',
    photoUrl: null,
    status: 'Verified',
    verificationNote: 'Demonstration sample — cross-checked against municipal maintenance log.',
    verifiedAt: '2026-11-23T10:15:00.000Z',
    createdAt: '2026-11-22T19:00:00.000Z',
    isDemoData: true,
  },
  {
    id: 'demo-rpt-103',
    category: 'Damaged Footpaths',
    location: 'Dadar West Station Approach Road',
    city: 'Mumbai',
    lat: 19.018,
    lng: 72.842,
    description:
      'Uneven paving slabs and an uncovered stormwater grate force pedestrians, including senior citizens, onto the active carriageway.',
    observedAt: '2026-11-20T09:30:00.000Z',
    photoUrl: null,
    status: 'Submitted',
    verificationNote: 'Unverified community observation (demonstration sample).',
    verifiedAt: null,
    createdAt: '2026-11-20T10:05:00.000Z',
    isDemoData: true,
  },
  {
    id: 'demo-rpt-104',
    category: 'Missing Public Facilities',
    location: 'Anna Salai Bus Shelter near Teynampet Junction',
    city: 'Chennai',
    lat: 13.044,
    lng: 80.251,
    description:
      'Public transit stop lacks clear route signage, working shelter lighting, and accessible ramp curbing for wheelchair users.',
    observedAt: '2026-11-18T19:10:00.000Z',
    photoUrl: null,
    status: 'Resolved',
    verificationNote: 'Demonstration sample — lighting fixture and tactile curb reported restored.',
    verifiedAt: '2026-11-21T14:20:00.000Z',
    createdAt: '2026-11-18T19:30:00.000Z',
    isDemoData: true,
  },
  {
    id: 'demo-rpt-105',
    category: 'Poorly Maintained Public Spaces',
    location: 'FC Road Public Walkway near Fergusson Gate',
    city: 'Pune',
    lat: 18.523,
    lng: 73.841,
    description:
      'Overgrown branches block the overhead streetlight canopy and narrow pedestrian sightlines along the evening walkway.',
    observedAt: '2026-11-25T19:40:00.000Z',
    photoUrl: null,
    status: 'Submitted',
    verificationNote: 'Unverified community observation (demonstration sample).',
    verifiedAt: null,
    createdAt: '2026-11-25T19:55:00.000Z',
    isDemoData: true,
  },
];

export function redactPiiText(raw: string): string {
  return raw
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email redacted for privacy]')
    .replace(/(?:\+?\d[\d\s\-().]{8,}\d)/g, '[phone redacted for privacy]')
    .trim();
}

export function roundPrivacyCoordinate(val: number | null): number | null {
  if (val === null || !Number.isFinite(val)) return null;
  return Math.round(val * 1000) / 1000;
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function timingSafeCompareStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

class DataStore {
  private mongoClient: MongoClient | null = null;
  private db: Db | null = null;
  private storageMode: 'mongodb' | 'demo' = 'demo';
  private connectionMessage = 'Running in Demo Storage Mode (MONGODB_URI not configured).';
  private dataFilePath: string;
  private demoState: DemoStoreSchema;

  constructor() {
    const dataDir = path.resolve(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.dataFilePath = path.resolve(dataDir, 'safesteps-demo.json');
    this.demoState = this.loadDemoFile();
  }

  private loadDemoFile(): DemoStoreSchema {
    try {
      if (fs.existsSync(this.dataFilePath)) {
        const raw = fs.readFileSync(this.dataFilePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<DemoStoreSchema>;
        return {
          reports: Array.isArray(parsed.reports) ? parsed.reports : [...SEED_DEMO_REPORTS],
          contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
          feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
          moderatorAuth: parsed.moderatorAuth ?? null,
        };
      }
    } catch {
      // Fall back to fresh seed data if file is corrupted
    }
    const initial: DemoStoreSchema = {
      reports: [...SEED_DEMO_REPORTS],
      contacts: [],
      feedback: [],
      moderatorAuth: null,
    };
    this.persistDemoFile(initial);
    return initial;
  }

  private persistDemoFile(state: DemoStoreSchema): void {
    try {
      fs.writeFileSync(this.dataFilePath, JSON.stringify(state, null, 2), 'utf8');
    } catch {
      // Keep in-memory state if disk write fails in read-only environments
    }
  }

  async init(): Promise<void> {
    const uri = (process.env.MONGODB_URI || '').trim();
    if (!uri) {
      this.storageMode = 'demo';
      this.connectionMessage =
        'Demo Storage Mode active. Set MONGODB_URI in your environment to persist data in MongoDB.';
      return;
    }

    if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
      this.storageMode = 'demo';
      this.connectionMessage =
        'Invalid MONGODB_URI scheme. Falling back to Demo Storage Mode.';
      return;
    }

    try {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 4000 });
      await client.connect();
      const dbName = (process.env.MONGODB_DB_NAME || 'safesteps').trim() || 'safesteps';
      this.mongoClient = client;
      this.db = client.db(dbName);
      this.storageMode = 'mongodb';
      this.connectionMessage = `Connected to MongoDB database "${dbName}".`;
    } catch {
      this.storageMode = 'demo';
      this.connectionMessage =
        'Could not reach MongoDB server. Running in Demo Storage Mode until connection is available.';
    }
  }

  getStatus() {
    return {
      storageMode: this.storageMode,
      message: this.connectionMessage,
      mongoConfigured: Boolean((process.env.MONGODB_URI || '').trim()),
    };
  }

  async listReports(filters: {
    category?: string;
    status?: string;
    search?: string;
    includeHidden?: boolean;
  }): Promise<CommunityReport[]> {
    let items: CommunityReport[];

    if (this.storageMode === 'mongodb' && this.db) {
      const query: Record<string, unknown> = {};
      if (filters.category && ALLOWED_CATEGORIES.includes(filters.category as ReportCategory)) {
        query.category = String(filters.category);
      }
      if (filters.status && ALLOWED_STATUSES.includes(filters.status as ReportStatus)) {
        query.status = String(filters.status);
      } else if (!filters.includeHidden) {
        query.status = { $ne: 'Hidden' };
      }

      const docs = await this.db
        .collection<CommunityReport>('reports')
        .find(query, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray();
      items = docs;
    } else {
      items = [...this.demoState.reports];
      if (!filters.includeHidden) {
        items = items.filter((r) => r.status !== 'Hidden');
      }
      if (filters.category && ALLOWED_CATEGORIES.includes(filters.category as ReportCategory)) {
        items = items.filter((r) => r.category === filters.category);
      }
      if (filters.status && ALLOWED_STATUSES.includes(filters.status as ReportStatus)) {
        items = items.filter((r) => r.status === filters.status);
      }
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    if (filters.search && filters.search.trim().length > 0) {
      const term = filters.search.trim().toLowerCase();
      items = items.filter(
        (r) =>
          r.location.toLowerCase().includes(term) ||
          r.city.toLowerCase().includes(term) ||
          r.description.toLowerCase().includes(term) ||
          r.category.toLowerCase().includes(term),
      );
    }

    return items;
  }

  async createReport(input: {
    category: ReportCategory;
    location: string;
    city: string;
    lat: number | null;
    lng: number | null;
    description: string;
    observedAt: string;
    photoUrl: string | null;
  }): Promise<CommunityReport> {
    const report: CommunityReport = {
      id: `rpt-${crypto.randomBytes(6).toString('hex')}`,
      category: input.category,
      location: redactPiiText(input.location).slice(0, 180),
      city: redactPiiText(input.city).slice(0, 80),
      lat: roundPrivacyCoordinate(input.lat),
      lng: roundPrivacyCoordinate(input.lng),
      description: redactPiiText(input.description).slice(0, 1200),
      observedAt: input.observedAt,
      photoUrl: input.photoUrl,
      status: 'Submitted',
      verificationNote: 'Unverified community report — pending moderation review.',
      verifiedAt: null,
      createdAt: new Date().toISOString(),
      isDemoData: this.storageMode !== 'mongodb',
    };

    if (this.storageMode === 'mongodb' && this.db) {
      await this.db.collection<CommunityReport>('reports').insertOne({ ...report });
    } else {
      this.demoState.reports.unshift(report);
      this.persistDemoFile(this.demoState);
    }

    return report;
  }

  async updateReportStatus(
    id: string,
    status: ReportStatus,
    verificationNote?: string,
  ): Promise<CommunityReport | null> {
    const cleanId = String(id).trim();
    const safeNote = verificationNote
      ? redactPiiText(verificationNote).slice(0, 300)
      : status === 'Verified'
        ? 'Reviewed and verified by SafeSteps moderation team.'
        : status === 'Resolved'
          ? 'Marked resolved following community or civic update.'
          : status === 'Under Review'
            ? 'Currently under moderation review.'
            : status === 'Hidden'
              ? 'Removed from public view by moderation policy.'
              : 'Unverified community report — pending moderation review.';

    const verifiedAt = status === 'Verified' || status === 'Resolved' ? new Date().toISOString() : null;

    if (this.storageMode === 'mongodb' && this.db) {
      const result = await this.db.collection<CommunityReport>('reports').findOneAndUpdate(
        { id: cleanId },
        { $set: { status, verificationNote: safeNote, verifiedAt } },
        { returnDocument: 'after', projection: { _id: 0 } },
      );
      return result ?? null;
    }

    const idx = this.demoState.reports.findIndex((r) => r.id === cleanId);
    if (idx === -1) return null;
    const updated: CommunityReport = {
      ...this.demoState.reports[idx],
      status,
      verificationNote: safeNote,
      verifiedAt,
    };
    this.demoState.reports[idx] = updated;
    this.persistDemoFile(this.demoState);
    return updated;
  }

  async createContact(input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<ContactSubmission> {
    const doc: ContactSubmission = {
      id: `cnt-${crypto.randomBytes(6).toString('hex')}`,
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 160),
      subject: input.subject.trim().slice(0, 180),
      message: input.message.trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
    };

    if (this.storageMode === 'mongodb' && this.db) {
      await this.db.collection<ContactSubmission>('contacts').insertOne({ ...doc });
    } else {
      this.demoState.contacts.unshift(doc);
      this.persistDemoFile(this.demoState);
    }

    return doc;
  }

  async createFeedback(input: {
    category: string;
    rating: number;
    suggestion: string;
  }): Promise<FeedbackSubmission> {
    const doc: FeedbackSubmission = {
      id: `fbk-${crypto.randomBytes(6).toString('hex')}`,
      category: input.category.trim().slice(0, 80),
      rating: Math.max(1, Math.min(5, Math.round(input.rating))),
      suggestion: input.suggestion.trim().slice(0, 1500),
      createdAt: new Date().toISOString(),
    };

    if (this.storageMode === 'mongodb' && this.db) {
      await this.db.collection<FeedbackSubmission>('feedback').insertOne({ ...doc });
    } else {
      this.demoState.feedback.unshift(doc);
      this.persistDemoFile(this.demoState);
    }

    return doc;
  }

  async getModerationAuthState(): Promise<{
    mode: 'env' | 'claimed' | 'unclaimed';
  }> {
    const envPasscode = (process.env.MODERATOR_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      return { mode: 'env' };
    }

    const stored = await this.getStoredModeratorAuth();
    return { mode: stored ? 'claimed' : 'unclaimed' };
  }

  private async getStoredModeratorAuth(): Promise<ModeratorAuthConfig | null> {
    if (this.storageMode === 'mongodb' && this.db) {
      const doc = await this.db
        .collection<ModeratorAuthConfig>('config')
        .findOne({ id: 'moderator_auth' }, { projection: { _id: 0 } });
      return doc ?? null;
    }
    return this.demoState.moderatorAuth;
  }

  async claimModeratorPasscode(passcode: string): Promise<{ ok: boolean; error?: string }> {
    const envPasscode = (process.env.MODERATOR_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      return { ok: false, error: 'Moderator passcode is already configured via environment secret.' };
    }

    const existing = await this.getStoredModeratorAuth();
    if (existing) {
      return { ok: false, error: 'Moderator passcode has already been claimed.' };
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    const config: ModeratorAuthConfig = {
      id: 'moderator_auth',
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };

    if (this.storageMode === 'mongodb' && this.db) {
      try {
        await this.db.collection<ModeratorAuthConfig>('config').insertOne(config);
      } catch {
        return { ok: false, error: 'Moderator passcode has already been claimed.' };
      }
    } else {
      this.demoState.moderatorAuth = config;
      this.persistDemoFile(this.demoState);
    }

    return { ok: true };
  }

  async verifyModeratorPasscode(passcode: string): Promise<boolean> {
    const envPasscode = (process.env.MODERATOR_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      return timingSafeCompareStr(passcode, envPasscode);
    }

    const stored = await this.getStoredModeratorAuth();
    if (!stored) return false;
    const candidateHash = hashPasscode(passcode, stored.salt);
    return timingSafeCompareStr(candidateHash, stored.hash);
  }
}

export const dataStore = new DataStore();
