export type ActiveTab = 'home' | 'calendar' | 'studio';

export type DetailOrigin = 'home' | 'calendar' | 'studio' | 'collections';

export interface PhotoItem {
  id: string;
  src: string;
  title: string;
  /** ISO YYYY-MM-DD */
  date: string;
  /** Optional relative group override for chronological feed ("Today" | "Yesterday" | "Friday") */
  relativeGroup?: 'Today' | 'Yesterday' | 'Friday';
  creatorHandle: string;
  accentColor: string;
  moodHint: string;
  isFavorite?: boolean;
  isUserCreated?: boolean;
}

export interface MoodCluster {
  id: string;
  name: string;
  subtitle: string;
  accentColor: string;
  photoIds: string[];
  isFavorite?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
