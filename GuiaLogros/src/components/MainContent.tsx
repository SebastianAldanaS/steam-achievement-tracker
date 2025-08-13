import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  useUser, 
  useGame, 
  useSettings, 
  useLoading, 
  useErrors 
} from '../contexts/AppContext';
import { SteamAPI, mockSteamData, extractSteamId } from '../utils/steamApi';
import { OpenAIService, createMockRecommendations } from '../utils/openai';
import { AchievementGrid, AchievementStats } from './AchievementGrid';
import SteamConnector from './SteamConnector.tsx';
import GameSelector from './GameSelector.tsx';
import AIRecommendations from './AIRecommendations.tsx';
import type { ProcessedAchievement, SteamGame } from '../types';

const MainContent: React.FC = () => {
  const { user, setUser } = useUser();
  const { selectedGame, gameAchievements, setSelectedGame, setGameAchievements, setAIRecommendations } = useGame();
  const { settings } = useSettings();
  const { loading, setLoading } = useLoading();
  const { addError } = useErrors();

  const [steamApi, setSteamApi] = useState<SteamAPI | null>(null);
  const [openaiService, setOpenaiService] = useState<OpenAIService | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'ai'>('overview');

  // Inicializar APIs cuando se configuran las claves
  useEffect(() => {
    console.log('Settings changed:', settings);
    
    if (settings.steamApiKey) {
      console.log('Initializing Steam API with key:', settings.steamApiKey ? 'Present' : 'Missing');
      setSteamApi(new SteamAPI(settings.steamApiKey));
    } else {
      console.log('No Steam API key found, using mock data');
      setSteamApi(null);
    }
    
    if (settings.openaiApiKey) {
      console.log('Initializing OpenAI API with key:', settings.openaiApiKey ? 'Present' : 'Missing');
      setOpenaiService(new OpenAIService(settings.openaiApiKey));
    } else {
      console.log('No OpenAI API key found, using mock recommendations');
      setOpenaiService(null);
    }
  }, [settings.steamApiKey, settings.openaiApiKey]);

  // Cargar logros cuando se selecciona un juego
  useEffect(() => {
    if (selectedGame && user && steamApi) {
      loadGameAchievements(selectedGame);
    }
  }, [selectedGame, user, steamApi]);

  const loadGameAchievements = async (game: SteamGame) => {
    if (!user || !steamApi) return;

    setLoading('achievements', true);
    try {
      const [achievementsData, schemaData, globalStats] = await Promise.all([
        steamApi.getUserAchievements(user.steamId, game.appid),
        steamApi.getGameSchema(game.appid),
        steamApi.getGlobalAchievementPercentages(game.appid)
      ]);

      // Procesar y combinar datos de logros
      const processedAchievements: ProcessedAchievement[] = achievementsData.achievements?.map((achievement: any) => {
        const schemaAchievement = schemaData?.availableGameStats?.achievements?.find(
          (schema: any) => schema.name === achievement.apiname
        );
        const globalStat = globalStats?.find((stat: any) => stat.name === achievement.apiname);

        return {
          id: achievement.apiname,
          name: schemaAchievement?.displayName || achievement.apiname,
          description: schemaAchievement?.description || 'Sin descripción',
          icon: schemaAchievement?.icon || '',
          iconGray: schemaAchievement?.icongray || '',
          unlocked: achievement.achieved === 1,
          unlockTime: achievement.unlocktime ? new Date(achievement.unlocktime * 1000) : undefined,
          hidden: schemaAchievement?.hidden === 1,
          rarity: globalStat?.percent || undefined,
        };
      }) || [];

      setGameAchievements(processedAchievements);
      toast.success(`Cargados ${processedAchievements.length} logros de ${game.name}`);
    } catch (error) {
      console.error('Error loading achievements:', error);
      addError({
        type: 'STEAM_API_ERROR',
        message: 'Error al cargar los logros del juego',
        details: error
      });
      toast.error('Error al cargar los logros');
    } finally {
      setLoading('achievements', false);
    }
  };

  const generateAIRecommendations = async () => {
    if (!selectedGame || !openaiService || !user) {
      toast.error('Configura la API de OpenAI primero');
      return;
    }

    const lockedAchievements = gameAchievements.filter(a => !a.unlocked);
    if (lockedAchievements.length === 0) {
      toast.success('¡Ya tienes todos los logros!');
      return;
    }

    setLoading('ai', true);
    try {
      const recommendations = await openaiService.generateAchievementRecommendations(
        selectedGame,
        lockedAchievements,
        gameAchievements.filter(a => a.unlocked),
        selectedGame.playtime_forever
      );

      setAIRecommendations(recommendations);
      setActiveTab('ai');
      toast.success('¡Recomendaciones generadas con IA!');
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      // Usar recomendaciones mock como fallback
      const mockRecommendations = createMockRecommendations(lockedAchievements.slice(0, 3));
      setAIRecommendations(mockRecommendations);
      setActiveTab('ai');
      toast.success('Recomendaciones generadas (modo demo)');
    } finally {
      setLoading('ai', false);
    }
  };

  const handleSteamConnect = async (steamInput: string) => {
    const steamId = extractSteamId(steamInput);
    if (!steamId) {
      toast.error('ID de Steam inválido');
      return;
    }

    console.log('Connecting with Steam ID:', steamId);
    console.log('Steam API available:', !!steamApi);

    if (!steamApi) {
      // Usar datos mock para desarrollo
      console.log('Using mock data - no Steam API key configured');
      const mockUser = {
        steamId: mockSteamData.user.steamid,
        personaName: mockSteamData.user.personaname,
        avatarUrl: mockSteamData.user.avatarfull,
        profileUrl: mockSteamData.user.profileurl,
        games: mockSteamData.games,
      };
      setUser(mockUser);
      toast.success('Conectado usando datos de prueba (configura Steam API para datos reales)');
      return;
    }

    setLoading('games', true);
    try {
      const [profile, games] = await Promise.all([
        steamApi.getUserProfile(steamId),
        steamApi.getUserGames(steamId)
      ]);

      if (!profile) {
        throw new Error('Perfil de Steam no encontrado');
      }

      const userProfile = {
        steamId: profile.steamid,
        personaName: profile.personaname,
        avatarUrl: profile.avatarfull,
        profileUrl: profile.profileurl,
        games: games || [],
      };

      setUser(userProfile);
      toast.success(`¡Conectado como ${profile.personaname}!`);
    } catch (error) {
      console.error('Error connecting to Steam:', error);
      addError({
        type: 'STEAM_API_ERROR',
        message: 'Error al conectar con Steam',
        details: error
      });
      toast.error('Error al conectar con Steam');
    } finally {
      setLoading('games', false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Resumen', count: user?.games.length || 0 },
    { id: 'achievements', label: 'Logros', count: gameAchievements.length },
    { id: 'ai', label: 'IA Asistente', count: 0 },
  ];

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Conectar con Steam */}
        {!user && (
          <div className="mb-8">
            <SteamConnector 
              onConnect={handleSteamConnect}
              loading={loading.games}
            />
          </div>
        )}

        {/* Selector de juego */}
        {user && !selectedGame && (
          <div className="mb-8">
            <GameSelector
              games={user.games}
              onSelectGame={setSelectedGame}
              loading={loading.games}
            />
          </div>
        )}

        {/* Contenido principal */}
        {user && selectedGame && (
          <>
            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 mb-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`
                    flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors
                    ${activeTab === tab.id
                      ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }
                  `}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className="ml-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full px-2 py-0.5 text-xs">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Contenido de tabs */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <AchievementStats achievements={gameAchievements} />
                
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {selectedGame.name}
                    </h2>
                    <button
                      onClick={generateAIRecommendations}
                      disabled={loading.ai || gameAchievements.filter(a => !a.unlocked).length === 0}
                      className="btn-primary disabled:opacity-50"
                    >
                      {loading.ai ? 'Generando...' : 'Obtener Recomendaciones IA'}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Tiempo jugado:</span>
                      <span className="ml-2 font-medium">
                        {Math.round(selectedGame.playtime_forever / 60)} horas
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Logros totales:</span>
                      <span className="ml-2 font-medium">{gameAchievements.length}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Completado:</span>
                      <span className="ml-2 font-medium">
                        {gameAchievements.length > 0 
                          ? Math.round((gameAchievements.filter(a => a.unlocked).length / gameAchievements.length) * 100)
                          : 0
                        }%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'achievements' && (
              <div>
                <AchievementGrid
                  achievements={gameAchievements}
                  loading={loading.achievements}
                  emptyMessage="No se encontraron logros para este juego"
                />
              </div>
            )}

            {activeTab === 'ai' && (
              <div>
                <AIRecommendations
                  loading={loading.ai}
                  onGenerate={generateAIRecommendations}
                />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default MainContent;
