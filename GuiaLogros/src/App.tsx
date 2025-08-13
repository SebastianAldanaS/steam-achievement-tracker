import { Toaster } from 'react-hot-toast';
import { AppProvider } from './contexts/AppContext';
import Header from './components/Header.tsx';
import Sidebar from './components/Sidebar.tsx';
import MainContent from './components/MainContent.tsx';
import './index.css';

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <div className="flex h-screen">
          {/* Sidebar */}
          <Sidebar />
          
          {/* Contenido principal */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <MainContent />
          </div>
        </div>
        
        {/* Notificaciones */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            className: 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white',
          }}
        />
      </div>
    </AppProvider>
  );
}

export default App;
