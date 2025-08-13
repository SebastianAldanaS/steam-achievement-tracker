import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { 
  AppSettings, 
  UserProfile, 
  SteamGame, 
  ProcessedAchievement, 
  AIRecommendation,
  AppError 
} from '../types';

// Estado global de la aplicación
interface AppState {
  // Usuario y configuración
  user: UserProfile | null;
  settings: AppSettings;
  
  // Datos de juegos y logros
  selectedGame: SteamGame | null;
  gameAchievements: ProcessedAchievement[];
  aiRecommendations: AIRecommendation[];
  
  // Estados de carga y errores
  loading: {
    games: boolean;
    achievements: boolean;
    ai: boolean;
  };
  errors: AppError[];
  
  // UI State
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
}

// Acciones del reducer
type AppAction = 
  | { type: 'SET_USER'; payload: UserProfile | null }
  | { type: 'SET_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'SET_SELECTED_GAME'; payload: SteamGame | null }
  | { type: 'SET_GAME_ACHIEVEMENTS'; payload: ProcessedAchievement[] }
  | { type: 'SET_AI_RECOMMENDATIONS'; payload: AIRecommendation[] }
  | { type: 'SET_LOADING'; payload: { key: keyof AppState['loading']; value: boolean } }
  | { type: 'ADD_ERROR'; payload: AppError }
  | { type: 'REMOVE_ERROR'; payload: number }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_SIDEBAR_OPEN'; payload: boolean }
  | { type: 'RESET_APP' };

// Estado inicial
const initialState: AppState = {
  user: null,
  settings: {
    steamApiKey: import.meta.env.VITE_STEAM_API_KEY || '',
    openaiApiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    autoRefresh: true,
    showHiddenAchievements: false,
    sortBy: 'name',
    filterBy: 'all',
  },
  selectedGame: null,
  gameAchievements: [],
  aiRecommendations: [],
  loading: {
    games: false,
    achievements: false,
    ai: false,
  },
  errors: [],
  theme: 'light',
  sidebarOpen: false,
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_SETTINGS':
      return { 
        ...state, 
        settings: { ...state.settings, ...action.payload } 
      };
    
    case 'SET_SELECTED_GAME':
      return { 
        ...state, 
        selectedGame: action.payload,
        gameAchievements: [], // Limpiar logros cuando cambia el juego
        aiRecommendations: [],
      };
    
    case 'SET_GAME_ACHIEVEMENTS':
      return { ...state, gameAchievements: action.payload };
    
    case 'SET_AI_RECOMMENDATIONS':
      return { ...state, aiRecommendations: action.payload };
    
    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, [action.payload.key]: action.payload.value },
      };
    
    case 'ADD_ERROR':
      return {
        ...state,
        errors: [...state.errors, action.payload],
      };
    
    case 'REMOVE_ERROR':
      return {
        ...state,
        errors: state.errors.filter((_, index) => index !== action.payload),
      };
    
    case 'CLEAR_ERRORS':
      return { ...state, errors: [] };
    
    case 'TOGGLE_THEME':
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      return { ...state, theme: newTheme };
    
    case 'SET_SIDEBAR_OPEN':
      return { ...state, sidebarOpen: action.payload };
    
    case 'RESET_APP':
      return { ...initialState, theme: state.theme, settings: state.settings };
    
    default:
      return state;
  }
};

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

// Provider
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Cargar configuración y tema desde localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const savedSettings = localStorage.getItem('appSettings');
    
    if (savedTheme) {
      dispatch({ type: 'TOGGLE_THEME' });
    }
    
    // Cargar configuraciones guardadas, manteniendo las variables de entorno como fallback
    const envSettings = {
      steamApiKey: import.meta.env.VITE_STEAM_API_KEY || '',
      openaiApiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    };
    
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        // Combinar configuraciones guardadas con variables de entorno
        dispatch({ 
          type: 'SET_SETTINGS', 
          payload: { 
            ...envSettings,
            ...settings 
          } 
        });
      } catch (error) {
        console.error('Error loading saved settings:', error);
        // Si hay error, usar solo las variables de entorno
        dispatch({ type: 'SET_SETTINGS', payload: envSettings });
      }
    } else {
      // Si no hay configuraciones guardadas, usar variables de entorno
      dispatch({ type: 'SET_SETTINGS', payload: envSettings });
    }
  }, []);

  // Aplicar tema al documento
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Guardar configuración en localStorage
  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(state.settings));
  }, [state.settings]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

// Hook personalizado
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Hooks de conveniencia
export const useTheme = () => {
  const { state, dispatch } = useApp();
  return {
    theme: state.theme,
    toggleTheme: () => dispatch({ type: 'TOGGLE_THEME' }),
  };
};

export const useUser = () => {
  const { state, dispatch } = useApp();
  return {
    user: state.user,
    setUser: (user: UserProfile | null) => dispatch({ type: 'SET_USER', payload: user }),
  };
};

export const useSettings = () => {
  const { state, dispatch } = useApp();
  return {
    settings: state.settings,
    updateSettings: (settings: Partial<AppSettings>) => 
      dispatch({ type: 'SET_SETTINGS', payload: settings }),
  };
};

export const useGame = () => {
  const { state, dispatch } = useApp();
  return {
    selectedGame: state.selectedGame,
    gameAchievements: state.gameAchievements,
    aiRecommendations: state.aiRecommendations,
    setSelectedGame: (game: SteamGame | null) => 
      dispatch({ type: 'SET_SELECTED_GAME', payload: game }),
    setGameAchievements: (achievements: ProcessedAchievement[]) => 
      dispatch({ type: 'SET_GAME_ACHIEVEMENTS', payload: achievements }),
    setAIRecommendations: (recommendations: AIRecommendation[]) => 
      dispatch({ type: 'SET_AI_RECOMMENDATIONS', payload: recommendations }),
  };
};

export const useLoading = () => {
  const { state, dispatch } = useApp();
  return {
    loading: state.loading,
    setLoading: (key: keyof AppState['loading'], value: boolean) => 
      dispatch({ type: 'SET_LOADING', payload: { key, value } }),
  };
};

export const useErrors = () => {
  const { state, dispatch } = useApp();
  return {
    errors: state.errors,
    addError: (error: AppError) => dispatch({ type: 'ADD_ERROR', payload: error }),
    removeError: (index: number) => dispatch({ type: 'REMOVE_ERROR', payload: index }),
    clearErrors: () => dispatch({ type: 'CLEAR_ERRORS' }),
  };
};

export const useUI = () => {
  const { state, dispatch } = useApp();
  return {
    sidebarOpen: state.sidebarOpen,
    setSidebarOpen: (open: boolean) => dispatch({ type: 'SET_SIDEBAR_OPEN', payload: open }),
  };
};
