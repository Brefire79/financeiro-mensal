/* ========================================
   Home Page — Visão Mensal
   ======================================== */

import { Store } from '../store.js';
import { Router } from '../router.js';
import { formatCurrency, formatDate, Icons } from '../utils.js';
import { renderCardResumoMes } from '../components/CardResumoMes.js';
import { renderChartContainer, drawDonutChart } from '../components/GraficoCategorias.js';
import { renderAlertas } from '../components/AlertaFatura.js';
import { ButtonRounded, FAB } from '../components/ButtonRounded.js';
import { InputField, SelectField } from '../components/InputField.js';
import { openModal, closeModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function renderHome(container) {
  const resumo = Store.getResumoMensal();
  const alertas = Store.getAlertasAtivos();
  const transacoes = resumo.transacoesMes.sort((a, b) => new Date(b.data) - new Date(a.data));

  container.innerHTML = `
    <div class="page-title">Visão Geral</div>
    <div class="page-subtitle">Acompanhe suas finanças</div>

    ${renderAlertas(alertas)}

    <div class="section">
      ${renderCardResumoMes()}
    </div>

    <div class="section">
      ${renderChartContainer()}
    </div>

    <div class="section">
      <div class="section-header">
        <h3 class="section-title">Transações</h3>
        <button class="section-action" id="btn-ver-todas">Ver todas</button>
      </div>
      ${transacoes.length > 0 ? `
        <div class="list-card">
          ${transacoes.slice(0, 8).map((t) => {
            const cat = Store.state.categorias.find((c) => c.id === t.categoria) || { icone: '📌', cor: '#8E8E93', nome: 'Outros' };
            const isReceita = t.tipo === 'receita';
            return `
              <div class="list-item" data-transacao-id="${t.id}">
                <div class="list-item__icon" style="background:${cat.cor}15">
                  ${cat.icone}
                </div>
                <div class="list-item__content">
                  <div class="list-item__title">${t.descricao}</div>
                  <div class="list-item__subtitle">${cat.nome} · ${formatDate(t.data)}${t.recorrente ? ' · 🔄' : ''}</div>
                </div>
                <div class="list-item__right">
                  <div class="list-item__valor ${isReceita ? 'positivo' : 'negativo'}">
                    ${isReceita ? '+' : '-'} ${formatCurrency(t.valor)}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-state__icon">📊</div>
          <div class="empty-state__title">Nenhuma transação</div>
          <div class="empty-state__text">Adicione receitas e despesas para começar a acompanhar</div>
        </div>
      `}
    </div>

    <!-- Atalhos Rápidos -->
    <div class="section">
      <div class="section-header">
        <h3 class="section-title">Atalhos</h3>
      </div>
      <div class="quick-links-grid">
        <button class="quick-link-card" id="btn-goto-fechar">
          <span class="quick-link-icon">${Icons.calendarCheck}</span>
          <span class="quick-link-label">Fechar Mês</span>
          <span class="quick-link-desc">Consolidar finanças</span>
        </button>
        <button class="quick-link-card" id="btn-goto-metas">
          <span class="quick-link-icon">🎯</span>
          <span class="quick-link-label">Metas</span>
          <span class="quick-link-desc">Objetivos financeiros</span>
        </button>
        <button class="quick-link-card" id="btn-goto-historico">
          <span class="quick-link-icon">${Icons.archive}</span>
          <span class="quick-link-label">Histórico</span>
          <span class="quick-link-desc">Meses fechados</span>
        </button>
      </div>
    </div>

    ${FAB({ id: 'fab-add-transacao' })}
  `;

  // Quick link navigation
  document.getElementById('btn-goto-fechar')?.addEventListener('click', () => Router.navigate('/fechar-mes'));
  document.getElementById('btn-goto-metas')?.addEventListener('click', () => Router.navigate('/metas'));
  document.getElementById('btn-goto-historico')?.addEventListener('click', () => Router.navigate('/historico'));

  // Draw chart
  setTimeout(() => {
    const gastos = Store.getGastosPorCategoria();
    drawDonutChart('chart-categorias', gastos);
  }, 100);

  // Bind FAB
  document.getElementById('fab-add-transacao')?.addEventListener('click', () => openFormTransacao());

  // Bind delete on long press (simplified: click)
  container.querySelectorAll('.list-item[data-transacao-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.transacaoId;
      const t = Store.state.transacoes.find((tr) => tr.id === id);
      if (t) openTransacaoDetail(t, container);
    });
  });
}

function openTransacaoDetail(transacao, pageContainer) {
  const cat = Store.state.categorias.find((c) => c.id === transacao.categoria) || { icone: '📌', nome: 'Outros' };
  const isReceita = transacao.tipo === 'receita';

  openModal(transacao.descricao, `
    <div class="flex flex-col gap-16">
      <div class="flex items-center gap-12">
        <span style="font-size:2rem">${cat.icone}</span>
        <div>
          <div class="text-sm text-secondary">${cat.nome}</div>
          <div class="text-lg font-semibold ${isReceita ? 'positivo' : 'negativo'}">
            ${isReceita ? '+' : '-'} ${formatCurrency(transacao.valor)}
          </div>
        </div>
      </div>
      <div class="text-sm text-secondary">
        Data: ${formatDate(transacao.data)} ${transacao.recorrente ? '· Recorrente 🔄' : ''}
        ${transacao.cartaoId ? `<br>Cartão: ${Store.state.cartoes.find(c => c.id === transacao.cartaoId)?.nome || ''}` : ''}
      </div>
      <div class="modal-actions">
        <button class="btn btn-danger btn-full" id="btn-del-transacao">Excluir</button>
        <button class="btn btn-secondary btn-full" id="btn-close-detail">Fechar</button>
      </div>
    </div>
  `);

  document.getElementById('btn-del-transacao')?.addEventListener('click', async () => {
    await Store.removeTransacao(transacao.id);
    closeModal();
    showToast('Transação excluída', 'success');
    renderHome(pageContainer);
  });

  document.getElementById('btn-close-detail')?.addEventListener('click', closeModal);
}

function openFormTransacao() {
  const categorias = Store.state.categorias;
  const cartoes = Store.state.cartoes;

  const body = openModal('Nova Transação', `
    <form id="form-transacao">
      <div class="tabs" id="tipo-tabs">
        <button type="button" class="tab active" data-tipo="despesa">Despesa</button>
        <button type="button" class="tab" data-tipo="receita">Receita</button>
      </div>
      <input type="hidden" name="tipo" id="field-tipo" value="despesa">
      
      ${InputField({ label: 'Descrição', name: 'descricao', placeholder: 'Ex: Supermercado', required: true })}
      ${InputField({ label: 'Valor (R$)', name: 'valor', type: 'number', placeholder: '0,00', step: '0.01', min: '0', required: true })}
      ${InputField({ label: 'Data', name: 'data', type: 'date', value: new Date().toISOString().split('T')[0], required: true })}
      ${SelectField({ label: 'Categoria', name: 'categoria', options: categorias.map(c => ({ value: c.id, text: `${c.icone} ${c.nome}` })) })}
      ${SelectField({ label: 'Cartão (opcional)', name: 'cartaoId', options: [{ value: '', text: 'Nenhum (dinheiro/PIX)' }, ...cartoes.map(c => ({ value: c.id, text: c.nome }))] })}
      
      <label style="display:flex;align-items:center;gap:8px;margin:12px 0;font-size:0.875rem;cursor:pointer">
        <input type="checkbox" name="recorrente" style="width:18px;height:18px;accent-color:var(--primary)">
        Transação recorrente (mensal)
      </label>

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-full" id="btn-cancel-trans">Cancelar</button>
        <button type="submit" class="btn btn-primary btn-full">Salvar</button>
      </div>
    </form>
  `);

  // Tab switching
  document.querySelectorAll('#tipo-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#tipo-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('field-tipo').value = tab.dataset.tipo;
    });
  });

  document.getElementById('btn-cancel-trans')?.addEventListener('click', closeModal);

  document.getElementById('form-transacao')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    
    await Store.addTransacao({
      tipo: form.get('tipo'),
      descricao: form.get('descricao'),
      valor: parseFloat(form.get('valor')),
      data: form.get('data'),
      categoria: form.get('categoria') || 'cat-outros',
      cartaoId: form.get('cartaoId') || null,
      recorrente: form.has('recorrente')
    });

    closeModal();
    showToast('Transação adicionada!', 'success');
    
    const pageContent = document.getElementById('page-content');
    if (pageContent) renderHome(pageContent);
  });
}
