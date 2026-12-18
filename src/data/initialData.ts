import {
  TimelineEvent,
  GalleryPhoto,
  LoveReason,
  MemoryNote,
  FutureDream,
  Song,
  CelebrationSettings,
  SectionConfig,
  CustomSection,
  MusicConfig,
  CelebrationPayload
} from '../types';
import { BUILT_IN_THEMES } from './themes';

import goldenSunsetImg from '../assets/images/celebration_golden_sunset_1797570373951.jpg';
import candlelightDinnerImg from '../assets/images/celebration_candlelight_dinner_1797570372294.jpg';
import mountainAdventureImg from '../assets/images/celebration_mountain_adventure_1797570376117.jpg';
import floralBouquetImg from '../assets/images/celebration_floral_bouquet_1797570375441.jpg';
import stargazingNightImg from '../assets/images/celebration_stargazing_night_1797570376263.jpg';

export const initialSettings: CelebrationSettings = {
  occasionId: 'anniversary',
  occasionName: 'Special Celebration',
  recipientName: 'My Favorite Person',
  senderName: 'With Love',
  celebrationDate: '2024-06-15',
  countdownMode: 'since',
  partnerName: 'My Favorite Person',
  yourName: 'With Love',
  relationshipStartDate: '2024-06-15T00:00:00',
  customSongUrl: '',

  heroBadgeText: 'Special Celebration',
  heroTitle: 'Celebrating Every Moment With You',
  heroSubheading:
    'A personalized keepsake filled with our favorite memories, heartfelt words, and moments worth remembering forever.',
  introMessage:
    'Every shared laugh, every milestone, and every quiet moment together deserves a place of its own.',
  heroCtaLabel: 'Explore Our Celebration',

  storyBadge: 'Our Chapters',
  storyHeading: 'Our Story & Milestones',
  storySubheading: 'Every milestone along the way is a memory worth treasuring forever.',

  galleryBadge: 'Moments Captured',
  galleryHeading: 'Photo Gallery',
  gallerySubheading: 'Every photograph captures a story of joy, warmth, and shared memories.',

  reasonsBadge: 'Endless Gratitude',
  reasonsHeading: 'Reasons I Appreciate You',
  reasonsSubheading: 'Just a few of the countless things that make you truly one of a kind.',

  letterBadge: 'From My Heart To Yours',
  letterHeading: 'My Letter to You',
  letterGreeting: 'Dearest Favorite Person,',
  letterBody: `From the very moment our paths crossed, everything felt warmer, brighter, and endlessly meaningful. You have a quiet magic in your smile that turns ordinary days into lifelong memories.

Thank you for your warmth, your laughter, your kindness, and for always making the world around you feel brighter. Here is to celebrating you today and every day ahead.`,
  letterClosing: 'With All My Heart',
  letterSignature: 'Always & Forever',

  countdownBadge: 'Every Second Counts',
  countdownHeading: 'Time & Milestones',
  countdownSubheading: 'Counting every unforgettable moment along our journey together.',

  memoriesBadge: 'Pinned Moments',
  memoriesHeading: 'Memories Wall',
  memoriesSubheading: 'Pinned snapshots of our favorite days, spontaneous adventures, and cozy evenings.',

  dreamsBadge: 'Looking Ahead',
  dreamsHeading: 'Future Dreams',
  dreamsSubheading: 'Every dream for tomorrow becomes brighter when shared together.',

  surpriseButtonText: 'Click For A Special Surprise',
  surpriseBadgeText: 'Special Celebration',
  surpriseHeadline: 'You Mean More Than Words Can Say',
  surpriseBody:
    'Thank you for filling every chapter with warmth, laughter, and unforgettable memories.',
  surpriseCloseText: 'Return to Celebration',

  finalQuote: '"Some moments pass by in seconds, while the best ones stay with us forever."',
  finalHeadline: 'Celebrating You Always',
  finalSubtext: 'Crafted with love, especially for you.',
  finalFooterNote: 'Every memory whispers gratitude.'
};

export const initialSections: SectionConfig[] = [
  { id: 'hero', type: 'hero', label: 'Hero / Welcome', enabled: true },
  { id: 'story', type: 'story', label: 'Our Story', enabled: true },
  { id: 'gallery', type: 'gallery', label: 'Photo Gallery', enabled: true },
  { id: 'reasons', type: 'reasons', label: 'Reasons I Appreciate You', enabled: true },
  { id: 'letter', type: 'letter', label: 'Personal Letter', enabled: true },
  { id: 'countdown', type: 'countdown', label: 'Together Time / Countdown', enabled: true },
  { id: 'memories', type: 'memories', label: 'Memories Wall', enabled: true },
  { id: 'dreams', type: 'dreams', label: 'Future Dreams', enabled: true },
  { id: 'surprise', type: 'surprise', label: 'Surprise Button', enabled: true },
  { id: 'final', type: 'final', label: 'Final Message', enabled: true }
];

