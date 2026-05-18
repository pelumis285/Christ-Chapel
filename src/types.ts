export type Role = 'super_admin' | 'announcement_admin' | 'media_admin' | 'pastor';

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  imageUrl?: string;
}

export interface ServiceScheduleItem {
  id: string;
  title: string;
  subtitle?: string;
  time: string;
}

export type PastorPostType = 'quote' | 'verse' | 'message' | 'teaching' | 'video' | 'instagram_video';

export interface PastorPost {
  id: string;
  type: PastorPostType;
  title: string;
  content: string;
  reference?: string;
  url?: string;
  date: string;
}

export interface PhotoAlbum {
  id: string;
  title: string;
  description: string;
  date: string;
  photos: string[];
}

export interface Sermon {
  id: string;
  title: string;
  preacher: string;
  date: string;
  videoUrl: string;
  description: string;
}

export interface LivestreamConfig {
  isLive: boolean;
  videoUrl: string;
}

export interface SiteBranding {
  siteName: string;
  shortName: string;
  browserTitleSuffix: string;
  instagramUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  logoUrl?: string;
  faviconUrl?: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryEmail: string;
  primaryPhone: string;
  addressLine1: string;
  addressLine2: string;
  footerText: string;
  footerSubtext: string;
  contactMapImageUrl?: string;
}

export interface SiteTheme {
  appBackground: string;
  navBackground: string;
  navText: string;
  navMutedText: string;
  navAccent: string;
  navAccentSoft: string;
  heroFrom: string;
  heroVia: string;
  heroTo: string;
  heroText: string;
  primaryButton: string;
  primaryButtonText: string;
  secondaryButton: string;
  secondaryButtonText: string;
  footerBackground: string;
  footerText: string;
  footerMutedText: string;
}

export interface TodaysHymn {
  title: string;
  summary?: string;
  reference?: string;
  content: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface PrayerRequest {
  id: string;
  name: string;
  email: string;
  request: string;
  date: string;
  isPrivate: boolean;
}

export interface Testimony {
  id: string;
  name: string;
  content: string;
  date: string;
  approved: boolean;
}

export interface ChurchPublicData {
  announcements: Announcement[];
  serviceSchedule: ServiceScheduleItem[];
  pastorPosts: PastorPost[];
  albums: PhotoAlbum[];
  sermons: Sermon[];
  livestream: LivestreamConfig;
  branding: SiteBranding;
  theme: SiteTheme;
  todaysHymn: TodaysHymn;
  prayerRequests: PrayerRequest[];
  testimonies: Testimony[];
}

export interface ChurchAdminData extends ChurchPublicData {
  users: User[];
  prayerRequests: PrayerRequest[];
}
