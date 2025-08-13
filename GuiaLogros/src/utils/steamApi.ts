const STEAM_API_BASE = 'https://api.steampowered.com';
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

// Steam API utility functions
export class SteamAPI {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  // Get user's game list
  async getUserGames(steamId: string) {
    const url = `${STEAM_API_BASE}/IPlayerService/GetOwnedGames/v0001/?key=${this.apiKey}&steamid=${steamId}&format=json&include_appinfo=true&include_played_free_games=true`;
    
    try {
      const response = await fetch(CORS_PROXY + encodeURIComponent(url));
      const data = await response.json();
      return data.response?.games || [];
    } catch (error) {
      console.error('Error fetching user games:', error);
      throw new Error('Failed to fetch user games from Steam API');
    }
  }

  // Get user's achievements for a specific game
  async getUserAchievements(steamId: string, appId: number) {
    const url = `${STEAM_API_BASE}/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appId}&key=${this.apiKey}&steamid=${steamId}`;
    
    try {
      const response = await fetch(CORS_PROXY + encodeURIComponent(url));
      const data = await response.json();
      
      if (data.playerstats?.success === false) {
        throw new Error('No achievement data available for this game');
      }
      
      return data.playerstats;
    } catch (error) {
      console.error('Error fetching user achievements:', error);
      throw new Error('Failed to fetch achievements from Steam API');
    }
  }

  // Get game schema (achievement definitions)
  async getGameSchema(appId: number) {
    const url = `${STEAM_API_BASE}/ISteamUserStats/GetSchemaForGame/v0002/?key=${this.apiKey}&appid=${appId}`;
    
    try {
      const response = await fetch(CORS_PROXY + encodeURIComponent(url));
      const data = await response.json();
      return data.game;
    } catch (error) {
      console.error('Error fetching game schema:', error);
      throw new Error('Failed to fetch game schema from Steam API');
    }
  }

  // Get user profile info
  async getUserProfile(steamId: string) {
    const url = `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v0002/?key=${this.apiKey}&steamids=${steamId}`;
    
    try {
      const response = await fetch(CORS_PROXY + encodeURIComponent(url));
      const data = await response.json();
      return data.response?.players?.[0] || null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw new Error('Failed to fetch user profile from Steam API');
    }
  }

  // Get global achievement percentages
  async getGlobalAchievementPercentages(appId: number) {
    const url = `${STEAM_API_BASE}/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid=${appId}`;
    
    try {
      const response = await fetch(CORS_PROXY + encodeURIComponent(url));
      const data = await response.json();
      return data.achievementpercentages?.achievements || [];
    } catch (error) {
      console.error('Error fetching global achievement percentages:', error);
      return [];
    }
  }
}

// Utility functions
export const extractSteamId = (input: string): string | null => {
  // Handle different Steam ID formats
  const patterns = [
    /steamcommunity\.com\/profiles\/(\d+)/, // Profile URL
    /steamcommunity\.com\/id\/([^\/]+)/, // Custom URL (needs resolution)
    /^(\d{17})$/, // Direct Steam ID64
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
};

export const formatSteamIconUrl = (appId: number, iconHash: string): string => {
  return `https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${appId}/${iconHash}.jpg`;
};

export const formatSteamAchievementIconUrl = (appId: number, iconHash: string): string => {
  return `https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${appId}/${iconHash}.jpg`;
};

export const formatPlaytime = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours < 24) {
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }
  
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
};

export const calculateCompletionPercentage = (unlocked: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((unlocked / total) * 100);
};

export const sortAchievements = (
  achievements: any[],
  sortBy: 'name' | 'unlock_time' | 'rarity'
): any[] => {
  return [...achievements].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'unlock_time':
        if (!a.unlocked && !b.unlocked) return 0;
        if (!a.unlocked) return 1;
        if (!b.unlocked) return -1;
        return (b.unlockTime || 0) - (a.unlockTime || 0);
      case 'rarity':
        return (a.rarity || 0) - (b.rarity || 0);
      default:
        return 0;
    }
  });
};

export const filterAchievements = (
  achievements: any[],
  filterBy: 'all' | 'locked' | 'unlocked'
): any[] => {
  switch (filterBy) {
    case 'locked':
      return achievements.filter(a => !a.unlocked);
    case 'unlocked':
      return achievements.filter(a => a.unlocked);
    default:
      return achievements;
  }
};

// Mock data for development/testing
export const mockSteamData = {
  user: {
    steamid: '76561198000000000',
    personaname: 'TestUser',
    avatarfull: 'https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg',
    profileurl: 'https://steamcommunity.com/profiles/76561198000000000/',
  },
  games: [
    {
      appid: 730,
      name: 'Counter-Strike 2',
      playtime_forever: 2400,
      img_icon_url: '6b0312cda02f5f777efa2f3318c307ff9acafbb5',
      img_logo_url: '2c59652e28b3c2b49e78df0b98a29b95b5ec1fa0',
      has_community_visible_stats: true,
    },
    {
      appid: 440,
      name: 'Team Fortress 2',
      playtime_forever: 1800,
      img_icon_url: 'e3f595a92552da3d664ad00277fad2107345f743',
      img_logo_url: '07385eb55b5ba974aebbe74d3c99626bda7920b8',
      has_community_visible_stats: true,
    },
  ],
  achievements: {
    730: [
      {
        apiname: 'WIN_PISTOLROUND',
        achieved: 1,
        unlocktime: 1640995200,
        name: 'Pistol Round',
        description: 'Win a pistol round',
        icon: 'https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/730/achievements.jpg',
        icongray: 'https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/730/achievements_gray.jpg',
      },
      {
        apiname: 'WIN_BOMB_DEFUSE',
        achieved: 0,
        unlocktime: 0,
        name: 'Defuse Bomb',
        description: 'Defuse a bomb',
        icon: 'https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/730/achievements.jpg',
        icongray: 'https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/730/achievements_gray.jpg',
      },
    ],
  },
};
