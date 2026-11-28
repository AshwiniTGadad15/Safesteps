import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ImagePlus,
  List,
  Lock,
  LogOut,
  Map as MapIcon,
  Search,
  Share2,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { InteractiveMapCanvas } from '../components/InteractiveMapCanvas';
import {
  buildCommunityReportShareUrl,
  buildCommunityViewShareUrl,
  parseCommunityDeepLinkParams,
  type SharePayload,
} from '../utils/shareLinks';
import type { CommunityReport, ReportCategory, ReportStatus, SystemStatus } from '../types';

interface CommunityPageProps {
  onShare: (payload: SharePayload) => void;
}

const REPORT_CATEGORIES: ReportCategory[] = [
  'Broken Streetlights',
  'Damaged Footpaths',
  'Unsafe Pedestrian Crossings',
  'Poorly Maintained Public Spaces',
  'Missing Public Facilities',
  'Harassment or Suspicious Activity Concerns',
];

const PUBLIC_STATUSES: ReportStatus[] = ['Submitted', 'Under Review', 'Verified', 'Resolved'];

const CITY_CENTERS: Record<string, [number, number]> = {
  Bengaluru: [12.9716, 77.5946],
  'New Delhi': [28.6139, 77.209],
  Mumbai: [19.076, 72.8777],
  Pune: [18.5204, 73.8567],
  Chennai: [13.0827, 80.2707],
  Hyderabad: [17.385, 78.4867],
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Date unavailable';
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CommunityPage({ onShare }: CommunityPageProps) {
  const initialDeepLink = parseCommunityDeepLinkParams();

  const [activeTab, setActiveTab] = useState<'browse' | 'submit' | 'moderate'>('browse');
  const [browseMode, setBrowseMode] = useState<'list' | 'map'>('list');

  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [highlightedReportId, setHighlightedReportId] = useState<string | null>(
    initialDeepLink.reportId,
  );

  // Filters
  const [filterCategory, setFilterCategory] = useState<string>(initialDeepLink.category || '');
  const [filterStatus, setFilterStatus] = useState<string>(initialDeepLink.status || '');
  const [searchTerm, setSearchTerm] = useState('');

  // Report submission state
  const [category, setCategory] = useState<ReportCategory>('Broken Streetlights');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [description, setDescription] = useState('');
  const [observedAt, setObservedAt] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [pickedCoords, setPickedCoords] = useState<[number, number] | null>([12.972, 77.595]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [privacyConfirmed, setPrivacyConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Moderation state (Bearer token held strictly in React memory — never localStorage)
  const [modToken, setModToken] = useState<string | null>(null);
  const [modMode, setModMode] = useState<'env' | 'claimed' | 'unclaimed'>('unclaimed');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [modAuthError, setModAuthError] = useState<string | null>(null);
  const [modBusy, setModBusy] = useState(false);
  const [modStatusFeedback, setModStatusFeedback] = useState<string | null>(null);

  const loadSystemStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/system/status');
      if (res.ok) {
        const data = (await res.json()) as SystemStatus;
        setSystemStatus(data);
        setModMode(data.moderationMode);
      }
    } catch {
      // Ignore transient failure
    }
  }, []);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterCategory) params.set('category', filterCategory);
      if (filterStatus) params.set('status', filterStatus);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (activeTab === 'moderate' && modToken) params.set('includeHidden', 'true');

      const headers: HeadersInit = modToken ? { Authorization: `Bearer ${modToken}` } : {};
      const res = await fetch(`/api/reports?${params.toString()}`, { headers });
      if (res.ok) {
        const data = (await res.json()) as { reports: CommunityReport[] };
        setReports(data.reports || []);
      }
    } finally {
      setLoading(false);
    }
  }, [filterCategory, filterStatus, searchTerm, activeTab, modToken]);

  useEffect(() => {
    void loadSystemStatus();
  }, [loadSystemStatus]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitMessage({ type: 'error', text: 'Photo must be 5 MB or smaller.' });
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
  };

  const handleSubmitReport = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);

    if (!privacyConfirmed) {
      setSubmitMessage({
        type: 'error',
        text: 'Please confirm that your report does not contain private personal details or unverified accusations.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('location', location.trim());
      formData.append('city', city.trim());
      formData.append('description', description.trim());
      formData.append('observedAt', new Date(observedAt).toISOString());
      if (pickedCoords) {
        formData.append('lat', String(pickedCoords[0]));
        formData.append('lng', String(pickedCoords[1]));
      }
      if (photoFile) {
        formData.append('photo', photoFile);
      }

      const res = await fetch('/api/reports', {
        method: 'POST',
        body: formData,
      });
      const json = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setSubmitMessage({
          type: 'error',
          text: json.error || 'Could not submit report. Please review your inputs.',
        });
        return;
      }

      setSubmitMessage({
        type: 'success',
        text:
          json.message ||
          'Report submitted as an Unverified Community Report pending moderation review.',
      });
      setLocation('');
      setDescription('');
      setPhotoFile(null);
      setPhotoPreview(null);
      setPrivacyConfirmed(false);
      await loadReports();
    } catch {
      setSubmitMessage({
        type: 'error',
        text: 'Network error while submitting report. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleModeratorAuth = async (e: FormEvent) => {
    e.preventDefault();
    setModAuthError(null);
    setModBusy(true);
    try {
      const endpoint = modMode === 'unclaimed' ? '/api/moderation/claim' : '/api/moderation/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setModAuthError(json.error || 'Authentication failed.');
        return;
      }
      setModToken(json.token);
      setPasscodeInput('');
      if (modMode === 'unclaimed') setModMode('claimed');
    } catch {
      setModAuthError('Could not reach moderation service.');
    } finally {
      setModBusy(false);
    }
  };

  const handleModeratorLogout = async () => {
    if (modToken) {
      await fetch('/api/moderation/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${modToken}` },
      }).catch(() => undefined);
    }
    setModToken(null);
    setModStatusFeedback(null);
  };

  const handleUpdateStatus = async (reportId: string, nextStatus: ReportStatus) => {
    if (!modToken) return;
    setModStatusFeedback(null);
    const res = await fetch(`/api/reports/${encodeURIComponent(reportId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${modToken}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setModStatusFeedback(`Updated report ${reportId} to "${nextStatus}".`);
      await loadReports();
    }
  };

  const mapCenter: [number, number] = CITY_CENTERS[city] || [12.9716, 77.5946];
  const highlightedReport = highlightedReportId
    ? reports.find((r) => r.id === highlightedReportId) || null
    : null;

  const handleShareReport = (report: CommunityReport) => {
    const label =
      report.status === 'Verified' || report.status === 'Resolved'
        ? `${report.status} Report`
        : `Unverified Community Report (${report.status})`;
    onShare({
      title: `${report.category} — ${report.location}`,
      subtitle: `${label} · ${report.city}. Shared with privacy-redacted details only.`,
      url: buildCommunityReportShareUrl(report),
    });
  };

  const handleShareFeed = () => {
    onShare({
      title: 'SafeSteps — Community Safety Reports',
      subtitle:
        filterCategory || filterStatus
          ? `Filtered view (${[filterCategory, filterStatus].filter(Boolean).join(' · ')})`
          : 'Public space infrastructure observations submitted by the community.',
      url: buildCommunityViewShareUrl({
        category: filterCategory || undefined,
        status: filterStatus || undefined,
      }),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-2">
          <p className="text-sm font-semibold text-[#1D4ED8]">
            Community Safety Reporting & Verification
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1B3D] tracking-tight">
            Share & Track Public Space Infrastructure Observations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Highlight broken streetlights, damaged footpaths, unsafe crossings, or missing public
            facilities. All submissions are clearly marked unverified until reviewed.
          </p>
        </div>

        {/* Segmented Workspace Tabs & Share Action */}
        <div className="flex flex-wrap items-center gap-3 self-start">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
            role="tablist"
            aria-label="Community reporting sections"
          >
            {[
              { id: 'browse' as const, label: 'View Reports' },
              { id: 'submit' as const, label: 'Submit Report' },
              { id: 'moderate' as const, label: 'Moderation' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0B1B3D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1B3D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleShareFeed}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0B1B3D] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Share Feed</span>
          </button>
        </div>
      </div>

      {/* Storage Transparency Notice (MongoDB vs Demo Storage Mode) */}
      {systemStatus && (
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-start sm:items-center gap-2.5 text-slate-700">
            <Database className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              <strong className="text-[#0B1B3D]">
                {systemStatus.storageMode === 'mongodb'
                  ? 'MongoDB Connected:'
                  : 'Demo Storage Mode:'}
              </strong>{' '}
              {systemStatus.message}
            </span>
          </div>
          {systemStatus.storageMode !== 'mongodb' && (
            <button
              type="button"
              onClick={() => setShowSetupGuide((prev) => !prev)}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              {showSetupGuide ? 'Hide MongoDB setup' : 'MongoDB setup guide'}
            </button>
          )}
        </div>
      )}

      {showSetupGuide && (
        <div className="bg-[#0B1B3D] text-slate-200 rounded-xl p-5 space-y-2 text-xs sm:text-sm">
          <p className="font-display font-bold text-white">Connect Your MongoDB Database</p>
          <p className="text-slate-300">
            SafeSteps automatically switches from Demo Storage Mode to persistent MongoDB storage
            when you configure these server environment variables (never exposed to the browser):
          </p>
          <pre className="bg-black/30 rounded-lg p-3 font-mono text-xs overflow-x-auto text-[#DDD6FE]">
{`MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/safesteps
MONGODB_DB_NAME=safesteps
MODERATOR_PASSCODE=<your-secure-passcode>`}
          </pre>
        </div>
      )}

      {/* TAB 1: BROWSE REPORTS */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          {/* Shared Deep-Link Report Spotlight */}
          {highlightedReport && (
            <div className="bg-[#F5F3FF] border border-[#C4B5FD] rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#1D4ED8]">Shared Community Report</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0B1B3D]">
                    {highlightedReport.status === 'Verified' ||
                    highlightedReport.status === 'Resolved'
                      ? `${highlightedReport.status} Report`
                      : `Unverified (${highlightedReport.status})`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareReport(highlightedReport)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-white border border-[#DDD6FE] rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHighlightedReportId(null)}
                    aria-label="Dismiss shared report highlight"
                    className="p-1.5 text-slate-500 hover:text-[#0B1B3D] rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                  {highlightedReport.category} — {highlightedReport.location},{' '}
                  {highlightedReport.city}
                </h2>
                <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                  {highlightedReport.description}
                </p>
              </div>
              <p className="text-xs text-slate-600">{highlightedReport.verificationNote}</p>
            </div>
          )}

          {/* Filters & View Toggle */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search area, city, or observation..."
                  aria-label="Search community reports"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#2563EB] outline-none"
                />
              </div>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter by report category"
                className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-[#0B1B3D]"
              >
                <option value="">All categories</option>
                {REPORT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter by verification status"
                className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-[#0B1B3D]"
              >
                <option value="">All statuses</option>
                {PUBLIC_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setBrowseMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  browseMode === 'list'
                    ? 'bg-white text-[#0B1B3D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1B3D]'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>List View</span>
              </button>
              <button
                type="button"
                onClick={() => setBrowseMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  browseMode === 'map'
                    ? 'bg-white text-[#0B1B3D] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1B3D]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Map View</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
              Loading community reports...
            </div>
          ) : reports.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#0B1B3D]">
                No community reports match your filters
              </p>
              <p className="text-sm text-slate-600">
                Try clearing your filters or submit a new public-space observation.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('submit')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                <span>Submit a Report</span>
              </button>
            </div>
          ) : browseMode === 'map' ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <p className="text-xs text-slate-600">
                Community pins are rounded to area-level coordinates (~110m) to protect reporter
                privacy. Amber pins represent unverified reports; green pins indicate verified or
                resolved reports.
              </p>
              <InteractiveMapCanvas
                center={[20.5937, 78.9629]}
                zoom={5}
                places={[]}
                reports={reports}
                heightClass="h-[500px]"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reports.map((report) => {
                const isVerified = report.status === 'Verified' || report.status === 'Resolved';
                return (
                  <article
                    key={report.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            isVerified ? 'text-emerald-700' : 'text-amber-800'
                          }`}
                        >
                          {isVerified
                            ? `${report.status} Report`
                            : `Unverified Community Report · ${report.status}`}
                        </span>
                        <span className="text-slate-500">
                          {report.isDemoData ? 'Demonstration Sample' : 'Community Submission'}
                        </span>
                      </div>

                      <div>
                        <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                          {report.category}
                        </h2>
                        <p className="text-sm font-medium text-slate-700 mt-0.5">
                          {report.location}, {report.city}
                        </p>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">{report.description}</p>

                      {report.photoUrl && (
                        <div className="rounded-xl overflow-hidden border border-slate-200 max-h-52">
                          <img
                            src={report.photoUrl}
                            alt={`Submitted public space view at ${report.location}`}
                            className="w-full h-48 object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>Observed: {formatDate(report.observedAt)}</span>
                        <div className="flex items-center gap-3">
                          {report.verifiedAt && (
                            <span className="text-emerald-700 font-medium">
                              Reviewed: {formatDate(report.verifiedAt)}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleShareReport(report)}
                            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:text-[#0B1B3D] transition-colors cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Share</span>
                          </button>
                        </div>
                      </div>
                      <p className="text-slate-600">{report.verificationNote}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SUBMIT REPORT */}
      {activeTab === 'submit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmitReport}
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[#0B1B3D]">
                Submit a Public Space Safety Observation
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Help residents stay informed about civic infrastructure gaps. Submissions appear as{' '}
                <strong>Unverified Community Reports</strong> until moderated.
              </p>
            </div>

            {submitMessage && (
              <div
                className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                  submitMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}
              >
                {submitMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
                )}
                <span>{submitMessage.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="rpt-category" className="block text-xs font-semibold text-[#0B1B3D]">
                  Report Category *
                </label>
                <select
                  id="rpt-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
                >
                  {REPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rpt-city" className="block text-xs font-semibold text-[#0B1B3D]">
                  City / District *
                </label>
                <input
                  id="rpt-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  placeholder="e.g., Bengaluru"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="rpt-location" className="block text-xs font-semibold text-[#0B1B3D]">
                  Public Area / Landmark *
                </label>
                <input
                  id="rpt-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  minLength={4}
                  maxLength={180}
                  placeholder="e.g., 100 Feet Road near Metro Pillar 48"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rpt-datetime" className="block text-xs font-semibold text-[#0B1B3D]">
                  Date & Time Observed *
                </label>
                <input
                  id="rpt-datetime"
                  type="datetime-local"
                  value={observedAt}
                  onChange={(e) => setObservedAt(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rpt-desc" className="block text-xs font-semibold text-[#0B1B3D]">
                Factual Description *
              </label>
              <textarea
                id="rpt-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                minLength={15}
                maxLength={1200}
                placeholder="Describe the public-space condition objectively (e.g., non-functional streetlamps, broken paving slab, obscured crosswalk). Do not include personal names, phone numbers, or accusations against private individuals."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
              />
              <p className="text-[11px] text-slate-500">
                Privacy safeguard: Email addresses and phone numbers are automatically redacted.
                For immediate danger, dial 112 instead of posting here.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="rpt-photo" className="block text-xs font-semibold text-[#0B1B3D]">
                Optional Photo of Public Infrastructure (JPEG, PNG, WebP · max 5 MB)
              </label>
              <label
                htmlFor="rpt-photo"
                className="flex items-center justify-center gap-2.5 px-4 py-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-[#F5F3FF] cursor-pointer text-sm text-slate-600 transition-colors"
              >
                <ImagePlus className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>{photoFile ? photoFile.name : 'Choose a photo (avoid capturing faces or licence plates)'}</span>
              </label>
              <input
                id="rpt-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="sr-only"
              />
              {photoPreview && (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 max-h-44">
                  <img
                    src={photoPreview}
                    alt="Uploaded report preview"
                    className="w-full h-44 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoFile(null);
                      setPhotoPreview(null);
                    }}
                    className="absolute top-2 right-2 px-2.5 py-1 text-xs font-semibold bg-[#0B1B3D]/85 text-white rounded-md cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <label className="flex items-start gap-3 text-xs text-slate-700 leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={privacyConfirmed}
                onChange={(e) => setPrivacyConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#1D4ED8]"
              />
              <span>
                I confirm this report describes a public-space safety observation without naming
                private individuals, sharing personal contact details, or publishing unverified
                personal accusations.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Submitting Report...' : 'Submit Unverified Report'}</span>
            </button>
          </form>

          {/* Area Pin Picker & Privacy Guide */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#0B1B3D]">
                  Select General Public Area Pin
                </h3>
                {pickedCoords && (
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {pickedCoords[0].toFixed(3)}, {pickedCoords[1].toFixed(3)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                Click the map to mark the approximate street or public area. SafeSteps rounds
                stored coordinates to ~110m area precision to protect privacy.
              </p>
              <InteractiveMapCanvas
                center={pickedCoords || mapCenter}
                zoom={13}
                places={[]}
                reports={[]}
                userLocation={pickedCoords}
                onMapClick={(lat, lng) => setPickedCoords([lat, lng])}
                heightClass="h-[290px]"
              />
            </div>

            <div className="bg-[#F5F3FF] border border-[#DDD6FE] rounded-2xl p-5 space-y-2.5 text-xs text-[#0B1B3D] leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-[#1D4ED8]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Moderation & Privacy Standards</span>
              </div>
              <p>
                Every report enters <strong>Submitted (Unverified)</strong> status. Moderators
                review submissions for privacy compliance before marking them{' '}
                <strong>Under Review</strong>, <strong>Verified</strong>, or{' '}
                <strong>Resolved</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MODERATION PANEL */}
      {activeTab === 'moderate' && (
        <div className="space-y-6">
          {!modToken ? (
            <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                    {modMode === 'unclaimed'
                      ? 'First-Run Moderator Passcode Setup'
                      : 'Moderator Verification Sign-In'}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {modMode === 'unclaimed'
                      ? 'Set a secure passcode (8+ characters) to protect report moderation routes.'
                      : 'Sign in with your moderator passcode to review and update report statuses.'}
                  </p>
                </div>
              </div>

              {modAuthError && (
                <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
                  {modAuthError}
                </p>
              )}

              <form onSubmit={handleModeratorAuth} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="mod-passcode"
                    className="block text-xs font-semibold text-[#0B1B3D]"
                  >
                    {modMode === 'unclaimed' ? 'Create Moderator Passcode' : 'Moderator Passcode'}
                  </label>
                  <input
                    id="mod-passcode"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    required
                    minLength={modMode === 'unclaimed' ? 8 : 1}
                    placeholder="Enter passcode..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#2563EB] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={modBusy}
                  className="w-full px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1B3D] hover:bg-[#132A5A] rounded-xl transition-colors cursor-pointer"
                >
                  {modBusy
                    ? 'Verifying...'
                    : modMode === 'unclaimed'
                      ? 'Initialize Moderator Passcode'
                      : 'Unlock Moderation Queue'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1B3D]">
                    Moderation & Verification Queue
                  </h2>
                  <p className="text-xs text-slate-600">
                    Review submitted reports, verify civic accuracy, or hide submissions containing
                    sensitive personal details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleModeratorLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#0B1B3D] border border-slate-200 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>

              {modStatusFeedback && (
                <p className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                  {modStatusFeedback}
                </p>
              )}

              <div className="space-y-3">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-[#0B1B3D]">{report.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1D4ED8]">{report.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{report.category}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#0B1B3D]">
                        {report.location}, {report.city}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">{report.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {(['Submitted', 'Under Review', 'Verified', 'Resolved', 'Hidden'] as ReportStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleUpdateStatus(report.id, st)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                              report.status === st
                                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {st}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
