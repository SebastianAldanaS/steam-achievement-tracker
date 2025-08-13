import React, { useState } from 'react';
import { Gamepad2, ExternalLink, Key, Info } from 'lucide-react';

interface SteamConnectorProps {
  onConnect: (steamInput: string) => void;
  loading?: boolean;
}

const SteamConnector: React.FC<SteamConnectorProps> = ({ onConnect, loading = false }) => {
  const [steamInput, setSteamInput] = useState('');
  const [inputType, setInputType] = useState<'url' | 'id'>('url');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (steamInput.trim()) {
      onConnect(steamInput.trim());
    }
  };

  const exampleUrls = [
    'https://steamcommunity.com/profiles/76561198000000000',
    'https://steamcommunity.com/id/username',
    '76561198000000000'
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 steam-gradient rounded-full flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Steam Achievement Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Conecta tu perfil de Steam para comenzar a analizar tus logros con IA
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selector de tipo de input */}
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setInputType('url')}
              className={`
                flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors
                ${inputType === 'url'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }
              `}
            >
              URL de Perfil
            </button>
            <button
              type="button"
              onClick={() => setInputType('id')}
              className={`
                flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors
                ${inputType === 'id'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }
              `}
            >
              Steam ID
            </button>
          </div>

          {/* Input */}
          <div>
            <label htmlFor="steamInput" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {inputType === 'url' ? 'URL del Perfil de Steam' : 'Steam ID (64-bit)'}
            </label>
            <div className="relative">
              <input
                id="steamInput"
                type="text"
                value={steamInput}
                onChange={(e) => setSteamInput(e.target.value)}
                placeholder={
                  inputType === 'url' 
                    ? 'https://steamcommunity.com/profiles/...' 
                    : '76561198000000000'
                }
                className="input-field pl-10"
                disabled={loading}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                {inputType === 'url' ? (
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                ) : (
                  <Key className="w-4 h-4 text-gray-400" />
                )}
              </div>
            </div>
          </div>

          {/* Botón de conexión */}
          <button
            type="submit"
            disabled={!steamInput.trim() || loading}
            className="w-full btn-primary py-3 text-base"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Conectando...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Gamepad2 className="w-5 h-5" />
                <span>Conectar con Steam</span>
              </div>
            )}
          </button>
        </form>

        {/* Ejemplos */}
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-start space-x-2">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                Ejemplos de URLs válidas:
              </h3>
              <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
                {exampleUrls.map((url, index) => (
                  <li key={index} className="font-mono text-xs break-all">
                    {url}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Tu perfil de Steam debe ser público para acceder a los datos de logros
          </p>
        </div>

        {/* Demo mode */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => onConnect('demo')}
            className="btn-secondary text-sm"
            disabled={loading}
          >
            Usar datos de demostración
          </button>
        </div>
      </div>
    </div>
  );
};

export default SteamConnector;
