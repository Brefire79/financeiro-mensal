/* ========================================
   App.js — Main Entry Point
   Orçamento Inteligente PWA v1.0.0
   ======================================== */

import { Store } from './store.js';
import { Router } from './router.js';
import { renderTopBar } from './components/TopBar.js';
import { renderMenuInferior, initMenuListener } from './components/MenuInferior.js';
import { showToast } from './components/Toast.js';

// Pages
import { renderHome } from './pages/Home.js';
import { renderCartoes } from './pages/Cartoes.js';
import { renderAssinaturas } from './pages/Assinaturas.js';
import { renderMetas } from './pages/Metas.js';
import { renderConfiguracoes } from './pages/Configuracoes.js';
import { renderFecharMes } from './pages/FecharMes.js';
import { renderHistorico } from './pages/Historico.js';

// ==========================================
//  App Bootstrap
// ==========================================
async function initApp() {
  console.log(`🚀 Orçamento Inteligente v${Store.APP_VERSION}`);

  // 1. Initialize storage & load data
  await Store.loadAll();

  // 2. Render shell (top bar + menu)
  renderTopBar(document.getElementById('top-bar'));
  renderMenuInferior(document.getElementById('menu-inferior'));
  initMenuListener();

  // 3. Register routes
  Router.register('/home', renderHome);
  Router.register('/cartoes', renderCartoes);
  Router.register('/assinaturas', renderAssinaturas);
  Router.register('/metas', renderMetas);
  Router.register('/fechar-mes', renderFecharMes);
  Router.register('/historico', renderHistorico);
  Router.register('/configuracoes', renderConfiguracoes);

  // 4. Initialize router
  Router.init();

  // 5. Update top bar on navigation
  window.addEventListener('hashchange', () => {
    renderTopBar(document.getElementById('top-bar'));
  });

  // 6. Register service worker
  registerServiceWorker();

  console.log('✅ App inicializado com sucesso');
}

// ==========================================
//  Service Worker Registration
// ==========================================
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.register('./sw.js', { scope: './' })
    .then((registration) => {
      console.log('📦 Service Worker registrado');

      // Check for updates periodically (every 30 minutes)
      setInterval(() => {
        registration.update();
      }, 30 * 60 * 1000);

      // Listen for new service worker
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New version available — activate it silently
            console.log('🔄 Nova versão disponível, ativando...');
            newWorker.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
    })
    .catch((err) => {
      console.error('Erro no Service Worker:', err);
    });

  // Listen for messages from SW
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'SW_UPDATED') {
      showToast(`✨ Atualizamos para a nova versão com sucesso.`, 'success', 5000);
    }
    if (event.data?.type === 'UPDATE_READY') {
      showToast('Nova versão disponível! Atualizamos para você 🔄', 'success', 5000);
    }
  });

  // Handle controller change (new SW activated)
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    // Soft reload — no full page refresh to preserve UX
    showToast('✨ Atualizamos para a nova versão com sucesso.', 'success', 5000);
  });
}

// ==========================================
//  Start the app
// ==========================================
document.addEventListener('DOMContentLoaded', initApp);
