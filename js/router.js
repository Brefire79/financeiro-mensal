/* ========================================
   Router — Hash-based SPA Router
   ======================================== */

const routes = {};
let currentRoute = null;
let contentEl = null;

function register(path, handler) {
  routes[path] = handler;
}

function navigate(path) {
  if (window.location.hash === `#${path}`) {
    // Force re-render even if same route
    handleRoute();
  } else {
    window.location.hash = path;
  }
}

function getCurrentPath() {
  return window.location.hash.slice(1) || '/home';
}

function handleRoute() {
  const path = getCurrentPath();
  contentEl = contentEl || document.getElementById('page-content');
  
  if (!contentEl) return;

  const handler = routes[path];
  if (handler) {
    // Animate page transition
    contentEl.style.animation = 'none';
    contentEl.offsetHeight; // Trigger reflow
    contentEl.style.animation = 'pageIn 0.35s ease-out';
    
    currentRoute = path;
    handler(contentEl);
  } else {
    // Default to home
    navigate('/home');
  }
}

function init() {
  window.addEventListener('hashchange', handleRoute);
  
  // Initial route
  if (!window.location.hash) {
    window.location.hash = '/home';
  } else {
    handleRoute();
  }
}

export const Router = {
  register,
  navigate,
  getCurrentPath,
  init
};
