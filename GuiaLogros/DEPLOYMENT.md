# 🚀 Guía de Deployment

## Opciones de Deployment

### 1. 📦 GitHub Pages

#### Configuración Automática
1. **Crear archivo `.github/workflows/deploy.yml`**:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

2. **Configurar base URL en `vite.config.ts`**:
```typescript
export default defineConfig({
  base: '/steam-achievement-tracker/', // nombre del repo
  // ... resto de config
})
```

3. **Habilitar GitHub Pages** en settings del repositorio

#### Manual
```bash
npm run build
git subtree push --prefix dist origin gh-pages
```

### 2. ⚡ Vercel

#### Automático (Recomendado)
1. **Conectar repositorio** en [vercel.com](https://vercel.com)
2. **Configurar variables de entorno** (opcional):
   - `VITE_STEAM_API_KEY`
   - `VITE_OPENAI_API_KEY`
3. **Deploy automático** en cada push

#### CLI
```bash
npm install -g vercel
npm run build
vercel --prod
```

### 3. 🌐 Netlify

#### Drag & Drop
1. **Build del proyecto**:
```bash
npm run build
```
2. **Arrastrar carpeta `dist/`** a [netlify.com](https://netlify.com)

#### Git Integration
1. **Conectar repositorio** en Netlify
2. **Configurar build**:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. **Variables de entorno** (opcional)

#### CLI
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### 4. 🔥 Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

### 5. 📦 Surge.sh

```bash
npm install -g surge
npm run build
cd dist
surge
```

## ⚙️ Configuración para Producción

### Variables de Entorno
Configura estas variables en tu plataforma de deployment:

```env
VITE_STEAM_API_KEY=your_steam_api_key
VITE_OPENAI_API_KEY=your_openai_api_key
VITE_APP_NAME="Steam Achievement Tracker"
VITE_ENABLE_ANALYTICS=true
```

### Optimizaciones
El proyecto ya incluye:
- ✅ Tree shaking automático
- ✅ Code splitting
- ✅ Asset optimization
- ✅ Gzip compression
- ✅ PWA ready (con service worker)

### Performance Tips
1. **Lazy loading** de componentes pesados
2. **Image optimization** para iconos de Steam
3. **Bundle analysis**:
```bash
npm run build -- --analyze
```

## 🔍 Verificación Post-Deploy

### Checklist
- [ ] ✅ Aplicación carga correctamente
- [ ] 🌙 Toggle dark/light mode funciona
- [ ] 📱 Responsive en mobile
- [ ] 🔗 Conexión Steam funciona (modo demo)
- [ ] 🤖 IA funciona (con mock data)
- [ ] 🎯 Navegación entre secciones
- [ ] 📊 Estadísticas se muestran correctamente

### Testing URLs
- **Landing**: `/`
- **Demo**: usar "datos de demostración"
- **Responsive**: verificar en diferentes tamaños

## 🚨 Troubleshooting

### Error: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Error: CORS en APIs
- Las APIs ya están configuradas con CORS proxy
- Para Steam API real, configurar dominios permitidos

### Error: "base" en rutas
```typescript
// vite.config.ts
export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/tu-repo/' : '/',
})
```

### Build demasiado grande
```typescript
// vite.config.ts - chunk splitting
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ai: ['openai'],
          icons: ['lucide-react'],
        },
      },
    },
  },
})
```

## 🔧 Scripts de Deploy

### All-in-one script
```bash
#!/bin/bash
echo "🚀 Deploying Steam Achievement Tracker..."

# Clean and build
npm run clean
npm run build

# Test build
npm run preview &
PID=$!
sleep 5
kill $PID

# Deploy to chosen platform
echo "✅ Build successful! Choose deployment:"
echo "1) GitHub Pages"
echo "2) Vercel" 
echo "3) Netlify"
```

## 📊 Analytics (Opcional)

### Google Analytics
```html
<!-- En index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_ID');
</script>
```

### Plausible (Privacy-focused)
```html
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>
```

---

**¡Tu aplicación está lista para el mundo! 🌍**
