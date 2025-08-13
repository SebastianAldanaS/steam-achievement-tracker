import React, { useState } from 'react';
import { X, Key, Bot, Save, Eye, EyeOff } from 'lucide-react';
import { useSettings } from '../contexts/AppContext';
import toast from 'react-hot-toast';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings } = useSettings();
  const [formData, setFormData] = useState({
    steamApiKey: settings.steamApiKey || '',
    openaiApiKey: settings.openaiApiKey || '',
    autoRefresh: settings.autoRefresh,
    showHiddenAchievements: settings.showHiddenAchievements,
  });
  const [showApiKeys, setShowApiKeys] = useState({
    steam: false,
    openai: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    toast.success('Configuración guardada');
    onClose();
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Configuración
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Steam API Key */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Key className="w-4 h-4 mr-2" />
              Steam API Key (Opcional)
            </label>
            <div className="relative">
              <input
                type={showApiKeys.steam ? 'text' : 'password'}
                value={formData.steamApiKey}
                onChange={(e) => handleInputChange('steamApiKey', e.target.value)}
                placeholder="Obtén tu key en https://steamcommunity.com/dev/apikey"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowApiKeys(prev => ({ ...prev, steam: !prev.steam }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showApiKeys.steam ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Sin API key, la aplicación funcionará con datos de demostración
            </p>
          </div>

          {/* OpenAI API Key */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Bot className="w-4 h-4 mr-2" />
              OpenAI API Key (Opcional)
            </label>
            <div className="relative">
              <input
                type={showApiKeys.openai ? 'text' : 'password'}
                value={formData.openaiApiKey}
                onChange={(e) => handleInputChange('openaiApiKey', e.target.value)}
                placeholder="Obtén tu key en https://platform.openai.com/api-keys"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowApiKeys(prev => ({ ...prev, openai: !prev.openai }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showApiKeys.openai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Sin API key, se usarán recomendaciones generadas automáticamente
            </p>
          </div>

          {/* General Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Configuración General
            </h3>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Actualización automática
                </label>
                <p className="text-xs text-gray-500">
                  Actualizar datos cada vez que cambies de pestaña
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleInputChange('autoRefresh', !formData.autoRefresh)}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  ${formData.autoRefresh ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${formData.autoRefresh ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Mostrar logros ocultos
                </label>
                <p className="text-xs text-gray-500">
                  Incluir logros marcados como ocultos por el desarrollador
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleInputChange('showHiddenAchievements', !formData.showHiddenAchievements)}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  ${formData.showHiddenAchievements ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${formData.showHiddenAchievements ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>
          </div>

          {/* Status indicators */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
              Estado de las APIs
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">Steam API</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  formData.steamApiKey 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                }`}>
                  {formData.steamApiKey ? 'Configurada' : 'Modo Demo'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">OpenAI API</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  formData.openaiApiKey 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                }`}>
                  {formData.openaiApiKey ? 'Configurada' : 'Recomendaciones Mock'}
                </span>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Guardar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
