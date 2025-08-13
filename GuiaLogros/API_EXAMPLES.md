# 🔧 Ejemplos de Uso de APIs

## 📡 Steam Web API

### Obtener Juegos de Usuario
```javascript
import { SteamAPI } from './utils/steamApi';

const steamApi = new SteamAPI('YOUR_API_KEY');

// Obtener biblioteca de juegos
const games = await steamApi.getUserGames('76561198000000000');
console.log('Juegos encontrados:', games.length);

// Filtrar juegos con logros
const gamesWithAchievements = games.filter(game => game.has_community_visible_stats);
```

### Obtener Logros de Juego
```javascript
// Obtener logros del usuario para CS2 (appid: 730)
const achievements = await steamApi.getUserAchievements('76561198000000000', 730);

// Obtener esquema de logros (nombres, descripciones, iconos)
const schema = await steamApi.getGameSchema(730);

// Combinar datos
const processedAchievements = achievements.achievements.map(achievement => {
  const schemaAchievement = schema.availableGameStats.achievements.find(
    s => s.name === achievement.apiname
  );
  
  return {
    id: achievement.apiname,
    name: schemaAchievement?.displayName || achievement.apiname,
    description: schemaAchievement?.description || 'Sin descripción',
    unlocked: achievement.achieved === 1,
    unlockTime: achievement.unlocktime ? new Date(achievement.unlocktime * 1000) : null,
    icon: schemaAchievement?.icon,
    iconGray: schemaAchievement?.icongray,
  };
});
```

### Obtener Estadísticas Globales
```javascript
// Obtener porcentajes globales de logros
const globalStats = await steamApi.getGlobalAchievementPercentages(730);

// Encontrar logros más raros
const rareAchievements = globalStats
  .filter(stat => stat.percent < 5)
  .sort((a, b) => a.percent - b.percent);

console.log('Logros más raros:', rareAchievements);
```

## 🤖 OpenAI API

### Generar Recomendaciones
```javascript
import { OpenAIService } from './utils/openai';

const openaiService = new OpenAIService('YOUR_OPENAI_API_KEY');

const game = {
  name: 'Counter-Strike 2',
  appid: 730,
  playtime_forever: 2400 // 40 horas
};

const lockedAchievements = [
  {
    id: 'WIN_BOMB_DEFUSE',
    name: 'Defuse Bomb',
    description: 'Defuse a bomb',
    rarity: 25.5
  }
];

const unlockedAchievements = [
  {
    id: 'WIN_PISTOLROUND',
    name: 'Pistol Round',
    description: 'Win a pistol round',
    unlocked: true
  }
];

// Generar recomendaciones personalizadas
const recommendations = await openaiService.generateAchievementRecommendations(
  game,
  lockedAchievements,
  unlockedAchievements,
  game.playtime_forever
);

console.log('Recomendaciones:', recommendations);
```

### Análisis de Progreso
```javascript
// Analizar progreso general del jugador
const analysis = await openaiService.analyzeGameProgress(
  game,
  [...lockedAchievements, ...unlockedAchievements],
  game.playtime_forever
);

console.log('Análisis:', analysis);
```

### Tips Específicos
```javascript
// Obtener tips para un logro específico
const achievement = {
  id: 'WIN_BOMB_DEFUSE',
  name: 'Expert Marksman',
  description: 'Get 1000 headshots',
  rarity: 5.2
};

const tips = await openaiService.generateAchievementTips(achievement, 'Counter-Strike 2');
console.log('Tips:', tips);
```

## 🎯 Casos de Uso Completos

### 1. Análisis Completo de Juego
```javascript
async function analyzeGame(steamId, appId) {
  const steamApi = new SteamAPI(process.env.VITE_STEAM_API_KEY);
  
  // 1. Obtener datos del juego
  const [userGames, achievements, schema, globalStats] = await Promise.all([
    steamApi.getUserGames(steamId),
    steamApi.getUserAchievements(steamId, appId),
    steamApi.getGameSchema(appId),
    steamApi.getGlobalAchievementPercentages(appId)
  ]);
  
  const game = userGames.find(g => g.appid === appId);
  
  // 2. Procesar logros
  const processedAchievements = processAchievements(
    achievements.achievements,
    schema.availableGameStats.achievements,
    globalStats
  );
  
  // 3. Calcular estadísticas
  const stats = {
    total: processedAchievements.length,
    unlocked: processedAchievements.filter(a => a.unlocked).length,
    rare: processedAchievements.filter(a => a.rarity < 10).length,
    hidden: processedAchievements.filter(a => a.hidden).length,
    completion: 0
  };
  
  stats.completion = Math.round((stats.unlocked / stats.total) * 100);
  
  return {
    game,
    achievements: processedAchievements,
    stats
  };
}
```

