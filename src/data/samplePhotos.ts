import { MoodCluster, PhotoItem } from '../types/photon';
import { EDITORIAL_PLATES } from '../utils/editorialPlates';

const DEFAULT_HANDLE = '@photon.studio';

/**
 * Curated out-of-the-box Photon visual memory dataset (26 memories)
 * distributed across Today, Yesterday, Friday, January 2026, December 2025,
 * and November 2025. Uses the 6 bespoke studio-generated photographs for hero
 * and above-the-fold moments plus self-contained fine-art plates.
 */
export const SAMPLE_PHOTOS: PhotoItem[] = [
  // === TODAY (8 photos: 2 full 4-col rows) ===
  {
    id: 'p-today-1',
    src: EDITORIAL_PLATES.goldenRidgeSilhouette,
    title: 'Wind Across the Ridge',
    date: '2026-01-05',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#D9984A',
    moodHint: 'Warm golden backlit silhouette on mountain ridge at sunset',
  },
  {
    id: 'p-today-2',
    src: '/src/assets/images/iced_coffee_dappled_1796847136920.jpg',
    title: 'Dappled Afternoon Pour',
    date: '2026-01-05',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#C9833C',
    moodHint: 'Iced coffee glass in dappled golden hour sunlight through green foliage',
    isFavorite: true,
  },
  {
    id: 'p-today-3',
    src: '/src/assets/images/twilight_alpine_skiing_1796847137092.jpg',
    title: 'Cobalt Powder Descent',
    date: '2026-01-04',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#3B6EB5',
    moodHint: 'Twilight alpine skier silhouette carving deep blue snow',
  },
  {
    id: 'p-today-4',
    src: '/src/assets/images/night_tennis_stadium_1796847139192.jpg',
    title: 'Under Stadium Floodlights',
    date: '2026-01-03',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#D69A4C',
    moodHint: 'Night tennis serve under warm stadium lights and dark sky',
  },
  {
    id: 'p-today-5',
    src: EDITORIAL_PLATES.dimGallerySalon,
    title: 'The Quiet Salon',
    date: '2026-01-02',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#9E7444',
    moodHint: 'Dimly lit gallery wall interior with warm framed oil paintings',
  },
  {
    id: 'p-today-6',
    src: EDITORIAL_PLATES.blueStudyWall,
    title: 'Teal Frame Archive',
    date: '2026-01-02',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#3B7282',
    moodHint: 'Eclectic gallery wall interior with amber sofa pillows',
  },
  {
    id: 'p-today-7',
    src: '/src/assets/images/spotlight_hand_darkness_1796847139791.jpg',
    title: 'Study in Tungsten',
    date: '2026-01-01',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#C9864B',
    moodHint: 'Dramatic spotlight illuminating an open hand in pure darkness',
    isFavorite: true,
  },
  {
    id: 'p-today-8',
    src: EDITORIAL_PLATES.duskProfilePortrait,
    title: 'Silence Before Dusk',
    date: '2026-01-01',
    relativeGroup: 'Today',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#B58B52',
    moodHint: 'Minimalist warm rim-lit silhouette portrait at twilight',
  },

  // === YESTERDAY (6 photos: 4 + 2 matching reference rhythm) ===
  {
    id: 'p-yest-1',
    src: EDITORIAL_PLATES.crimsonTaillightBlur,
    title: 'Afterglow Velocity',
    date: '2025-12-27',
    relativeGroup: 'Yesterday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#E04F33',
    moodHint: 'Motion-blurred sports car taillights streaking across misty dusk',
  },
  {
    id: 'p-yest-2',
    src: EDITORIAL_PLATES.chalkGtMotion,
    title: 'Chalk Through Pines',
    date: '2025-12-26',
    relativeGroup: 'Yesterday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#8B947E',
    moodHint: 'Panning white grand tourer speeding past blurred forest',
  },
  {
    id: 'p-yest-3',
    src: EDITORIAL_PLATES.canyonDuskGt,
    title: 'Canyon Switchback',
    date: '2025-12-25',
    relativeGroup: 'Yesterday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#5B7EB3',
    moodHint: 'Red sports car climbing desert ridge under deep twilight sky',
  },
  {
    id: 'p-yest-4',
    src: '/src/assets/images/dusk_formula_motion_1796847139716.jpg',
    title: 'Monza at Last Light',
    date: '2025-12-24',
    relativeGroup: 'Yesterday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#E57A34',
    moodHint: 'Motion-blurred Formula 1 car speeding through golden sunset',
    isFavorite: true,
  },
  {
    id: 'p-yest-5',
    src: EDITORIAL_PLATES.silverApexDuo,
    title: 'Monochrome Apex',
    date: '2025-12-23',
    relativeGroup: 'Yesterday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#8E94A0',
    moodHint: 'Black and white aerial shot of twin race cars in formation',
  },
  {
    id: 'p-yest-6',
    src: EDITORIAL_PLATES.midnightTrackRed,
    title: 'Crimson on Slate',
    date: '2025-12-22',
    relativeGroup: 'Yesterday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#B83333',
    moodHint: 'Minimalist red coupe isolated on dark obsidian asphalt',
  },

  // === FRIDAY (4 photos) ===
  {
    id: 'p-fri-1',
    src: EDITORIAL_PLATES.thresholdSilhouette,
    title: 'Threshold in White',
    date: '2025-12-21',
    relativeGroup: 'Friday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#9AA3B5',
    moodHint: 'Lone figure standing inside a glowing doorway against darkness',
  },
  {
    id: 'p-fri-2',
    src: EDITORIAL_PLATES.cyanTransitBlur,
    title: 'Midnight Express',
    date: '2025-12-19',
    relativeGroup: 'Friday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#2A93C9',
    moodHint: 'Long exposure cyan and amber transit lights at night',
  },
  {
    id: 'p-fri-3',
    src: EDITORIAL_PLATES.amberCorridor,
    title: 'Amber Passage',
    date: '2025-12-17',
    relativeGroup: 'Friday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#C47E38',
    moodHint: 'Soft-focus silhouette moving down a warm ochre corridor',
  },
  {
    id: 'p-fri-4',
    src: EDITORIAL_PLATES.velvetQuiet,
    title: 'Nocturne in Plum',
    date: '2025-12-15',
    relativeGroup: 'Friday',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#9E4B76',
    moodHint: 'Moody violet-plum dark studio portrait',
  },

  // === DECEMBER 2025 FEATURED MEMORIES (including iconic 28 December, 2025) ===
  {
    id: 'p-dec-28',
    src: '/src/assets/images/perfect_pose_amber_1796847136644.jpg',
    title: 'The Perfect Pose',
    date: '2025-12-28',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#E88D4F',
    moodHint: 'Warm burnt amber orange backlit studio silhouette portrait',
    isFavorite: true,
  },
  {
    id: 'p-dec-29',
    src: EDITORIAL_PLATES.sunlitCanopyPortrait,
    title: 'Golden Canopy',
    date: '2025-12-29',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#D6A65C',
    moodHint: 'Warm dappled sunlight portrait beneath amber leaves',
  },
  {
    id: 'p-dec-30',
    src: EDITORIAL_PLATES.botanicalPortrait,
    title: 'Garden After Rain',
    date: '2025-12-30',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#5D8E58',
    moodHint: 'Editorial portrait framed by deep emerald botanical shadows',
  },
  {
    id: 'p-dec-31',
    src: EDITORIAL_PLATES.coastalBreezePortrait,
    title: 'Last Morning of the Year',
    date: '2025-12-31',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#668BA8',
    moodHint: 'Cool winter coastal light portrait on New Year Eve',
  },
  {
    id: 'p-dec-18',
    src: EDITORIAL_PLATES.crimsonBalaclava,
    title: 'Crimson Solitude',
    date: '2025-12-18',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#C43844',
    moodHint: 'Editorial winter portrait in crimson against slate twilight',
  },
  {
    id: 'p-dec-12',
    src: EDITORIAL_PLATES.windowSunbeam,
    title: 'Geometry of Four O’Clock',
    date: '2025-12-12',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#D6A058',
    moodHint: 'Diagonal afternoon sunbeam slicing across a dark timber wall',
  },
  {
    id: 'p-dec-08',
    src: EDITORIAL_PLATES.neonDualPortrait,
    title: 'Split Horizon Light',
    date: '2025-12-08',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#3B96D4',
    moodHint: 'Dual-tone cobalt and amber studio lighting study',
  },
  {
    id: 'p-dec-05',
    src: EDITORIAL_PLATES.emberSilhouette,
    title: 'Ember Horizon',
    date: '2025-12-05',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#E86C34',
    moodHint: 'Deep orange studio silhouette radiating warm heat',
  },
  {
    id: 'p-dec-02',
    src: EDITORIAL_PLATES.moonlitOceanSwell,
    title: 'Still Water Nocturne',
    date: '2025-12-02',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#487CB0',
    moodHint: 'Moonlit indigo sea horizon in winter stillness',
  },
  {
    id: 'p-nov-28',
    src: EDITORIAL_PLATES.cobaltMoonProfile,
    title: 'Winter Moon Silhouette',
    date: '2025-11-28',
    creatorHandle: DEFAULT_HANDLE,
    accentColor: '#5B84B1',
    moodHint: 'Minimalist cobalt silhouette framed against cool dusk sky',
  },
];

