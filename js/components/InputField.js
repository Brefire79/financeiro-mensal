/* ========================================
   InputField Component
   ======================================== */

/**
 * Renders an input field with label
 * @param {Object} opts
 * @param {string} opts.label
 * @param {string} opts.name
 * @param {string} [opts.type='text']
 * @param {string} [opts.placeholder='']
 * @param {string} [opts.value='']
 * @param {boolean} [opts.required=false]
 * @param {string} [opts.step='']
 * @param {string} [opts.min='']
 * @param {string} [opts.max='']
 * @returns {string}
 */
export function InputField({ label, name, type = 'text', placeholder = '', value = '', required = false, step = '', min = '', max = '' }) {
  return `
    <div class="input-group">
      <label for="field-${name}">${label}</label>
      <input 
        class="input-field" 
        type="${type}" 
        id="field-${name}" 
        name="${name}" 
        placeholder="${placeholder}"
        value="${value}"
        ${required ? 'required' : ''}
        ${step ? `step="${step}"` : ''}
        ${min ? `min="${min}"` : ''}
        ${max ? `max="${max}"` : ''}
      />
    </div>
  `;
}

/**
 * Renders a select dropdown
 * @param {Object} opts
 * @param {string} opts.label
 * @param {string} opts.name
 * @param {Array<{value:string,text:string}>} opts.options
 * @param {string} [opts.selected='']
 * @returns {string}
 */
export function SelectField({ label, name, options, selected = '' }) {
  return `
    <div class="input-group">
      <label for="field-${name}">${label}</label>
      <select class="input-field" id="field-${name}" name="${name}">
        <option value="" disabled ${!selected ? 'selected' : ''}>Selecione...</option>
        ${options.map((opt) => `
          <option value="${opt.value}" ${opt.value === selected ? 'selected' : ''}>${opt.text}</option>
        `).join('')}
      </select>
    </div>
  `;
}
