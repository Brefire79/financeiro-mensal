/* ========================================
   AlertaFatura Component
   ======================================== */

/**
 * Renders an alert card
 * @param {Object} alerta
 * @param {string} alerta.tipo - info | success | warning | danger
 * @param {string} alerta.icone - emoji
 * @param {string} alerta.texto
 * @returns {string}
 */
export function renderAlerta(alerta) {
  return `
    <div class="alerta-card alerta-${alerta.tipo}">
      <span class="alerta-card__icon">${alerta.icone}</span>
      <span class="alerta-card__text">${alerta.texto}</span>
    </div>
  `;
}

/**
 * Renders a list of alerts
 * @param {Array} alertas
 * @returns {string}
 */
export function renderAlertas(alertas) {
  if (!alertas || alertas.length === 0) return '';
  
  return `
    <div class="section">
      <div class="section-header">
        <h3 class="section-title">⚡ Alertas</h3>
      </div>
      ${alertas.map(renderAlerta).join('')}
    </div>
  `;
}
