export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  iconName: string;
  image: string;
  description: string;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  date?: string;
  location?: string;
}

export interface LoveReason {
  id: string;
  emoji: string;
  text: string;
}

export interface MemoryNote {
  id: string;
  title: string;
  date: string;
  image: string;
  description: string;
  rotation: number;
}

export interface FutureDream {
  id: string;
  emoji: string;
  title: string;
  description: string;
  targetYear?: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  albumArt: string;
  audioUrl: string;
}

export type OccasionId =
  | 'girlfriends-day'
  | 'boyfriends-day'
  | 'valentines-day'
  | 'anniversary'
  | 'birthday'
  | 'proposal'
  | 'wedding-anniversary'
  | 'friendship-day'
  | 'mothers-day'
  | 'fathers-day'
  | 'appreciation-day'
  | 'just-because'
  | 'custom';

export interface CelebrationSettings {
  occasionId: OccasionId;
  occasionName: string;
  recipientName: string;
  senderName: string;
  celebrationDate: string;
  countdownMode: 'since' | 'until';
  // Legacy compatibility aliases
  partnerName: string;
  yourName: string;
  relationshipStartDate: string;
  customSongUrl: string;

  // Hero & Intro
  heroBadgeText: string;
  heroTitle: string;
  heroSubheading: string;
  introMessage: string;
  heroCtaLabel: string;

  // Section headings & copy
  storyBadge: string;
  storyHeading: string;
  storySubheading: string;

  galleryBadge: string;
  galleryHeading: string;
  gallerySubheading: string;

  reasonsBadge: string;
  reasonsHeading: string;
  reasonsSubheading: string;

  letterBadge: string;
  letterHeading: string;
  letterGreeting: string;
  letterBody: string;
  letterClosing: string;
  letterSignature: string;

  countdownBadge: string;
  countdownHeading: string;
  countdownSubheading: string;

  memoriesBadge: string;
  memoriesHeading: string;
  memoriesSubheading: string;

  dreamsBadge: string;
  dreamsHeading: string;
  dreamsSubheading: string;

  surpriseButtonText: string;
  surpriseBadgeText: string;
  surpriseHeadline: string;
  surpriseBody: string;
  surpriseCloseText: string;

  finalQuote: string;
  finalHeadline: string;
  finalSubtext: string;
  finalFooterNote: string;
}

export type RomanticSettings = CelebrationSettings;

export type ParticleEffectType =
  | 'hearts'
  | 'petals'
  | 'flowers'
  | 'stars'
  | 'confetti'
  | 'sparkles'
  | 'none';

export interface ThemeConfig {
  id: string;
  name: string;
  isLight: boolean;
  backgroundType: 'gradient' | 'solid' | 'image' | 'video';
  backgroundColor: string;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  gradientAngle: number;
  backgroundImageUrl: string;
  backgroundVideoUrl: string;
  backgroundOverlayOpacity: number;
  textColor: string;
  mutedTextColor: string;
  accentColor: string;
  secondaryAccentColor: string;
  buttonBgColor: string;
  buttonBgToColor: string;
  buttonTextColor: string;
  buttonStyle: 'pill' | 'rounded' | 'sharp';
  cardBgColor: string;
  cardOpacity: number;
  cardBorderColor: string;
  cardStyle: 'glass' | 'solid' | 'outline' | 'editorial';
  borderRadius: number;
  displayFont: string;
  serifFont: string;
  bodyFont: string;
  animationStyle: 'float' | 'pulse' | 'crisp';
  particleEffect: ParticleEffectType;
  cursorTrailEnabled: boolean;
  decorativeIcon: 'heart' | 'sparkles' | 'flower' | 'star' | 'cake' | 'crown';
}

export interface SavedThemeRecord {
  id: string;
  ownerId: string;
  name: string;
  config: ThemeConfig;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BuiltInSectionType =
  | 'hero'
  | 'story'
  | 'gallery'
  | 'reasons'
  | 'letter'
  | 'countdown'
  | 'memories'
  | 'dreams'
  | 'surprise'
  | 'final'
  | 'lovemeter';

export interface SectionConfig {
  id: string;
  type: BuiltInSectionType | 'custom';
  label: string;
  enabled: boolean;
  customSectionId?: string;
}

export type CustomSectionLayout =
  | 'text'
  | 'image-text'
  | 'full-image'
  | 'gallery'
  | 'quote'
  | 'video'
  | 'timeline'
  | 'message-card';

export interface CustomSectionItem {
  id: string;
  title?: string;
  date?: string;
  imageUrl?: string;
  caption?: string;
  description?: string;
}

export interface CustomSection {
  id: string;
  layout: CustomSectionLayout;
  badge?: string;
  heading: string;
  subheading?: string;
  body: string;
  imageUrl?: string;
  imageCaption?: string;
  videoUrl?: string;
  quoteAuthor?: string;
  items?: CustomSectionItem[];
}

export interface MusicConfig {
  enabled: boolean;
  customSongUrl: string;
  customSongTitle: string;
  customArtist: string;
  customAlbumArt: string;
  playlist: Song[];
}

export interface CelebrationPayload {
  settings: CelebrationSettings;
  theme: ThemeConfig;
  sections: SectionConfig[];
  timeline: TimelineEvent[];
  gallery: GalleryPhoto[];
  reasons: LoveReason[];
  memories: MemoryNote[];
  dreams: FutureDream[];
  customSections: CustomSection[];
  music: MusicConfig;
}

export interface CelebrationRecord {
  id: string;
  ownerId: string;
  title: string;
  occasionType: string;
  isPublished: boolean;
  publishedId: string;
  draftData: CelebrationPayload;
  createdAt?: unknown;
  updatedAt?: unknown;
}
