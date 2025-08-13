import React from 'react';
import { Moon, Sun, Menu, Settings, User } from 'lucide-react';
import { useTheme, useUI, useUser } from '../contexts/AppContext';

const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { sidebarOpen, setSidebarOpen } = useUI();
  const { user } = useUser();

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Logo y navegación */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 steam-gradient rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">SG</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Steam Guide
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Achievement Tracker con IA
              </p>
            </div>
          </div>
        </div>

        {/* Usuario y controles */}
        <div className="flex items-center space-x-4">
          {/* Información del usuario */}
          {user && (
            <div className="hidden md:flex items-center space-x-3">
              <img
                src={user.avatarUrl}
                alt={user.personaName}
                className="w-8 h-8 rounded-full"
              />
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {user.personaName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {user.games.length} juegos
                </p>
              </div>
            </div>
          )}

          {/* Controles */}
          <div className="flex items-center space-x-2">
            {/* Toggle tema */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </button>

            {/* Configuración */}
            <button
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Perfil de usuario */}
            {!user && (
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="User profile"
              >
                <User className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Breadcrumb / Estado actual */}
      <div className="mt-3 flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
        <span>Inicio</span>
        {user && (
          <>
            <span>/</span>
            <span>{user.personaName}</span>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