export const DEFAULT_CLUSTERS: MoodCluster[] = [
  {
    id: 'cluster-amber',
    name: 'Warm Amber & Golden Hour',
    subtitle: 'Sun-drenched silhouettes, roasted espresso tones, and tungsten warmth.',
    accentColor: '#E88D4F',
    photoIds: ['p-dec-28', 'p-today-2', 'p-today-1', 'p-yest-4', 'p-dec-05', 'p-dec-12'],
    isFavorite: true,
  },
  {
    id: 'cluster-motion',
    name: 'Midnight Motion',
    subtitle: 'Long-exposure motorsport trails, twilight powder, and stadium energy.',
    accentColor: '#3B6EB5',
    photoIds: ['p-yest-4', 'p-today-3', 'p-today-4', 'p-yest-1', 'p-yest-2', 'p-fri-2'],
    isFavorite: false,
  },
  {
    id: 'cluster-silhouettes',
    name: 'Minimalist Silhouettes',
    subtitle: 'Chiaroscuro figures emerging from deep obsidian shadows.',
    accentColor: '#C9864B',
    photoIds: ['p-dec-28', 'p-today-7', 'p-today-8', 'p-fri-1', 'p-dec-08', 'p-nov-28'],
    isFavorite: true,
  },
  {
    id: 'cluster-interiors',
    name: 'Quiet Interiors & Studies',
    subtitle: 'Intimate framed rooms, soft corridors, and late-afternoon light shafts.',
    accentColor: '#9E7444',
    photoIds: ['p-today-5', 'p-today-6', 'p-fri-3', 'p-dec-12', 'p-dec-29', 'p-dec-30'],
    isFavorite: false,
  },
];

export function formatDetailDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const monthName = dateObj.toLocaleString('en-US', { month: 'long' });
  return `${d} ${monthName}, ${y}`;
}

export function getDayNumber(isoDate: string): number {
  const parts = isoDate.split('-');
  return Number(parts[2] || 1);
}

export function formatMonthYear(year: number, monthIndex: number): string {
  const dateObj = new Date(year, monthIndex, 1);
  return dateObj.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}
