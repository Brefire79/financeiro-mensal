/* ========================================
   FecharMes Page — Consolidação Mensal
   Fechamento mensal financeiro completo
   Design responsivo para celular e notebook
   ======================================== */

import { Store } from '../store.js';
import { formatCurrency, getMesAnoLabel, getMesAnoAtual, Icons } from '../utils.js';
import { renderCardResumoMes } from '../components/CardResumoMes.js';
import { ButtonRounded } from '../components/ButtonRounded.js';
import { openModal, closeModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';
import { Router } from '../router.js';

export function renderFecharMes(container) {
  const mesAtual = Store.state.mesAtual;
  const mesLabel = getMesAnoLabel(mesAtual);
  const resumo = Store.getResumoParaFechamento();
  const jaFechado = Store.isMesFechado();
  const fechamentoExistente = Store.getFechamento(mesAtual);
  const totalFechamentos = Store.state.fechamentos.length;

  // Bar chart data
  const maxVal = Math.max(resumo.receitasTotais, resumo.despesasTotais, resumo.dividasTotais, 1);

  container.innerHTML = `
    <div class="page-title">Fechamento do Mês</div>
    <div class="page-subtitle">${mesLabel}</div>

    ${jaFechado ? `
      <div class="alerta-card alerta-success mb-16 fechar-confirmado" id="msg-confirmacao">
        <span class="alerta-card__icon">✅</span>
        <span class="alerta-card__text">
          Mês ${mesAtual} fechado com sucesso!<br>
          <span class="text-xs">
            Fechado em ${new Date(fechamentoExistente.fechadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}${fechamentoExistente.observacao ? ` — "${fechamentoExistente.observacao}"` : ''}
          </span>
        </span>
      </div>
    ` : ''}

    <!-- CardResumoMes — Resumo Rápido -->
    <div class="section mb-16">
      ${renderCardResumoMes()}
    </div>

    <!-- GraficoResumoMensal — Barras Horizontais -->
    <div class="card mb-16 fechar-chart-card">
      <div class="card-header">
        <span class="card-title">Visão Geral</span>
      </div>
      
      <div class="fechar-bars">
        <div class="fechar-bar-row">
          <div class="fechar-bar-label">
            <span class="fechar-bar-icon">📈</span>
            <span>Receitas</span>
          </div>
          <div class="fechar-bar-track">
            <div class="fechar-bar-fill fechar-bar-receita" style="width:0%" data-width="${Math.round((resumo.receitasTotais / maxVal) * 100)}%"></div>
          </div>
          <div class="fechar-bar-value positivo">${formatCurrency(resumo.receitasTotais)}</div>
        </div>
        
        <div class="fechar-bar-row">
          <div class="fechar-bar-label">
            <span class="fechar-bar-icon">📉</span>
            <span>Despesas</span>
          </div>
          <div class="fechar-bar-track">
            <div class="fechar-bar-fill fechar-bar-despesa" style="width:0%" data-width="${Math.round((resumo.despesasTotais / maxVal) * 100)}%"></div>
          </div>
          <div class="fechar-bar-value negativo">${formatCurrency(resumo.despesasTotais)}</div>
        </div>

        <div class="fechar-bar-row">
          <div class="fechar-bar-label">
            <span class="fechar-bar-icon">💸</span>
            <span>Dívidas</span>
          </div>
          <div class="fechar-bar-track">
            <div class="fechar-bar-fill fechar-bar-divida" style="width:0%" data-width="${Math.round((resumo.dividasTotais / maxVal) * 100)}%"></div>
          </div>
          <div class="fechar-bar-value" style="color:var(--orange)">${formatCurrency(resumo.dividasTotais)}</div>
        </div>
      </div>
    </div>

    <!-- Detalhamento -->
    <div class="card mb-16">
      <div class="card-header">
        <span class="card-title">Detalhamento</span>
      </div>
      <div class="list-card" style="box-shadow:none">
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--success-bg)">💰</div>
          <div class="list-item__content">
            <div class="list-item__title">Total de Receitas</div>
            <div class="list-item__subtitle">${resumo.receitas.length} lançamento(s)</div>
          </div>
          <div class="list-item__valor positivo">${formatCurrency(resumo.receitasTotais)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--danger-bg)">🧾</div>
          <div class="list-item__content">
            <div class="list-item__title">Despesas Fixas</div>
            <div class="list-item__subtitle">Recorrentes</div>
          </div>
          <div class="list-item__valor negativo">${formatCurrency(resumo.despesasFixas)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--warning-bg)">🛍️</div>
          <div class="list-item__content">
            <div class="list-item__title">Despesas Variáveis</div>
            <div class="list-item__subtitle">Avulsas</div>
          </div>
          <div class="list-item__valor negativo">${formatCurrency(resumo.despesasVariaveis)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:rgba(255,149,0,0.1)">📋</div>
          <div class="list-item__content">
            <div class="list-item__title">Parcelamentos</div>
            <div class="list-item__subtitle">${Store.state.parcelamentos.filter(p => p.parcelaAtual <= p.parcelas).length} parcela(s) ativa(s)</div>
          </div>
          <div class="list-item__valor" style="color:var(--orange)">${formatCurrency(resumo.totalParcelamentos)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:rgba(255,149,0,0.1)">📱</div>
          <div class="list-item__content">
            <div class="list-item__title">Assinaturas</div>
            <div class="list-item__subtitle">${Store.state.assinaturas.filter(a => a.ativa).length} ativa(s)</div>
          </div>
          <div class="list-item__valor" style="color:var(--orange)">${formatCurrency(resumo.totalAssinaturas)}</div>
        </div>
      </div>
    </div>

    <!-- Saldo Final -->
    <div class="card fechar-saldo-card mb-16">
      <div class="fechar-saldo-destaque">
        <div class="fechar-saldo-label">Saldo Final do Mês</div>
        <div class="fechar-saldo-valor ${resumo.saldoFinal >= 0 ? 'positivo' : 'negativo'}">
          ${formatCurrency(resumo.saldoFinal)}
        </div>
        <div class="fechar-saldo-formula text-xs text-secondary mt-8">
          Receitas − Despesas − Dívidas
        </div>
      </div>
    </div>

    <!-- Observação do mês -->
    <div class="card mb-16">
      <div class="card-header">
        <span class="card-title">Observações do mês...</span>
      </div>
      <div class="input-group" style="margin-bottom:0">
        <textarea 
          class="input-field fechar-textarea" 
          id="field-observacao" 
          rows="3" 
          placeholder="Observações do mês..."
        >${fechamentoExistente?.observacao || ''}</textarea>
      </div>
    </div>

    <!-- Botão principal de ação -->
    <div class="fechar-actions">
      ${jaFechado ? `
        <button class="btn btn-primary btn-full fechar-btn" id="btn-refazer-fechamento">
          🔄 Refazer Fechamento
        </button>
      ` : `
        <button class="btn btn-primary btn-full fechar-btn" id="btn-fechar-mes">
          📅 Fechar Mês Atual
        </button>
      `}
    </div>

    <!-- Confirmação inline (aparece após fechar com sucesso) -->
    <div id="confirmacao-inline" class="fechar-confirmacao-msg" style="display:none">
      <span class="fechar-confirmacao-icon">✅</span>
      <span class="fechar-confirmacao-text"></span>
    </div>

    <!-- Link para Histórico -->
    ${totalFechamentos > 0 ? `
      <div class="fechar-historico-link mt-16">
        <button class="btn btn-secondary btn-full" id="btn-ver-historico">
          📂 Ver Histórico de Meses (${totalFechamentos})
        </button>
      </div>
    ` : ''}

    <!-- Link para Metas -->
    <div class="mt-16">
      <button class="btn btn-secondary btn-full" id="btn-ir-metas">
        🎯 Gerenciar Metas Financeiras
      </button>
    </div>

    <div class="version-tag mt-24">
      Dados consolidados automaticamente a partir dos lançamentos
    </div>
  `;

  // Animate bars
  requestAnimationFrame(() => {
    setTimeout(() => {
      container.querySelectorAll('.fechar-bar-fill').forEach((bar) => {
        bar.style.width = bar.dataset.width;
      });
    }, 150);
  });

  // Bind: Fechar Mês
  document.getElementById('btn-fechar-mes')?.addEventListener('click', () => {
    confirmFecharMes(container);
  });

  // Bind: Refazer Fechamento
  document.getElementById('btn-refazer-fechamento')?.addEventListener('click', () => {
    confirmFecharMes(container, true);
  });

  // Bind: Ver Histórico
  document.getElementById('btn-ver-historico')?.addEventListener('click', () => {
    Router.navigate('/historico');
  });

  // Bind: Ir para Metas
  document.getElementById('btn-ir-metas')?.addEventListener('click', () => {
    Router.navigate('/metas');
  });
}

function confirmFecharMes(pageContainer, isRefazer = false) {
  const mesLabel = getMesAnoLabel(Store.state.mesAtual);
  const mesId = Store.state.mesAtual;

  openModal(isRefazer ? 'Refazer Fechamento' : 'Confirmar Fechamento', `
    <div class="flex flex-col gap-16 text-center">
      <div style="font-size:3rem">${isRefazer ? '🔄' : '📅'}</div>
      <p style="font-size:0.9375rem;line-height:1.6">
        ${isRefazer
          ? `Deseja <strong>refazer o fechamento</strong> de <strong>${mesLabel}</strong>? Os dados serão atualizados com os lançamentos atuais.`
          : `Ao fechar <strong>${mesLabel}</strong>, as transações recorrentes serão copiadas para o próximo mês e os parcelamentos avançarão.`
        }
      </p>
      <div class="alerta-card alerta-info" style="text-align:left">
        <span class="alerta-card__icon">💡</span>
        <span class="alerta-card__text">${isRefazer ? 'O histórico anterior será substituído.' : 'Você poderá consultar este mês no histórico a qualquer momento.'}</span>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-full" id="btn-cancel-fechar">Cancelar</button>
        <button class="btn btn-primary btn-full" id="btn-confirm-fechar">
          ${isRefazer ? '🔄 Refazer' : '✅ Confirmar'}
        </button>
      </div>
    </div>
  `);

  document.getElementById('btn-cancel-fechar')?.addEventListener('click', closeModal);
  document.getElementById('btn-confirm-fechar')?.addEventListener('click', async () => {
    const observacao = document.getElementById('field-observacao')?.value || '';
    
    try {
      // Fechar mês com side-effects completos (copiar recorrentes, avançar parcelas)
      const fechamento = await Store.fecharMes(observacao);
      closeModal();

      // Garantir upsert via salvarFechamento
      await Store.salvarFechamento(fechamento);

      // Toast de sucesso + confirmação inline
      showToast('🎉 Mês salvo! Veja no histórico 📂', 'success', 5000);

      // Mostrar confirmação inline animada
      const msgEl = document.getElementById('confirmacao-inline');
      const textEl = msgEl?.querySelector('.fechar-confirmacao-text');
      if (msgEl && textEl) {
        textEl.textContent = `Mês ${mesId} fechado com sucesso!`;
        msgEl.style.display = 'flex';
        msgEl.classList.add('fechar-confirmacao-anim');
      }

      // Re-render page com pequeno delay para ver a animação
      setTimeout(() => renderFecharMes(pageContainer), 1500);
    } catch (err) {
      console.error('Erro ao fechar mês:', err);
      showToast('Erro ao fechar o mês', 'danger');
    }
  });
}
