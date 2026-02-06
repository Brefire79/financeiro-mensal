/* ========================================
   Historico Page — Histórico Financeiro
   Meses fechados com comparativo visual
   Design responsivo para celular e notebook
   ======================================== */

import { Store } from '../store.js';
import { formatCurrency, getMesAnoLabel } from '../utils.js';
import { ButtonRounded } from '../components/ButtonRounded.js';
import { openModal, closeModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';
import { Router } from '../router.js';

// Formata mesId (2026-02) → 02/2026
function formatarMes(id) {
  const [ano, mes] = id.split('-');
  return `${mes}/${ano}`;
}

export function renderHistorico(container) {
  const fechamentos = [...Store.state.fechamentos].sort((a, b) => b.id.localeCompare(a.id));

  container.innerHTML = `
    <div class="page-title">Histórico Financeiro</div>
    <div class="page-subtitle">Meses fechados</div>

    <!-- Botão Voltar -->
    <button class="btn btn-secondary btn-sm mb-16" id="btn-voltar-fechar">
      ← Voltar para Fechar Mês
    </button>

    ${fechamentos.length > 0 ? `
      <!-- Totais acumulados -->
      <div class="card mb-16">
        <div class="card-header">
          <span class="card-title">Resumo Acumulado</span>
          <span class="chip chip-primary">${fechamentos.length} mês(es)</span>
        </div>
        <div class="resumo-grid">
          <div class="resumo-item">
            <span class="resumo-item__label">Receitas</span>
            <span class="resumo-item__valor positivo">${formatCurrency(fechamentos.reduce((s, f) => s + f.receitasTotais, 0))}</span>
          </div>
          <div class="resumo-item">
            <span class="resumo-item__label">Despesas</span>
            <span class="resumo-item__valor negativo">${formatCurrency(fechamentos.reduce((s, f) => s + f.despesasTotais, 0))}</span>
          </div>
          <div class="resumo-item">
            <span class="resumo-item__label">Dívidas</span>
            <span class="resumo-item__valor" style="color:var(--orange)">${formatCurrency(fechamentos.reduce((s, f) => s + f.dividasTotais, 0))}</span>
          </div>
          <div class="resumo-item">
            <span class="resumo-item__label">Saldo Total</span>
            <span class="resumo-item__valor ${fechamentos.reduce((s, f) => s + f.saldoFinal, 0) >= 0 ? 'positivo' : 'negativo'}">${formatCurrency(fechamentos.reduce((s, f) => s + f.saldoFinal, 0))}</span>
          </div>
        </div>
      </div>

      <!-- Mini gráfico comparativo de barras -->
      <div class="card mb-16">
        <div class="card-header">
          <span class="card-title">Comparativo Mensal</span>
        </div>
        <div class="historico-mini-chart">
          ${fechamentos.slice(0, 6).reverse().map(f => {
            const maxBar = Math.max(f.receitasTotais, f.despesasTotais + f.dividasTotais, 1);
            const recH = Math.round((f.receitasTotais / maxBar) * 100);
            const despH = Math.round(((f.despesasTotais + f.dividasTotais) / maxBar) * 100);
            const label = formatarMes(f.id).split('/')[0]; // só o mês
            return `
              <div class="historico-mini-col">
                <div class="historico-mini-bars">
                  <div class="historico-mini-bar historico-mini-bar-rec" style="height:${recH}%"></div>
                  <div class="historico-mini-bar historico-mini-bar-desp" style="height:${despH}%"></div>
                </div>
                <div class="historico-mini-label">${label}</div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="chart-legend mt-8" style="justify-content:center">
          <div class="chart-legend-item"><span class="chart-legend-dot" style="background:var(--success)"></span><span>Receitas</span></div>
          <div class="chart-legend-item"><span class="chart-legend-dot" style="background:var(--danger)"></span><span>Despesas + Dívidas</span></div>
        </div>
      </div>

      <!-- Lista de meses fechados -->
      <div class="section historico-lista">
        <div class="section-header">
          <h3 class="section-title">Meses</h3>
        </div>
        ${fechamentos.map(f => {
          const label = getMesAnoLabel(f.id);
          const mesFormatado = formatarMes(f.id);
          const dataFechamento = new Date(f.fechadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
          const maxInline = Math.max(f.receitasTotais, f.despesasTotais + f.dividasTotais, 1);

          return `
            <div class="card mb-12 historico-mes-card card-mes" data-fechamento-id="${f.id}">
              <div class="cabecalho flex items-center justify-between mb-12">
                <div>
                  <h3 style="font-size:1.0625rem;font-weight:700;margin:0">${mesFormatado}</h3>
                  <div class="text-xs text-secondary">Fechado em ${dataFechamento}</div>
                </div>
                <span class="saldo chip ${f.saldoFinal >= 0 ? 'chip-success positivo' : 'chip-danger negativo'}">
                  ${f.saldoFinal >= 0 ? '📈' : '📉'} Saldo: ${formatCurrency(f.saldoFinal)}
                </span>
              </div>

              <!-- Detalhes -->
              <div class="detalhes mb-12">
                <p class="text-sm">Receitas: <span class="positivo font-semibold">${formatCurrency(f.receitasTotais)}</span></p>
                <p class="text-sm">Despesas: <span class="negativo font-semibold">${formatCurrency(f.despesasTotais)}</span></p>
                <p class="text-sm">Dívidas: <span class="font-semibold" style="color:var(--orange)">${formatCurrency(f.dividasTotais)}</span></p>
                ${f.observacao ? `<p class="text-sm" style="font-style:italic;margin-top:6px">📝 ${f.observacao}</p>` : ''}
              </div>

              <!-- Mini bars inline -->
              <div class="fechar-bars" style="gap:8px">
                <div class="fechar-bar-row" style="gap:8px">
                  <div class="fechar-bar-label" style="min-width:auto;font-size:0.6875rem">
                    <span>📈</span>
                  </div>
                  <div class="fechar-bar-track" style="height:6px">
                    <div class="fechar-bar-fill fechar-bar-receita" style="width:${Math.round((f.receitasTotais / maxInline) * 100)}%"></div>
                  </div>
                  <div class="text-xs font-semibold positivo" style="min-width:80px;text-align:right">${formatCurrency(f.receitasTotais)}</div>
                </div>
                <div class="fechar-bar-row" style="gap:8px">
                  <div class="fechar-bar-label" style="min-width:auto;font-size:0.6875rem">
                    <span>📉</span>
                  </div>
                  <div class="fechar-bar-track" style="height:6px">
                    <div class="fechar-bar-fill fechar-bar-despesa" style="width:${Math.round((f.despesasTotais / maxInline) * 100)}%"></div>
                  </div>
                  <div class="text-xs font-semibold negativo" style="min-width:80px;text-align:right">${formatCurrency(f.despesasTotais)}</div>
                </div>
                <div class="fechar-bar-row" style="gap:8px">
                  <div class="fechar-bar-label" style="min-width:auto;font-size:0.6875rem">
                    <span>💸</span>
                  </div>
                  <div class="fechar-bar-track" style="height:6px">
                    <div class="fechar-bar-fill fechar-bar-divida" style="width:${Math.round((f.dividasTotais / maxInline) * 100)}%"></div>
                  </div>
                  <div class="text-xs font-semibold" style="min-width:80px;text-align:right;color:var(--orange)">${formatCurrency(f.dividasTotais)}</div>
                </div>
              </div>

              <!-- Botão Ver Detalhes -->
              <div class="mt-12" style="text-align:center">
                <button class="btn btn-secondary btn-sm btn-ver-detalhe" data-id="${f.id}">
                  🔍 Ver Detalhes
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="empty-state">
        <div class="empty-state__icon">📂</div>
        <div class="empty-state__title">Nenhum mês fechado</div>
        <div class="empty-state__text">Feche o mês atual para começar a construir seu histórico financeiro</div>
        <button class="btn btn-primary mt-16" id="btn-ir-fechar">Fechar Mês Atual</button>
      </div>
    `}
  `;

  // Bind: Voltar
  document.getElementById('btn-voltar-fechar')?.addEventListener('click', () => {
    Router.navigate('/fechar-mes');
  });

  // Bind: Ir fechar (empty state)
  document.getElementById('btn-ir-fechar')?.addEventListener('click', () => {
    Router.navigate('/fechar-mes');
  });

  // Bind: Botões "Ver Detalhes"
  container.querySelectorAll('.btn-ver-detalhe[data-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = Store.state.fechamentos.find(fech => fech.id === btn.dataset.id);
      if (f) openDetalhesFechamento(f, container);
    });
  });

  // Bind: Click on month card (fallback)
  container.querySelectorAll('.historico-mes-card[data-fechamento-id]').forEach(el => {
    el.addEventListener('click', (e) => {
      // Ignore if clicked on a button
      if (e.target.closest('button')) return;
      const f = Store.state.fechamentos.find(fech => fech.id === el.dataset.fechamentoId);
      if (f) openDetalhesFechamento(f, container);
    });
  });
}

function openDetalhesFechamento(f, pageContainer) {
  const mesFormatado = formatarMes(f.id);
  const label = getMesAnoLabel(f.id);
  const dataFechamento = new Date(f.fechadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  openModal(`${label} (${mesFormatado})`, `
    <div class="flex flex-col gap-16">
      <div class="text-center">
        <div style="font-size:2.5rem;margin-bottom:4px">${f.saldoFinal >= 0 ? '📈' : '📉'}</div>
        <div class="text-xs text-secondary">Fechado em ${dataFechamento}</div>
      </div>

      <div class="resumo-grid">
        <div class="resumo-item">
          <span class="resumo-item__label">Receitas</span>
          <span class="resumo-item__valor positivo">${formatCurrency(f.receitasTotais)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Despesas Fixas</span>
          <span class="resumo-item__valor negativo">${formatCurrency(f.despesasFixas || 0)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Despesas Variáveis</span>
          <span class="resumo-item__valor negativo">${formatCurrency(f.despesasVariaveis || 0)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Dívidas</span>
          <span class="resumo-item__valor" style="color:var(--orange)">${formatCurrency(f.dividasTotais)}</span>
        </div>
      </div>

      <div class="card" style="box-shadow:none;background:var(--bg);text-align:center">
        <div class="text-xs text-secondary">Saldo Final</div>
        <div style="font-size:1.75rem;font-weight:800;letter-spacing:-0.03em" class="${f.saldoFinal >= 0 ? 'positivo' : 'negativo'}">
          ${formatCurrency(f.saldoFinal)}
        </div>
      </div>

      ${f.observacao ? `
        <div class="alerta-card alerta-info">
          <span class="alerta-card__icon">💬</span>
          <span class="alerta-card__text">${f.observacao}</span>
        </div>
      ` : ''}

      <div class="modal-actions">
        <button class="btn btn-danger btn-full" id="btn-del-fechamento">🗑️ Excluir</button>
        <button class="btn btn-secondary btn-full" id="btn-close-fechamento">Fechar</button>
      </div>
    </div>
  `);

  document.getElementById('btn-close-fechamento')?.addEventListener('click', closeModal);
  document.getElementById('btn-del-fechamento')?.addEventListener('click', async () => {
    await Store.removeFechamento(f.id);
    closeModal();
    showToast('Fechamento excluído', 'success');
    renderHistorico(pageContainer);
  });
}
