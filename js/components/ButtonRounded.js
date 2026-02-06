/* ========================================
   ButtonRounded Component
   ======================================== */

/**
 * Renders a rounded button with Apple-style transitions
 * @param {Object} opts
 * @param {string} opts.text - Button text
 * @param {string} [opts.variant='primary'] - primary | secondary | danger
 * @param {string} [opts.size=''] - sm | '' | full
 * @param {string} [opts.icon=''] - SVG icon HTML
 * @param {string} [opts.id=''] - Button ID
 * @param {string} [opts.className=''] - Extra classes
 * @returns {string} HTML string
 */
export function ButtonRounded({ text, variant = 'primary', size = '', icon = '', id = '', className = '' }) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size ? `btn-${size}` : '',
    className
  ].filter(Boolean).join(' ');

  return `
    <button class="${classes}" ${id ? `id="${id}"` : ''}>
      ${icon ? `<span class="btn-icon-inner">${icon}</span>` : ''}
      ${text}
    </button>
  `;
}

/**
 * Renders a FAB (Floating Action Button)
 * @param {Object} opts
 * @param {string} opts.id
 * @param {string} [opts.icon]
 * @returns {string}
 */
export function FAB({ id, icon = '' }) {
  return `
    <button class="btn btn-fab" id="${id}" aria-label="Adicionar">
      ${icon || '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'}
    </button>
  `;
}
