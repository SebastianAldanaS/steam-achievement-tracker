import React, { useState, useMemo } from 'react';
import { Search, Filter, SortAsc } from 'lucide-react';
import { formatPlaytime } from '../utils/steamApi';
import type { SteamGame } from '../types';

interface GameSelectorProps {
  games: SteamGame[];
  onSelectGame: (game: SteamGame) => void;
  loading?: boolean;
}

const GameSelector: React.FC<GameSelectorProps> = ({ games, onSelectGame, loading = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'playtime' | 'recent'>('playtime');
  const [filterBy, setFilterBy] = useState<'all' | 'achievements' | 'played'>('achievements');

  const filteredAndSortedGames = useMemo(() => {
    let filtered = games.filter(game => {
      const matchesSearch = game.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      switch (filterBy) {
        case 'achievements':
          return matchesSearch && game.has_community_visible_stats;
        case 'played':
          return matchesSearch && game.playtime_forever > 0;
        default:
          return matchesSearch;
      }
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'playtime':
          return b.playtime_forever - a.playtime_forever;
        case 'recent':
          return b.playtime_forever - a.playtime_forever; // Aproximación de reciente
        default:
          return 0;
      }
    });
  }, [games, searchTerm, sortBy, filterBy]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Selecciona un Juego
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Elige un juego para analizar sus logros con IA
          </p>
        </div>

        {/* Controles */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Búsqueda */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Buscar juegos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>

            {/* Filtros */}
            <div className="flex gap-2">
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as any)}
                className="input-field text-sm"
              >
                <option value="all">Todos los juegos</option>
                <option value="achievements">Con logros</option>
                <option value="played">Jugados</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-field text-sm"
              >
                <option value="playtime">Por tiempo jugado</option>
                <option value="name">Por nombre</option>
                <option value="recent">Recientes</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-4 flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
            <span>{filteredAndSortedGames.length} juegos encontrados</span>
            <span>{games.filter(g => g.has_community_visible_stats).length} con logros</span>
            <span>{games.filter(g => g.playtime_forever > 0).length} jugados</span>
          </div>
        </div>

        {/* Lista de juegos */}
        <div className="p-6">
          {filteredAndSortedGames.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <Filter className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No se encontraron juegos
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Prueba cambiando los filtros o el término de búsqueda
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedGames.map((game) => (
                <button
                  key={game.appid}
                  onClick={() => onSelectGame(game)}
                  className="group text-left p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all duration-200 bg-white dark:bg-gray-800"
                >
                  <div className="flex items-center space-x-3">
                    {/* Icono del juego */}
                    <img
                      src={`https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg`}
                      alt={game.name}
                      className="w-12 h-12 rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" fill="%23e5e7eb"/><text x="24" y="28" text-anchor="middle" fill="%236b7280" font-size="12">IMG</text></svg>';
                      }}
                    />

                    {/* Información del juego */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {game.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {formatPlaytime(game.playtime_forever)}
                        </span>
                        {game.has_community_visible_stats && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300">
                            Logros
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Indicador de hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <SortAsc className="w-5 h-5 text-primary-500" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameSelector;