### 2. Sistema de Recomendaciones Inteligente
```javascript
async function getSmartRecommendations(gameData, userPreferences = {}) {
  const openaiService = new OpenAIService(process.env.VITE_OPENAI_API_KEY);
  
  const lockedAchievements = gameData.achievements.filter(a => !a.unlocked);
  
  // Filtrar por dificultad preferida
  const filteredAchievements = userPreferences.maxDifficulty
    ? lockedAchievements.filter(a => a.rarity >= userPreferences.maxDifficulty)
    : lockedAchievements;
  
  // Priorizar por criterios
  const prioritized = filteredAchievements.sort((a, b) => {
    // Más comunes primero (más fáciles)
    if (userPreferences.easyFirst) {
      return (b.rarity || 0) - (a.rarity || 0);
    }
    // Más raros primero (más desafiantes)
    return (a.rarity || 100) - (b.rarity || 100);
  });
  
  // Generar recomendaciones con IA
  const recommendations = await openaiService.generateAchievementRecommendations(
    gameData.game,
    prioritized.slice(0, 5), // Top 5
    gameData.achievements.filter(a => a.unlocked),
    gameData.game.playtime_forever
  );
  
  return recommendations;
}
```

### 3. Tracking de Progreso en Tiempo Real
```javascript
class ProgressTracker {
  constructor(steamId, appId) {
    this.steamId = steamId;
    this.appId = appId;
    this.steamApi = new SteamAPI(process.env.VITE_STEAM_API_KEY);
    this.lastCheck = Date.now();
  }
  
  async checkForNewAchievements() {
    const currentAchievements = await this.steamApi.getUserAchievements(
      this.steamId, 
      this.appId
    );
    
    // Comparar con última verificación
    const newUnlocks = currentAchievements.achievements.filter(achievement => 
      achievement.achieved === 1 && 
      achievement.unlocktime * 1000 > this.lastCheck
    );
    
    if (newUnlocks.length > 0) {
      this.onNewAchievements(newUnlocks);
    }
    
    this.lastCheck = Date.now();
    return newUnlocks;
  }
  
  onNewAchievements(achievements) {
    achievements.forEach(achievement => {
      console.log(`🏆 ¡Nuevo logro desbloqueado! ${achievement.apiname}`);
      // Mostrar notificación, actualizar UI, etc.
    });
  }
  
  startAutoCheck(intervalMs = 30000) {
    setInterval(() => {
      this.checkForNewAchievements();
    }, intervalMs);
  }
}
```

## 🛠️ Utilities y Helpers

### Formateo de Datos
```javascript
// Formatear tiempo de juego
export const formatPlaytime = (minutes) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
};

// Calcular dificultad basada en rareza
export const getDifficultyFromRarity = (rarity) => {
  if (rarity < 5) return 'Very Hard';
  if (rarity < 15) return 'Hard';
  if (rarity < 50) return 'Medium';
  return 'Easy';
};

// Estimar tiempo para completar
export const estimateCompletionTime = (achievement, userPlaytime) => {
  const difficulty = getDifficultyFromRarity(achievement.rarity);
  const baseTime = {
    'Easy': 30,
    'Medium': 120,
    'Hard': 300,
    'Very Hard': 600
  }[difficulty];
  
  // Ajustar basado en experiencia del jugador
  const experienceMultiplier = userPlaytime > 100 ? 0.8 : 1.2;
  
  return Math.round(baseTime * experienceMultiplier);
};
```

### Manejo de Errores
```javascript
export class APIError extends Error {
  constructor(message, type, details) {
    super(message);
    this.type = type;
    this.details = details;
  }
}

export const handleAPIError = (error) => {
  if (error.response?.status === 403) {
    throw new APIError(
      'API key inválida o sin permisos',
      'AUTHORIZATION_ERROR',
      error.response.data
    );
  }
  
  if (error.response?.status === 429) {
    throw new APIError(
      'Límite de API excedido. Intenta más tarde',
      'RATE_LIMIT_ERROR',
      error.response.headers
    );
  }
  
  throw new APIError(
    'Error de conexión con la API',
    'NETWORK_ERROR',
    error.message
  );
};
```

## 📝 Notas Importantes

### Rate Limits
- **Steam API**: 10,000 requests/día
- **OpenAI API**: Depende del plan (3 RPM en free tier)

### CORS
- Steam API requiere CORS proxy para navegador
- OpenAI API funciona directamente con `dangerouslyAllowBrowser: true`

### Caching
- Implementar cache para reducir requests repetidos
- Steam datos cambian poco frecuentemente
- IA responses pueden cachearse por logro específico

### Seguridad
- **Nunca** exponer API keys en código cliente
- Usar variables de entorno
- Considerar proxy server para producción
