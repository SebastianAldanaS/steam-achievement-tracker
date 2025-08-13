# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

# Steam Achievement Tracker con IA 🎮🤖

Una aplicación web moderna que utiliza Inteligencia Artificial para ayudar a los jugadores a completar sus juegos al 100% y desbloquear todos los logros de Steam de manera eficiente.

## 🌟 Características Principales

- **🔗 Integración Steam API**: Conecta con tu perfil de Steam y obtén datos reales de logros
- **🤖 Asistente IA**: Usa OpenAI GPT para generar recomendaciones personalizadas
- **📊 Análisis de Progreso**: Visualiza tu progreso con estadísticas detalladas
- **🎯 Recomendaciones Inteligentes**: Obtén estrategias específicas para logros difíciles
- **🌙 Modo Oscuro/Claro**: Interfaz moderna con soporte para ambos temas
- **📱 Responsive**: Funciona perfectamente en desktop y móvil
- **⚡ Sin Backend**: Todo procesado en el navegador para máxima velocidad

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 18 + TypeScript + Vite
- **Estilos**: Tailwind CSS + CSS Modules
- **Estado**: React Context + Hooks personalizados
- **APIs**: Steam Web API + OpenAI API
- **Iconos**: Lucide React
- **Notificaciones**: React Hot Toast
- **Build**: Vite con optimizaciones de producción

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js 18+ 
- npm o yarn
- Clave API de Steam (opcional para datos reales)
- Clave API de OpenAI (opcional para IA real)

### Pasos de Instalación

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/steam-achievement-tracker.git
   cd steam-achievement-tracker
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Iniciar servidor de desarrollo**:
   ```bash
   npm run dev
   ```

4. **Abrir en navegador**: `http://localhost:5173`

## 🎯 Formas de Usar la Aplicación

### Opción 1: Uso Inmediato (Sin configuración)
- ✅ **Sin configuración requerida**
- ✅ **Datos de demostración incluidos**
- ✅ **Todas las funciones disponibles**
- ✅ **Perfecto para probar la aplicación**

### Opción 2: Configuración Completa (APIs Reales)

#### Método A: Variables de Entorno
```bash
# Crear archivo .env.local
VITE_STEAM_API_KEY=tu_steam_api_key
VITE_OPENAI_API_KEY=tu_openai_api_key
```

#### Método B: Interfaz de Usuario
1. Abre la aplicación
2. Ve a **⚙️ Configuración** en el menú lateral
3. Ingresa tus API keys
4. Guarda los cambios

## 🔑 Configuración de APIs

### Steam Web API

