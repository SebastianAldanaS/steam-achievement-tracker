import React from 'react';
import { Brain, Clock, Target, Lightbulb, Zap, AlertCircle } from 'lucide-react';
import { useGame } from '../contexts/AppContext';
import { getRecommendationColor, formatEstimatedTime } from '../utils/openai';
import type { AIRecommendation } from '../types';

interface AIRecommendationsProps {
  loading?: boolean;
  onGenerate?: () => void;
}

const RecommendationCard: React.FC<{ recommendation: AIRecommendation }> = ({ recommendation }) => {
  const difficultyColor = getRecommendationColor(recommendation.difficulty);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {recommendation.achievementName}
          </h3>
          <div className="flex items-center space-x-3">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${difficultyColor}`}>
              {recommendation.difficulty}
            </span>
            <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              <span>{formatEstimatedTime(recommendation.estimatedTime)}</span>
            </div>
          </div>
        </div>
        <Target className="w-6 h-6 text-primary-500 flex-shrink-0" />
      </div>

      {/* Estrategia */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
          <Brain className="w-4 h-4 mr-1" />
          Estrategia Recomendada
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          {recommendation.strategy}
        </p>
      </div>

      {/* Tips */}
      {recommendation.tips && recommendation.tips.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
            <Lightbulb className="w-4 h-4 mr-1" />
            Tips Específicos
          </h4>
          <ul className="space-y-1">
            {recommendation.tips.map((tip, index) => (
              <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start">
                <span className="text-primary-500 mr-2 text-xs">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Prerequisites */}
      {recommendation.prerequisites && recommendation.prerequisites.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            Requisitos Previos
          </h4>
          <div className="flex flex-wrap gap-1">
            {recommendation.prerequisites.map((req, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300"
              >
                {req}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Related Achievements */}
      {recommendation.relatedAchievements && recommendation.relatedAchievements.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Logros Relacionados
          </h4>
          <div className="flex flex-wrap gap-1">
            {recommendation.relatedAchievements.map((related, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300"
              >
                {related}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const AIRecommendations: React.FC<AIRecommendationsProps> = ({ loading = false, onGenerate }) => {
  const { selectedGame, aiRecommendations, gameAchievements } = useGame();

  const lockedAchievements = gameAchievements.filter(a => !a.unlocked);
  const unlockedCount = gameAchievements.filter(a => a.unlocked).length;
  const totalCount = gameAchievements.length;
  const completionPercentage = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedGame) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <Brain className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Selecciona un juego primero
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Elige un juego para obtener recomendaciones personalizadas con IA
        </p>
      </div>
    );
  }

  if (lockedAchievements.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-4">
          <Target className="w-12 h-12 text-green-600 dark:text-green-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          ¡Felicitaciones! 🎉
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Ya has desbloqueado todos los logros de {selectedGame.name}
        </p>
      </div>
    );
  }

  if (aiRecommendations.length === 0) {
    return (
      <div className="space-y-6">
        {/* Game Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Asistente IA para {selectedGame.name}
            </h2>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                {completionPercentage}%
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {unlockedCount}/{totalCount} logros
              </div>
            </div>
          </div>
          
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Tienes {lockedAchievements.length} logros pendientes. La IA puede ayudarte a crear 
            una estrategia personalizada para desbloquearlos de manera eficiente.
          </p>

          <div className="flex justify-center">
            <button
              onClick={onGenerate}
              disabled={loading}
              className="btn-primary flex items-center space-x-2 px-6 py-3"
            >
              <Zap className="w-5 h-5" />
              <span>Generar Recomendaciones con IA</span>
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-1">
              {lockedAchievements.filter(a => a.rarity && a.rarity < 15).length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Logros Raros Pendientes
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
              {lockedAchievements.filter(a => a.hidden).length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Logros Ocultos
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {Math.round(selectedGame.playtime_forever / 60)}h
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Tiempo Jugado
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <Brain className="w-8 h-8" />
          <h2 className="text-2xl font-bold">
            Recomendaciones IA para {selectedGame.name}
          </h2>
        </div>
        <p className="text-blue-100">
          Basado en tu progreso actual y patrones de juego, aquí están las mejores estrategias 
          para desbloquear tus logros pendientes.
        </p>
      </div>

      {/* Recommendations */}
      <div className="space-y-4">
        {aiRecommendations.map((recommendation, index) => (
          <RecommendationCard key={index} recommendation={recommendation} />
        ))}
      </div>

      {/* Actions */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={onGenerate}
          disabled={loading}
          className="btn-secondary"
        >
          Regenerar Recomendaciones
        </button>
      </div>
    </div>
  );
};

export default AIRecommendations;
