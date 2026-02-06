/* ========================================
   CardResumoMes Component
   ======================================== */

import { formatCurrency, getMesAnoLabel, getDiasRestantesMes } from '../utils.js';
import { Store } from '../store.js';

export function renderCardResumoMes() {
  const resumo = Store.getResumoMensal();
  const diasRestantes = getDiasRestantesMes();
  const saldoClass = resumo.saldo >= 0 ? 'positivo' : 'negativo';
  const mesLabel = getMesAnoLabel(Store.state.mesAtual);

  return `
    <div class="card">
      <div class="saldo-destaque">
        <div class="saldo-destaque__label">Saldo atual</div>
        <div class="saldo-destaque__valor ${saldoClass}">${formatCurrency(resumo.saldo)}</div>
        <div class="text-sm text-secondary mt-8">${diasRestantes} dias restantes em ${mesLabel}</div>
      </div>
      <div class="resumo-grid">
        <div class="resumo-item">
          <span class="resumo-item__label">Receitas</span>
          <span class="resumo-item__valor positivo">${formatCurrency(resumo.receitas)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Despesas</span>
          <span class="resumo-item__valor negativo">${formatCurrency(resumo.despesas)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Parcelas</span>
          <span class="resumo-item__valor neutro">${formatCurrency(resumo.totalParcelamentos)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Assinaturas</span>
          <span class="resumo-item__valor neutro">${formatCurrency(resumo.totalAssinaturas)}</span>
        </div>
      </div>
    </div>
  `;
}
