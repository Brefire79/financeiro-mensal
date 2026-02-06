/* ========================================
   MetaFinanceira Component
   ======================================== */

import { formatCurrency } from '../utils.js';

/**
 * Renders a meta (goal) card with animated progress bar
 * @param {Object} meta
 * @returns {string}
 */
export function renderMetaCard(meta) {
  const progresso = Math.min((meta.valorAtual / meta.valorAlvo) * 100, 100);
  const tipoLabels = {
    economizar: 'Economizar',
    quitar: 'Quitar dívida',
    investir: 'Investir'
  };

  const dataLimite = new Date(meta.dataLimite + 'T00:00:00');
  const hoje = new Date();
  const diasRestantes = Math.max(0, Math.ceil((dataLimite - hoje) / (1000 * 60 * 60 * 24)));

  return `
    <div class="meta-card" data-meta-id="${meta.id}">
      <div class="meta-card__header">
        <div class="meta-card__emoji" style="background:${meta.cor}15">${meta.icone || '🎯'}</div>
        <div>
          <div class="meta-card__titulo">${meta.titulo}</div>
          <div class="meta-card__tipo">${tipoLabels[meta.tipo] || meta.tipo} · ${diasRestantes} dias restantes</div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-bar__fill" style="width:${progresso}%; background:${meta.cor}"></div>
      </div>
      <div class="meta-card__valores">
        <div>
          <span class="text-sm font-semibold">${formatCurrency(meta.valorAtual)}</span>
          <span class="text-xs text-secondary"> de ${formatCurrency(meta.valorAlvo)}</span>
        </div>
        <span class="chip chip-primary">${progresso.toFixed(0)}%</span>
      </div>
    </div>
  `;
}
