import React, { useState } from 'react';
import { Lock, Unlock, Clock, Star, Zap, Trophy } from 'lucide-react';
import type { ProcessedAchievement } from '../types';

interface AchievementCardProps {
  achievement: ProcessedAchievement;
  onGetTips?: (achievement: ProcessedAchievement) => void;
  showRarity?: boolean;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ 
  achievement, 
  onGetTips,
  showRarity = true 
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const formatUnlockTime = (date: Date) => {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getRarityColor = (rarity?: number) => {
    if (!rarity) return 'text-gray-500';
    if (rarity < 5) return 'text-red-500'; // Ultra rare
    if (rarity < 15) return 'text-orange-500'; // Rare
    if (rarity < 50) return 'text-yellow-500'; // Uncommon
    return 'text-green-500'; // Common
  };

  const getRarityLabel = (rarity?: number) => {
    if (!rarity) return 'Desconocido';
    if (rarity < 5) return 'Ultra Raro';
    if (rarity < 15) return 'Raro';
    if (rarity < 50) return 'Poco Común';
    return 'Común';
  };

  return (
    <div className={`
      achievement-card group relative overflow-hidden
      ${achievement.unlocked ? 'achievement-unlocked' : 'achievement-locked'}
    `}>
      {/* Badge de estado */}
      <div className="absolute top-2 right-2 z-10">
        {achievement.unlocked ? (
          <div className="bg-green-500 text-white rounded-full p-1">
            <Unlock className="w-4 h-4" />
          </div>
        ) : (
          <div className="bg-gray-500 text-white rounded-full p-1">
            <Lock className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Icono del logro */}
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {!imageError ? (
            <img
              src={achievement.unlocked ? achievement.icon : achievement.iconGray}
              alt={achievement.name}
              className={`w-16 h-16 rounded-lg transition-all duration-300 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              } ${!achievement.unlocked ? 'filter grayscale' : ''}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <Star className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>

        {/* Información del logro */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
            {achievement.name}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
            {achievement.description}
          </p>

          {/* Metadatos */}
          <div className="flex items-center space-x-4 mt-3">
            {/* Rareza */}
            {showRarity && achievement.rarity && (
              <div className="flex items-center space-x-1">
                <Star className={`w-4 h-4 ${getRarityColor(achievement.rarity)}`} />
                <span className={`text-xs font-medium ${getRarityColor(achievement.rarity)}`}>
                  {achievement.rarity.toFixed(1)}% · {getRarityLabel(achievement.rarity)}
                </span>
              </div>
            )}

            {/* Tiempo de desbloqueo */}
            {achievement.unlocked && achievement.unlockTime && (
              <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>{formatUnlockTime(achievement.unlockTime)}</span>
              </div>
            )}

            {/* Badge de oculto */}
            {achievement.hidden && (
              <div className="bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full text-xs font-medium">
                Oculto
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Botones de acción */}
      {!achievement.unlocked && onGetTips && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => onGetTips(achievement)}
            className="btn-secondary text-xs flex items-center space-x-1 py-1 px-2"
          >
            <Zap className="w-3 h-3" />
            <span>Obtener Tips con IA</span>
          </button>
        </div>
      )}

      {/* Efecto hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
};

interface AchievementGridProps {
  achievements: ProcessedAchievement[];
  onGetTips?: (achievement: ProcessedAchievement) => void;
  loading?: boolean;
  emptyMessage?: string;
}

const AchievementGrid: React.FC<AchievementGridProps> = ({
  achievements,
  onGetTips,
  loading = false,
  emptyMessage = 'No hay logros para mostrar'
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="achievement-card animate-pulse">
            <div className="flex items-start space-x-3">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg" />
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-1" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (achievements.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <Trophy className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          {emptyMessage}
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Selecciona un juego para ver sus logros
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {achievements.map((achievement) => (
        <AchievementCard
          key={achievement.id}
          achievement={achievement}
          onGetTips={onGetTips}
        />
      ))}
    </div>
  );
};

interface AchievementStatsProps {
  achievements: ProcessedAchievement[];
}

const AchievementStats: React.FC<AchievementStatsProps> = ({ achievements }) => {
  const totalAchievements = achievements.length;
  const unlockedAchievements = achievements.filter(a => a.unlocked).length;
  const completionPercentage = totalAchievements > 0 
    ? Math.round((unlockedAchievements / totalAchievements) * 100)
    : 0;

  const rareAchievements = achievements.filter(a => a.unlocked && a.rarity && a.rarity < 15).length;
  const hiddenAchievements = achievements.filter(a => a.hidden).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
          {completionPercentage}%
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Completado
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
          {unlockedAchievements}/{totalAchievements}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
          {unlockedAchievements}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Desbloqueados
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
          {rareAchievements}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Raros
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
          {hiddenAchievements}
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Ocultos
        </div>
      </div>
    </div>
  );
};

export { AchievementCard, AchievementGrid, AchievementStats };
export default AchievementGrid;
