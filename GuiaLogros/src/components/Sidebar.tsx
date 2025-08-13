import React, { useState } from 'react';
import { X, Home, Trophy, BarChart3, Settings, HelpCircle, Search } from 'lucide-react';
import { useUI, useUser, useGame } from '../contexts/AppContext';
import { formatPlaytime } from '../utils/steamApi';
import SettingsModal from './SettingsModal';

const Sidebar: React.FC = () => {
  const { sidebarOpen, setSidebarOpen } = useUI();
  const { user } = useUser();
  const { selectedGame, setSelectedGame } = useGame();
  const [activeMenu, setActiveMenu] = useState<string>('inicio');
  const [showSettings, setShowSettings] = useState(false);

  const menuItems = [
    { 
      id: 'inicio',
      icon: Home, 
      label: 'Inicio', 
      active: activeMenu === 'inicio',
      onClick: () => {
        setActiveMenu('inicio');
        setSelectedGame(null);
        setSidebarOpen(false);
      }
    },
    { 
      id: 'buscar',
      icon: Search, 
      label: 'Buscar Juegos', 
      active: activeMenu === 'buscar',
      onClick: () => {
        setActiveMenu('buscar');
        setSidebarOpen(false);
      }
    },
    { 
      id: 'logros',
      icon: Trophy, 
      label: 'Logros', 
      active: activeMenu === 'logros',
      disabled: !selectedGame,
      onClick: () => {
        if (selectedGame) {
          setActiveMenu('logros');
          setSidebarOpen(false);
        }
      }
    },
    { 
      id: 'estadisticas',
      icon: BarChart3, 
      label: 'Estadísticas', 
      active: activeMenu === 'estadisticas',
      onClick: () => {
        setActiveMenu('estadisticas');
        setSidebarOpen(false);
      }
    },
    { 
      id: 'configuracion',
      icon: Settings, 
      label: 'Configuración', 
      active: activeMenu === 'configuracion',
      onClick: () => {
        setShowSettings(true);
        setSidebarOpen(false);
      }
    },
    { 
      id: 'ayuda',
      icon: HelpCircle, 
      label: 'Ayuda', 
      active: activeMenu === 'ayuda',
      onClick: () => {
        setActiveMenu('ayuda');
        setSidebarOpen(false);
      }
    },
  ];

  const recentGames = user?.games?.slice(0, 5) || [];

  return (
    <>
      {/* Overlay para móvil */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-300 ease-in-out
        w-64 lg:translate-x-0 lg:static lg:z-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Header del sidebar */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 lg:hidden">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Navegación
          </h2>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menú principal */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              disabled={item.disabled}
              className={`
                w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors
                ${item.disabled 
                  ? 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-600'
                  : item.active 
                    ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }
              `}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Juego seleccionado */}
        {selectedGame && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              Juego Actual
            </h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              <div className="flex items-center space-x-3">
                <img
                  src={`https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${selectedGame.appid}/${selectedGame.img_icon_url}.jpg`}
                  alt={selectedGame.name}
                  className="w-10 h-10 rounded"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {selectedGame.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatPlaytime(selectedGame.playtime_forever)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Juegos recientes */}
        {user && recentGames.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              Juegos Recientes
            </h3>
            <div className="space-y-2">
              {recentGames.map((game) => (
                <button
                  key={game.appid}
                  className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left"
                >
                  <img
                    src={`https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg`}
                    alt={game.name}
                    className="w-8 h-8 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {game.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatPlaytime(game.playtime_forever)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer del sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Steam Guide v1.0
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Potenciado por IA
            </p>
          </div>
        </div>
      </aside>

      {/* Modal de Configuración */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
};

export default Sidebar;