export const initialTimeline: TimelineEvent[] = [
  {
    id: '1',
    title: 'The Beginning',
    date: 'Chapter One',
    iconName: 'Sparkles',
    image: goldenSunsetImg,
    description:
      'The day everything started—a simple moment that turned into one of the most meaningful chapters of life.'
  },
  {
    id: '2',
    title: 'Unforgettable Conversations',
    date: 'Chapter Two',
    iconName: 'MessageCircleHeart',
    image: candlelightDinnerImg,
    description:
      'Hours vanished like seconds over warm lights, laughter, and stories that made time stand still.'
  },
  {
    id: '3',
    title: 'Chasing Horizons',
    date: 'Chapter Three',
    iconName: 'Camera',
    image: mountainAdventureImg,
    description:
      'Morning mist, scenic overlooks, and discovering just how extraordinary ordinary days become together.'
  },
  {
    id: '4',
    title: 'Celebrations & Milestones',
    date: 'Chapter Four',
    iconName: 'HeartHandshake',
    image: floralBouquetImg,
    description:
      'Small surprises, thoughtful gestures, and honoring every milestone side by side.'
  },
  {
    id: '5',
    title: 'Under the Stars',
    date: 'Today & Beyond',
    iconName: 'Infinity',
    image: stargazingNightImg,
    description:
      'Looking forward to every upcoming chapter, adventure, and quiet evening still waiting for us.'
  }
];

export const initialGallery: GalleryPhoto[] = [
  {
    id: 'g1',
    url: goldenSunsetImg,
    caption: 'Golden hour serenity by the ocean',
    location: 'Coastal Shoreline',
    date: 'Golden Hour'
  },
  {
    id: 'g2',
    url: candlelightDinnerImg,
    caption: 'Warm fairy lights and shared laughter',
    location: 'Garden Table',
    date: 'Evening Celebration'
  },
  {
    id: 'g3',
    url: mountainAdventureImg,
    caption: 'Above the clouds at sunrise',
    location: 'Alpine Overlook',
    date: 'Morning Trail'
  },
  {
    id: 'g4',
    url: floralBouquetImg,
    caption: 'Fresh blooms for a special day',
    location: 'Studio Table',
    date: 'Spring Morning'
  },
  {
    id: 'g5',
    url: stargazingNightImg,
    caption: 'Lantern light beneath a starry sky',
    location: 'Hilltop Picnic',
    date: 'Twilight'
  }
];

export const initialReasons: LoveReason[] = [
  { id: 'r1', emoji: '✨', text: 'Your smile brightens every single room you enter.' },
  { id: 'r2', emoji: '🕊️', text: 'You turn ordinary afternoons into lifelong memories.' },
  { id: 'r3', emoji: '🌟', text: 'Your kindness and patience inspire everyone around you.' },
  { id: 'r4', emoji: '🏡', text: 'Being around you always feels warm, calm, and safe.' },
  { id: 'r5', emoji: '🎶', text: 'Your laughter is easily my favorite sound.' },
  { id: 'r6', emoji: '💐', text: 'You notice the thoughtful details others overlook.' }
];

export const initialMemories: MemoryNote[] = [
  {
    id: 'm1',
    title: 'Sunset Walk by the Shore',
    date: 'Summer Evening',
    image: goldenSunsetImg,
    description: 'Watching the sky shift from amber to rose while waves rolled across the sand.',
    rotation: -2
  },
  {
    id: 'm2',
    title: 'Stargazing Under Lanterns',
    date: 'Clear Night',
    image: stargazingNightImg,
    description: 'Cozy blankets, warm glow, and making wishes beneath a blanket of stars.',
    rotation: 2.5
  },
  {
    id: 'm3',
    title: 'Candlelight Celebration',
    date: 'Special Dinner',
    image: candlelightDinnerImg,
    description: 'String lights overhead, good food, and endless stories around the table.',
    rotation: -1.5
  },
  {
    id: 'm4',
    title: 'Sunrise Over the Peaks',
    date: 'Weekend Escape',
    image: mountainAdventureImg,
    description: 'Early morning chill, golden peaks, and taking in the view together.',
    rotation: 2
  }
];

