import OpenAI from 'openai';
import type { ProcessedAchievement, AIRecommendation, SteamGame } from '../types';

export class OpenAIService {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true, // Solo para desarrollo - en producción usar proxy
    });
  }

  async generateAchievementRecommendations(
    game: SteamGame,
    lockedAchievements: ProcessedAchievement[],
    unlockedAchievements: ProcessedAchievement[],
    userPlaytime: number
  ): Promise<AIRecommendation[]> {
    const systemPrompt = `You are an expert gaming assistant that helps players complete achievements efficiently. 
    Analyze the provided game data and locked achievements to generate specific, actionable recommendations.
    
    Consider:
    - Player's current progress and playtime
    - Achievement difficulty and rarity
    - Logical progression and dependencies
    - Time investment required
    - Strategic tips and specific methods
    
    Always provide practical, step-by-step guidance that a player can immediately follow.`;

    const userPrompt = `Game: ${game.name}
    Player Playtime: ${Math.round(userPlaytime / 60)} hours
    
    Unlocked Achievements: ${unlockedAchievements.length}
    Locked Achievements: ${lockedAchievements.length}
    
    Recently Unlocked:
    ${unlockedAchievements.slice(-3).map(a => `- ${a.name}: ${a.description}`).join('\n')}
    
    Locked Achievements to Analyze:
    ${lockedAchievements.slice(0, 10).map(a => `- ${a.name}: ${a.description} (Rarity: ${a.rarity || 'Unknown'}%)`).join('\n')}
    
    Please provide specific recommendations for the easiest/most efficient achievements to pursue next, with detailed strategies.`;

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1500,
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return this.parseRecommendations(content, lockedAchievements);
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      throw new Error('Failed to generate AI recommendations');
    }
  }

  async analyzeGameProgress(
    game: SteamGame,
    achievements: ProcessedAchievement[],
    userPlaytime: number
  ): Promise<string> {
    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const totalCount = achievements.length;
    const completionRate = (unlockedCount / totalCount) * 100;

    const systemPrompt = `You are a gaming progress analyst. Provide insights about the player's achievement progress, 
    including strengths, patterns, and suggestions for improvement. Be encouraging but realistic.`;

    const userPrompt = `Game: ${game.name}
    Playtime: ${Math.round(userPlaytime / 60)} hours
    Achievements: ${unlockedCount}/${totalCount} (${completionRate.toFixed(1)}%)
    
    Recent unlocks:
    ${achievements.filter(a => a.unlocked).slice(-5).map(a => `- ${a.name}`).join('\n')}
    
    Provide a brief analysis of the player's progress and general recommendations.`;

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || 'Unable to analyze progress at this time.';
    } catch (error) {
      console.error('Error analyzing game progress:', error);
      return 'Unable to analyze progress at this time.';
    }
  }

  async generateAchievementTips(achievement: ProcessedAchievement, gameName: string): Promise<string> {
    const systemPrompt = `You are an expert gamer providing specific tips for unlocking achievements. 
    Give practical, actionable advice that players can immediately use.`;

    const userPrompt = `Game: ${gameName}
    Achievement: ${achievement.name}
    Description: ${achievement.description}
    Rarity: ${achievement.rarity || 'Unknown'}%
    
    Provide specific tips and strategies for unlocking this achievement.`;

    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 300,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || 'No specific tips available for this achievement.';
    } catch (error) {
      console.error('Error generating achievement tips:', error);
      return 'Unable to generate tips at this time.';
    }
  }

  private parseRecommendations(content: string, achievements: ProcessedAchievement[]): AIRecommendation[] {
    // Implementación básica de parsing - en un proyecto real sería más sofisticada
    const recommendations: AIRecommendation[] = [];
    
    // Buscar patrones en la respuesta de la IA
    const lines = content.split('\n');
    let currentRec: Partial<AIRecommendation> | null = null;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Detectar nuevo achievement
      const achievementMatch = achievements.find(a => 
        trimmed.toLowerCase().includes(a.name.toLowerCase())
      );
      
      if (achievementMatch) {
        if (currentRec) {
          recommendations.push(currentRec as AIRecommendation);
        }
        
        currentRec = {
          achievementId: achievementMatch.id,
          achievementName: achievementMatch.name,
          difficulty: this.extractDifficulty(trimmed),
          estimatedTime: this.extractTime(trimmed),
          strategy: '',
          tips: [],
        };
      } else if (currentRec && trimmed) {
        // Agregar información a la recomendación actual
        if (trimmed.toLowerCase().includes('tip') || trimmed.startsWith('-')) {
          currentRec.tips = currentRec.tips || [];
          currentRec.tips.push(trimmed.replace(/^-\s*/, ''));
        } else {
          currentRec.strategy = currentRec.strategy 
            ? `${currentRec.strategy} ${trimmed}`
            : trimmed;
        }
      }
    }
    
    if (currentRec) {
      recommendations.push(currentRec as AIRecommendation);
    }
    
    return recommendations.slice(0, 5); // Limitar a 5 recomendaciones
  }

  private extractDifficulty(text: string): 'Easy' | 'Medium' | 'Hard' | 'Very Hard' {
    const lower = text.toLowerCase();
    if (lower.includes('very hard') || lower.includes('extremely')) return 'Very Hard';
    if (lower.includes('hard') || lower.includes('difficult')) return 'Hard';
    if (lower.includes('medium') || lower.includes('moderate')) return 'Medium';
    return 'Easy';
  }

  private extractTime(text: string): string {
    const timePatterns = [
      /(\d+)\s*hours?/i,
      /(\d+)\s*minutes?/i,
      /(\d+)\s*days?/i,
    ];
    
    for (const pattern of timePatterns) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }
    
    return 'Unknown';
  }
}

// Utilidades para manejo de errores y fallbacks
export const createMockRecommendations = (achievements: ProcessedAchievement[]): AIRecommendation[] => {
  return achievements.slice(0, 3).map(achievement => ({
    achievementId: achievement.id,
    achievementName: achievement.name,
    difficulty: achievement.rarity && achievement.rarity < 10 ? 'Hard' : 'Medium',
    estimatedTime: achievement.rarity && achievement.rarity < 5 ? '2-4 hours' : '30-60 minutes',
    strategy: `Focus on ${achievement.description.toLowerCase()}. This achievement requires consistent effort and strategic gameplay.`,
    tips: [
      'Check online guides for specific strategies',
      'Practice the required skills in training mode',
      'Play with experienced teammates if possible',
    ],
  }));
};

export const getRecommendationColor = (difficulty: string): string => {
  switch (difficulty) {
    case 'Easy': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
    case 'Medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
    case 'Hard': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20';
    case 'Very Hard': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
    default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
  }
};

export const formatEstimatedTime = (timeString: string): string => {
  // Normalizar formato de tiempo
  const normalized = timeString.toLowerCase();
  if (normalized.includes('unknown')) return 'Time unknown';
  if (normalized.includes('minute')) return timeString;
  if (normalized.includes('hour')) return timeString;
  if (normalized.includes('day')) return timeString;
  return `~${timeString}`;
};
