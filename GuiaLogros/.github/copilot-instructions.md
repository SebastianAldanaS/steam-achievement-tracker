# Steam Achievement Tracker - Copilot Instructions

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## Project Overview
Este es un proyecto React + TypeScript que ayuda a los usuarios a completar juegos al 100% usando IA para analizar logros de Steam.

## Architecture Guidelines
- **Frontend Only**: Todo funciona en el navegador, sin backend
- **React + Vite**: Para desarrollo rápido y optimizado
- **TypeScript**: Para type safety y mejor DX
- **Tailwind CSS**: Para estilos responsive y modo oscuro/claro
- **OpenAI API**: Para generar recomendaciones inteligentes
- **Steam Web API**: Para obtener datos de logros y progreso

## Code Style Guidelines
- Usar functional components con hooks
- Implementar TypeScript estricto
- Mantener componentes pequeños y reutilizables
- Usar Tailwind classes para estilos
- Implementar error handling robusto
- Optimizar para performance (React.memo, useMemo, useCallback)

## Key Features to Implement
1. **Steam API Integration**: Conectar con Steam Web API para obtener logros
2. **AI Analysis**: Usar OpenAI para analizar progreso y generar recomendaciones
3. **Achievement Tracking**: Mostrar progreso visual de logros
4. **Dark/Light Mode**: Toggle entre temas
5. **Responsive Design**: Funcionar en desktop y mobile
6. **Manual Input**: Permitir ingreso manual de datos
7. **Progress Visualization**: Gráficos y estadísticas del progreso

## API Integration Notes
- Steam API requiere CORS proxy o key pública
- OpenAI API debe manejarse de forma segura (variables de entorno)
- Todo el procesamiento debe ser en memoria (no persistencia)

## Performance Considerations
- Lazy loading para componentes pesados
- Memoización de cálculos complejos
- Optimización de re-renders
- Bundle splitting para deploy eficiente
