// Steam API Types
export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number;
  img_icon_url: string;
  img_logo_url: string;
  has_community_visible_stats?: boolean;
}

export interface SteamAchievement {
  apiname: string;
  achieved: number;
  unlocktime: number;
  name?: string;
  description?: string;
  icon?: string;
  icongray?: string;
}

export interface SteamPlayerAchievements {
  steamID: string;
  gameName: string;
  achievements: SteamAchievement[];
  success: boolean;
}

export interface SteamGameSchema {
  game: {
    gameName: string;
    gameVersion: string;
    availableGameStats: {
      achievements: SteamSchemaAchievement[];
    };
  };
}

export interface SteamSchemaAchievement {
  name: string;
  defaultvalue: number;
  displayName: string;
  hidden: number;
  description: string;
  icon: string;
  icongray: string;
}

// App Types
export interface GameProgress {
  appId: number;
  gameName: string;
  totalAchievements: number;
  unlockedAchievements: number;
  percentage: number;
  lastPlayed?: Date;
  playtimeHours: number;
}

export interface ProcessedAchievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  iconGray: string;
  unlocked: boolean;
  unlockTime?: Date;
  hidden: boolean;
  rarity?: number; // Percentage of players who have this achievement
}

export interface AIRecommendation {
  achievementId: string;
  achievementName: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Very Hard';
  estimatedTime: string;
  strategy: string;
  tips: string[];
  prerequisites?: string[];
  relatedAchievements?: string[];
}

export interface UserProfile {
  steamId: string;
  personaName: string;
  avatarUrl: string;
  profileUrl: string;
  games: SteamGame[];
}

// UI Types
export interface ThemeContext {
  isDark: boolean;
  toggleTheme: () => void;
}

export interface AppSettings {
  steamApiKey?: string;
  openaiApiKey?: string;
  autoRefresh: boolean;
  showHiddenAchievements: boolean;
  sortBy: 'name' | 'unlock_time' | 'rarity';
  filterBy: 'all' | 'locked' | 'unlocked';
}

// API Response Types
export interface SteamApiResponse<T> {
  response: T;
}

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: OpenAIMessage;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// Error Types
export interface AppError {
  type: 'STEAM_API_ERROR' | 'OPENAI_API_ERROR' | 'NETWORK_ERROR' | 'VALIDATION_ERROR';
  message: string;
  details?: any;
}

// Analytics Types
export interface AnalyticsData {
  totalGames: number;
  totalAchievements: number;
  completionRate: number;
  averageGameCompletion: number;
  hardestAchievements: ProcessedAchievement[];
  recentUnlocks: ProcessedAchievement[];
  gamesByGenre: Record<string, number>;
  progressOverTime: { date: string; achievements: number }[];
}

export default {};