1. Ve a [Steam Web API Key](https://steamcommunity.com/dev/apikey)
2. Registra tu dominio (usa `localhost` para desarrollo)
3. Copia tu API Key

### OpenAI API

1. Ve a [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Crea una nueva API Key
3. Asegúrate de tener créditos disponibles

> **Nota**: La aplicación funciona con datos de demostración sin APIs

## 📖 Cómo Usar

### 1. Conectar Steam
- Ingresa tu URL de perfil de Steam o Steam ID
- O usa el modo demo para probar la aplicación

### 2. Seleccionar Juego
- Navega por tu biblioteca de Steam
- Filtra por juegos con logros
- Selecciona el juego que quieres completar

### 3. Analizar Logros
- Ve tu progreso actual
- Identifica logros pendientes
- Revisa estadísticas detalladas

### 4. Obtener Recomendaciones IA
- Haz clic en "Generar Recomendaciones IA"
- Recibe estrategias personalizadas
- Sigue los tips específicos para cada logro

## 🏗️ Arquitectura del Proyecto

```
src/
├── components/           # Componentes React
│   ├── Header.tsx       # Barra superior
│   ├── Sidebar.tsx      # Navegación lateral
│   ├── MainContent.tsx  # Contenido principal
│   ├── AchievementGrid.tsx # Grid de logros
│   ├── SteamConnector.tsx  # Conexión Steam
│   ├── GameSelector.tsx    # Selector de juegos
│   └── AIRecommendations.tsx # Recomendaciones IA
├── contexts/            # Contextos de React
│   └── AppContext.tsx   # Estado global
├── types/              # Definiciones TypeScript
│   └── index.ts        # Tipos principales
├── utils/              # Utilidades
│   ├── steamApi.ts     # API de Steam
│   └── openai.ts       # API de OpenAI
└── styles/             # Estilos globales
    └── index.css       # Tailwind + custom CSS
```

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Preview del build
- `npm run lint` - Linter de código

## 🐛 Solución de Problemas

### Problema: "Siempre usa datos de demostración"
**Solución**: 
1. Verifica que hayas configurado `VITE_STEAM_API_KEY` en `.env.local`
2. Reinicia el servidor de desarrollo: `Ctrl+C` y `npm run dev`
3. Abre la consola del navegador (F12) para ver logs de debug

### Problema: "Error al conectar con Steam" 
**Solución**:
1. Verifica que el Steam ID sea válido (formato: 76561198xxxxxxxxx)
2. Asegúrate de que el perfil de Steam sea público
3. Comprueba tu conexión a internet

### Problema: "Menú lateral no funciona"
**Solución**:
1. El menú "Logros" solo está disponible cuando se selecciona un juego
2. Usa "Configuración" para ingresar API keys
3. "Inicio" resetea la vista principal

### Problema: "Recomendaciones de IA no funcionan"
**Solución**:
1. Configura `VITE_OPENAI_API_KEY` en `.env.local` o en Configuración
2. Sin API key, se usan recomendaciones automáticas (funcional pero básica)
3. Verifica que tengas créditos disponibles en OpenAI
- `npm run lint` - Linting con ESLint
- `npm run type-check` - Verificación de tipos

## 🚀 Deployment

### GitHub Pages

1. **Configurar Vite para GitHub Pages**:
   ```javascript
   // vite.config.ts
   export default defineConfig({
     base: '/tu-repositorio/',
     // ... resto de config
   })
   ```

2. **Build y deploy**:
   ```bash
   npm run build
   npm run preview
   ```

### Vercel

1. **Conectar repositorio en Vercel**
2. **Configurar variables de entorno**
3. **Deploy automático** en cada push

### Netlify

1. **Arrastrar carpeta `dist/` a Netlify**
2. **O conectar con Git** para CI/CD automático

## 🎯 Funcionalidades Principales

### 🔍 Análisis de Logros
- **Progreso Visual**: Barras de progreso y estadísticas
- **Filtros Avanzados**: Por dificultad, rareza, estado
- **Ordenamiento**: Por nombre, fecha, rareza
- **Búsqueda**: Encuentra logros específicos

### 🤖 IA Inteligente
- **Análisis Contextual**: Considera tu progreso actual
- **Recomendaciones Personalizadas**: Estrategias específicas
- **Estimación de Tiempo**: Cuánto tardará cada logro
- **Tips Específicos**: Consejos detallados paso a paso

### 📊 Estadísticas
- **Completion Rate**: Porcentaje completado
- **Logros Raros**: Identifica achievements difíciles
- **Tiempo Invertido**: Análisis de tiempo jugado
- **Progreso Histórico**: Seguimiento temporal

## 🔜 Roadmap y Mejoras Futuras

### Corto Plazo
- [ ] **Persistencia Local**: Guardar progreso en localStorage
- [ ] **Exportar Datos**: PDF/Excel con recomendaciones
- [ ] **Modo Offline**: Funcionar sin conexión

### Mediano Plazo
- [ ] **Steam Workshop**: Guías de la comunidad
- [ ] **Logros Globales**: Comparar con otros jugadores
- [ ] **Notificaciones**: Recordatorios de logros

### Largo Plazo
- [ ] **Múltiples Plataformas**: Xbox, PlayStation, Epic
- [ ] **IA Mejorada**: Modelos especializados en gaming
- [ ] **Comunidad**: Sistema de calificaciones y comentarios

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Por favor:

1. **Fork** el repositorio
2. **Crea** una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. **Abre** un Pull Request

## 📝 Licencia

Este proyecto está bajo la licencia MIT. Ver `LICENSE` para más detalles.

## 🆘 Soporte

Si encuentras algún problema:

1. **Revisa** las [Issues existentes](https://github.com/tu-usuario/repo/issues)
2. **Crea** una nueva issue con detalles del problema
3. **Incluye** logs de consola y pasos para reproducir

## 👏 Reconocimientos

- **Steam Web API** por los datos de logros
- **OpenAI** por las capacidades de IA
- **Tailwind CSS** por el sistema de diseño
- **Lucide** por los iconos
- **Vite** por la herramienta de build

---

**Desarrollado con ❤️ para la comunidad gaming**

*¿Te gusta el proyecto? ¡Dale una ⭐ en GitHub!*

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