export const initialDreams: FutureDream[] = [
  {
    id: 'd1',
    emoji: '🌍',
    title: 'Explore New Horizons',
    description: 'Collect passport stamps, scenic train rides, and unforgettable coastal sunsets.'
  },
  {
    id: 'd2',
    emoji: '🏡',
    title: 'Create Warm Traditions',
    description: 'More cozy dinners, Sunday mornings, and celebrations worth repeating every year.'
  },
  {
    id: 'd3',
    emoji: '✨',
    title: 'Celebrate Every Milestone',
    description: 'Big wins, quiet joys, and cheering each other on through every season ahead.'
  }
];

export const initialPlaylist: Song[] = [
  {
    id: 's1',
    title: 'Golden Hour Serenade',
    artist: 'Acoustic Piano',
    albumArt: floralBouquetImg,
    audioUrl:
      'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3'
  },
  {
    id: 's2',
    title: 'Warm Horizon',
    artist: 'Gentle Strings',
    albumArt: goldenSunsetImg,
    audioUrl:
      'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c820f498c8.mp3?filename=romantic-acoustic-guitar-11002.mp3'
  },
  {
    id: 's3',
    title: 'Starlight Reverie',
    artist: 'Evening Melodies',
    albumArt: stargazingNightImg,
    audioUrl:
      'https://cdn.pixabay.com/download/audio/2021/11/25/audio_2d506992d9.mp3?filename=soft-piano-love-story-10885.mp3'
  }
];

export const initialMusicConfig: MusicConfig = {
  enabled: true,
  customSongUrl: '',
  customSongTitle: 'Golden Hour Serenade',
  customArtist: 'Acoustic Piano',
  customAlbumArt: floralBouquetImg,
  playlist: initialPlaylist
};

export const initialCustomSections: CustomSection[] = [];

export function createInitialCelebrationPayload(): CelebrationPayload {
  return {
    settings: { ...initialSettings },
    theme: { ...BUILT_IN_THEMES[0] },
    sections: initialSections.map((s) => ({ ...s })),
    timeline: initialTimeline.map((t) => ({ ...t })),
    gallery: initialGallery.map((g) => ({ ...g })),
    reasons: initialReasons.map((r) => ({ ...r })),
    memories: initialMemories.map((m) => ({ ...m })),
    dreams: initialDreams.map((d) => ({ ...d })),
    customSections: [],
    music: {
      ...initialMusicConfig,
      playlist: initialPlaylist.map((p) => ({ ...p }))
    }
  };
}

/**
 * Hydrates legacy story payloads (including older Girlfriend's Day stories)
 * into the universal CelebrationPayload format without breaking existing data.
 */
export function hydrateLegacyPayload(raw: any): CelebrationPayload {
  const defaults = createInitialCelebrationPayload();
  if (!raw || typeof raw !== 'object') return defaults;

  const rawSettings = raw.settings || {};
  const hydratedSettings: CelebrationSettings = {
    ...defaults.settings,
    ...rawSettings,
    recipientName: rawSettings.recipientName || rawSettings.partnerName || defaults.settings.recipientName,
    senderName: rawSettings.senderName || rawSettings.yourName || defaults.settings.senderName,
    partnerName: rawSettings.partnerName || rawSettings.recipientName || defaults.settings.partnerName,
    yourName: rawSettings.yourName || rawSettings.senderName || defaults.settings.yourName,
    celebrationDate:
      rawSettings.celebrationDate ||
      (rawSettings.relationshipStartDate ? String(rawSettings.relationshipStartDate).split('T')[0] : defaults.settings.celebrationDate)
  };

  // If legacy story had no sections config, build default sections (without lovemeter)
  const hydratedSections: SectionConfig[] =
    Array.isArray(raw.sections) && raw.sections.length > 0
      ? raw.sections
      : defaults.sections;

  return {
    settings: hydratedSettings,
    theme: raw.theme ? { ...defaults.theme, ...raw.theme } : defaults.theme,
    sections: hydratedSections,
    timeline: Array.isArray(raw.timeline) ? raw.timeline : defaults.timeline,
    gallery: Array.isArray(raw.gallery) ? raw.gallery : defaults.gallery,
    reasons: Array.isArray(raw.reasons) ? raw.reasons : defaults.reasons,
    memories: Array.isArray(raw.memories) ? raw.memories : defaults.memories,
    dreams: Array.isArray(raw.dreams) ? raw.dreams : defaults.dreams,
    customSections: Array.isArray(raw.customSections) ? raw.customSections : [],
    music: raw.music
      ? {
          ...defaults.music,
          ...raw.music,
          customSongUrl: raw.music.customSongUrl ?? rawSettings.customSongUrl ?? ''
        }
      : {
          ...defaults.music,
          customSongUrl: rawSettings.customSongUrl || ''
        }
  };
}
