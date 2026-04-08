export type Platform = 'linkedin' | 'twitter' | 'instagram';

export interface TrendingTopic {
  id: string;
  title: string;
  summary: string;
  sourceUrl?: string;
  category: string;
  timestamp: string;
}

export interface GeneratedPost {
  platform: Platform;
  content: string;
  hashtags: string[];
  imagePrompt?: string;
  imageUrl?: string;
}

export interface ContentStrategy {
  topic: TrendingTopic | CustomTopic;
  posts: GeneratedPost[];
}

export interface CustomTopic {
  id: string;
  title: string;
  summary: string;
  category: 'Custom';
  timestamp: string;
  tone: string;
  goal: string;
  includeEmojis: boolean;
}

export interface Checkpoint extends ContentStrategy {
  id: string;
  savedAt: string;
}
