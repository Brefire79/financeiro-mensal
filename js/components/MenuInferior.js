/* ========================================
   MenuInferior Component
   ======================================== */

import { Icons } from '../utils.js';
import { Router } from '../router.js';

const menuItems = [
  { path: '/home', label: 'Início', icon: Icons.home },
  { path: '/cartoes', label: 'Cartões', icon: Icons.creditCard },
  { path: '/fechar-mes', label: 'Fechar Mês', icon: Icons.calendarCheck },
  { path: '/assinaturas', label: 'Assinaturas', icon: Icons.repeat },
  { path: '/configuracoes', label: 'Ajustes', icon: Icons.settings }
];

export function renderMenuInferior(container) {
  const current = Router.getCurrentPath();

  container.innerHTML = `
    <nav class="menu-inferior">
      ${menuItems.map((item) => `
        <button class="menu-item ${current === item.path ? 'active' : ''}" data-path="${item.path}" aria-label="${item.label}">
          ${item.icon}
          <span>${item.label}</span>
        </button>
      `).join('')}
    </nav>
  `;

  // Bind click events
  container.querySelectorAll('.menu-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const path = btn.dataset.path;
      Router.navigate(path);
      updateActive(container, path);
    });
  });
}

function updateActive(container, activePath) {
  container.querySelectorAll('.menu-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.path === activePath);
  });
}

// Listen to hash changes to update active state
export function initMenuListener() {
  window.addEventListener('hashchange', () => {
    const container = document.getElementById('menu-inferior');
    if (container) {
      const current = Router.getCurrentPath();
      updateActive(container, current);
    }
  });
}
