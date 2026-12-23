/**
 * Service to manage tracking settings and dynamic runtime updates
 */

export interface TrackerSetting {
  id: string;
  name: string;
  description: string;
  category: 'analytics' | 'ads' | 'heatmaps' | 'marketing';
  enabled: boolean;
  trackingId: string;
  defaultId: string;
}

export const DEFAULT_TRACKERS: TrackerSetting[] = [
  {
    id: 'ga4',
    name: 'Google Analytics 4 (GA4)',
    description: 'Track website traffic, visitors, events, and conversions across the entire site.',
    category: 'analytics',
    enabled: true,
    trackingId: 'G-5K1GGB3SBR',
    defaultId: 'G-5K1GGB3SBR',
  },
  {
    id: 'meta-pixel',
    name: 'Meta / Facebook Pixel',
    description: 'Measure ad effectiveness, track PageViews and lead conversions for Meta Ads.',
    category: 'ads',
    enabled: true,
    trackingId: '667154722169969',
    defaultId: '667154722169969',
  },
  {
    id: 'hotjar',
    name: 'Hotjar Heatmaps & Recordings',
    description: 'Visualize user behavior with interactive click/scroll heatmaps and session recordings.',
    category: 'heatmaps',
    enabled: true,
    trackingId: '6574226',
    defaultId: '6574226',
  },
  {
    id: 'clarity',
    name: 'Microsoft Clarity',
    description: 'Free session replays and scroll heatmaps with deep user experience insights.',
    category: 'heatmaps',
    enabled: true,
    trackingId: 'u54bu1wszh',
    defaultId: 'u54bu1wszh',
  },
  {
    id: 'gtm',
    name: 'Google Tag Manager (GTM)',
    description: 'Manage marketing tags without editing website code directly.',
    category: 'analytics',
    enabled: false,
    trackingId: '',
    defaultId: '',
  },
  {
    id: 'google-ads',
    name: 'Google Ads Conversion Tag',
    description: 'Track lead forms and conversions directly into Google Ads campaigns (AW-XXXXXXXX).',
    category: 'ads',
    enabled: false,
    trackingId: '',
    defaultId: '',
  },
  {
    id: 'tiktok',
    name: 'TikTok Pixel',
    description: 'Track conversions and create custom audiences from TikTok ad traffic.',
    category: 'ads',
    enabled: false,
    trackingId: '',
    defaultId: '',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn Insight Tag',
    description: 'Power conversion tracking, website retargeting, and B2B demographics.',
    category: 'ads',
    enabled: false,
    trackingId: '',
    defaultId: '',
  },
];

/** Keep in step with TRACKER_IDS in api/_lib/content-core.ts. */
export const TRACKER_ID_PATTERNS: Record<string, RegExp> = {
  'ga4': /^G-[A-Z0-9]{4,20}$/,
  'meta-pixel': /^\d{10,20}$/,
  'hotjar': /^\d{4,10}$/,
  'clarity': /^[a-z0-9]{6,20}$/,
  'gtm': /^GTM-[A-Z0-9]{4,12}$/,
  'google-ads': /^AW-\d{6,15}$/,
  'tiktok': /^[A-Z0-9]{10,30}$/,
  'linkedin': /^\d{4,12}$/,
};

export type SavedTracker = Pick<TrackerSetting, 'id' | 'enabled' | 'trackingId'>;

/** Published settings on top of the defaults. */
export const mergeTrackers = (saved: SavedTracker[] | null | undefined): TrackerSetting[] =>
  DEFAULT_TRACKERS.map((def) => {
    const s = Array.isArray(saved) ? saved.find((t) => t?.id === def.id) : undefined;
    return s ? { ...def, enabled: s.enabled === true, trackingId: String(s.trackingId ?? '') } : def;
  });

/** The ID to load, or '' when the tracker is off or its ID isn't valid (IDs go into script URLs). */
export const activeId = (trackers: TrackerSetting[], id: string): string => {
  const t = trackers.find((x) => x.id === id);
  return t?.enabled && TRACKER_ID_PATTERNS[id]?.test(t.trackingId) ? t.trackingId : '';
};
