/* ========================================
   TopBar Component
   ======================================== */

import { getMesAnoLabel } from '../utils.js';
import { Store } from '../store.js';

export function renderTopBar(container) {
  const mesLabel = getMesAnoLabel(Store.state.mesAtual);
  
  container.innerHTML = `
    <header class="top-bar">
      <div>
        <div class="top-bar__title">Orçamento Inteligente</div>
        <div class="top-bar__subtitle">${mesLabel}</div>
      </div>
      <button class="top-bar__action" id="btn-notif" aria-label="Notificações">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      </button>
    </header>
  `;
}
