/* ========================================
   Cartões Page — Cartões + Parcelamentos
   ======================================== */

import { Store } from '../store.js';
import { formatCurrency, Icons } from '../utils.js';
import { FAB } from '../components/ButtonRounded.js';
import { InputField, SelectField } from '../components/InputField.js';
import { openModal, closeModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function renderCartoes(container) {
  const { cartoes, parcelamentos } = Store.state;

  container.innerHTML = `
    <div class="page-title">Cartões</div>
    <div class="page-subtitle">Gerencie cartões e parcelamentos</div>

    <!-- Tabs -->
    <div class="tabs" id="cartoes-tabs">
      <button class="tab active" data-tab="cartoes">Cartões</button>
      <button class="tab" data-tab="parcelamentos">Parcelamentos</button>
    </div>

    <div id="tab-content-cartoes">
      ${renderCartoesTab(cartoes)}
    </div>

    <div id="tab-content-parcelamentos" style="display:none">
      ${renderParcelamentosTab(parcelamentos)}
    </div>

    ${FAB({ id: 'fab-add-cartao' })}
  `;

  // Tab switching
  container.querySelectorAll('#cartoes-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('#cartoes-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const tabName = tab.dataset.tab;
      document.getElementById('tab-content-cartoes').style.display = tabName === 'cartoes' ? '' : 'none';
      document.getElementById('tab-content-parcelamentos').style.display = tabName === 'parcelamentos' ? '' : 'none';
      
      // Update FAB behavior
      updateFAB(tabName);
    });
  });

  // FAB
  updateFAB('cartoes');

  // Cartão click → detail
  container.querySelectorAll('.credit-card[data-cartao-id]').forEach(el => {
    el.addEventListener('click', () => {
      const cartao = cartoes.find(c => c.id === el.dataset.cartaoId);
      if (cartao) openCartaoDetail(cartao, container);
    });
  });

  // Parcelamento click
  container.querySelectorAll('.list-item[data-parc-id]').forEach(el => {
    el.addEventListener('click', () => {
      const parc = parcelamentos.find(p => p.id === el.dataset.parcId);
      if (parc) openParcDetail(parc, container);
    });
  });
}

function renderCartoesTab(cartoes) {
  if (cartoes.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-state__icon">💳</div>
        <div class="empty-state__title">Nenhum cartão</div>
        <div class="empty-state__text">Adicione seus cartões de crédito para acompanhar faturas</div>
      </div>
    `;
  }

  return `
    <div class="cards-scroll">
      ${cartoes.map(cartao => {
        const fatura = Store.getFaturaCartao(cartao.id);
        const percentUso = Math.min((fatura.total / cartao.limite) * 100, 100);
        const disponivel = cartao.limite - fatura.total;

        return `
          <div class="credit-card" style="background: linear-gradient(135deg, ${cartao.cor}, ${cartao.cor}CC)" data-cartao-id="${cartao.id}">
            <div>
              <div class="credit-card__bandeira">${cartao.bandeira}</div>
              <div class="credit-card__nome">${cartao.nome}</div>
            </div>
            <div>
              <div class="progress-bar" style="margin-bottom:10px">
                <div class="progress-bar__fill" style="width:${percentUso}%;background:rgba(255,255,255,0.6)"></div>
              </div>
              <div class="credit-card__info">
                <div>
                  <div class="credit-card__label">Fatura atual</div>
                  <div class="credit-card__valor">${formatCurrency(fatura.total)}</div>
                </div>
                <div style="text-align:right">
                  <div class="credit-card__label">Disponível</div>
                  <div class="credit-card__valor">${formatCurrency(Math.max(disponivel, 0))}</div>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Detalhes do uso dos cartões -->
    <div class="section mt-24">
      <h3 class="section-title mb-12">Resumo das Faturas</h3>
      <div class="list-card">
        ${cartoes.map(cartao => {
          const fatura = Store.getFaturaCartao(cartao.id);
          const percentUso = Math.round((fatura.total / cartao.limite) * 100);
          return `
            <div class="list-item">
              <div class="list-item__icon" style="background:${cartao.cor}20;color:${cartao.cor}">
                💳
              </div>
              <div class="list-item__content">
                <div class="list-item__title">${cartao.nome}</div>
                <div class="list-item__subtitle">Vencimento dia ${cartao.vencimento} · ${percentUso}% usado</div>
              </div>
              <div class="list-item__right">
                <div class="list-item__valor">${formatCurrency(fatura.total)}</div>
                <div class="list-item__detail">de ${formatCurrency(cartao.limite)}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderParcelamentosTab(parcelamentos) {
  if (parcelamentos.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-state__icon">📋</div>
        <div class="empty-state__title">Nenhum parcelamento</div>
        <div class="empty-state__text">Adicione compras parceladas para acompanhar os pagamentos</div>
      </div>
    `;
  }

  const totalMensal = parcelamentos.filter(p => p.parcelaAtual <= p.parcelas).reduce((sum, p) => sum + p.valorParcela, 0);

  return `
    <div class="card mb-16">
      <div class="saldo-destaque">
        <div class="saldo-destaque__label">Total mensal em parcelas</div>
        <div class="saldo-destaque__valor negativo">${formatCurrency(totalMensal)}</div>
      </div>
    </div>

    <div class="list-card">
      ${parcelamentos.map(p => {
        const cartao = Store.state.cartoes.find(c => c.id === p.cartaoId);
        const progresso = Math.round((p.parcelaAtual / p.parcelas) * 100);
        return `
          <div class="list-item" data-parc-id="${p.id}">
            <div class="list-item__icon" style="background:var(--warning-bg)">🛒</div>
            <div class="list-item__content">
              <div class="list-item__title">${p.descricao}</div>
              <div class="list-item__subtitle">${p.parcelaAtual}/${p.parcelas} parcelas · ${cartao ? cartao.nome : 'Sem cartão'}</div>
              <div class="progress-bar mt-8" style="height:4px">
                <div class="progress-bar__fill" style="width:${progresso}%;background:var(--warning)"></div>
              </div>
            </div>
            <div class="list-item__right">
              <div class="list-item__valor">${formatCurrency(p.valorParcela)}</div>
              <div class="list-item__detail">/mês</div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function updateFAB(activeTab) {
  const fab = document.getElementById('fab-add-cartao');
  if (fab) {
    fab.onclick = () => {
      if (activeTab === 'cartoes') openFormCartao();
      else openFormParcelamento();
    };
  }
}

function openCartaoDetail(cartao, pageContainer) {
  const fatura = Store.getFaturaCartao(cartao.id);

  openModal(cartao.nome, `
    <div class="flex flex-col gap-16">
      <div class="credit-card" style="background:linear-gradient(135deg,${cartao.cor},${cartao.cor}CC)">
        <div>
          <div class="credit-card__bandeira">${cartao.bandeira}</div>
          <div class="credit-card__nome">${cartao.nome}</div>
        </div>
        <div class="credit-card__info">
          <div>
            <div class="credit-card__label">Limite</div>
            <div class="credit-card__valor">${formatCurrency(cartao.limite)}</div>
          </div>
          <div style="text-align:right">
            <div class="credit-card__label">Vencimento</div>
            <div class="credit-card__valor">Dia ${cartao.vencimento}</div>
          </div>
        </div>
      </div>

      <h4>Composição da fatura</h4>
      <div class="list-card">
        <div class="list-item">
          <div class="list-item__content"><div class="list-item__title">Compras</div></div>
          <div class="list-item__valor">${formatCurrency(fatura.transacoes)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__content"><div class="list-item__title">Parcelas</div></div>
          <div class="list-item__valor">${formatCurrency(fatura.parcelas)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__content"><div class="list-item__title">Assinaturas</div></div>
          <div class="list-item__valor">${formatCurrency(fatura.assinaturas)}</div>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-danger btn-full" id="btn-del-cartao">Excluir cartão</button>
        <button class="btn btn-secondary btn-full" id="btn-close-cartao">Fechar</button>
      </div>
    </div>
  `);

  document.getElementById('btn-del-cartao')?.addEventListener('click', async () => {
    await Store.removeCartao(cartao.id);
    closeModal();
    showToast('Cartão excluído', 'success');
    renderCartoes(pageContainer);
  });
  document.getElementById('btn-close-cartao')?.addEventListener('click', closeModal);
}

function openParcDetail(parc, pageContainer) {
  const cartao = Store.state.cartoes.find(c => c.id === parc.cartaoId);
  const restante = (parc.parcelas - parc.parcelaAtual + 1) * parc.valorParcela;

  openModal(parc.descricao, `
    <div class="flex flex-col gap-16">
      <div class="resumo-grid">
        <div class="resumo-item">
          <span class="resumo-item__label">Valor Total</span>
          <span class="resumo-item__valor neutro">${formatCurrency(parc.valorTotal)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Parcela</span>
          <span class="resumo-item__valor neutro">${formatCurrency(parc.valorParcela)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Progresso</span>
          <span class="resumo-item__valor neutro">${parc.parcelaAtual}/${parc.parcelas}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Falta pagar</span>
          <span class="resumo-item__valor negativo">${formatCurrency(restante)}</span>
        </div>
      </div>
      ${cartao ? `<div class="text-sm text-secondary">Cartão: ${cartao.nome}</div>` : ''}
      <div class="modal-actions">
        <button class="btn btn-danger btn-full" id="btn-del-parc">Excluir</button>
        <button class="btn btn-secondary btn-full" id="btn-close-parc">Fechar</button>
      </div>
    </div>
  `);

  document.getElementById('btn-del-parc')?.addEventListener('click', async () => {
    await Store.removeParcelamento(parc.id);
    closeModal();
    showToast('Parcelamento excluído', 'success');
    renderCartoes(pageContainer);
  });
  document.getElementById('btn-close-parc')?.addEventListener('click', closeModal);
}

function openFormCartao() {
  openModal('Novo Cartão', `
    <form id="form-cartao">
      ${InputField({ label: 'Nome do cartão', name: 'nome', placeholder: 'Ex: Nubank Platinum', required: true })}
      ${SelectField({ label: 'Bandeira', name: 'bandeira', options: [
        { value: 'Visa', text: 'Visa' },
        { value: 'Mastercard', text: 'Mastercard' },
        { value: 'Elo', text: 'Elo' },
        { value: 'Amex', text: 'American Express' },
        { value: 'Hipercard', text: 'Hipercard' }
      ]})}
      ${InputField({ label: 'Limite (R$)', name: 'limite', type: 'number', placeholder: '5000', step: '100', min: '0', required: true })}
      ${InputField({ label: 'Dia do vencimento', name: 'vencimento', type: 'number', placeholder: '15', min: '1', max: '31', required: true })}
      
      <div class="input-group">
        <label>Cor do cartão</label>
        <input type="color" class="input-field" name="cor" value="#007AFF" style="height:48px;cursor:pointer">
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-full" id="btn-cancel-cartao">Cancelar</button>
        <button type="submit" class="btn btn-primary btn-full">Salvar</button>
      </div>
    </form>
  `);

  document.getElementById('btn-cancel-cartao')?.addEventListener('click', closeModal);
  document.getElementById('form-cartao')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    await Store.addCartao({
      nome: form.get('nome'),
      bandeira: form.get('bandeira'),
      limite: parseFloat(form.get('limite')),
      vencimento: parseInt(form.get('vencimento')),
      cor: form.get('cor')
    });
    closeModal();
    showToast('Cartão adicionado!', 'success');
    const pageContent = document.getElementById('page-content');
    if (pageContent) renderCartoes(pageContent);
  });
}

function openFormParcelamento() {
  const cartoes = Store.state.cartoes;

  openModal('Novo Parcelamento', `
    <form id="form-parc">
      ${InputField({ label: 'Descrição', name: 'descricao', placeholder: 'Ex: iPhone 15 Pro', required: true })}
      ${InputField({ label: 'Valor Total (R$)', name: 'valorTotal', type: 'number', placeholder: '0,00', step: '0.01', min: '0', required: true })}
      <div class="input-row">
        ${InputField({ label: 'Nº de Parcelas', name: 'parcelas', type: 'number', placeholder: '12', min: '1', required: true })}
        ${InputField({ label: 'Parcela Atual', name: 'parcelaAtual', type: 'number', placeholder: '1', min: '1', value: '1', required: true })}
      </div>
      ${SelectField({ label: 'Cartão', name: 'cartaoId', options: cartoes.map(c => ({ value: c.id, text: c.nome })) })}
      ${InputField({ label: 'Data de início', name: 'dataInicio', type: 'date', value: new Date().toISOString().split('T')[0] })}

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-full" id="btn-cancel-parc">Cancelar</button>
        <button type="submit" class="btn btn-primary btn-full">Salvar</button>
      </div>
    </form>
  `);

  document.getElementById('btn-cancel-parc')?.addEventListener('click', closeModal);
  document.getElementById('form-parc')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const valorTotal = parseFloat(form.get('valorTotal'));
    const parcelas = parseInt(form.get('parcelas'));

    await Store.addParcelamento({
      descricao: form.get('descricao'),
      valorTotal,
      parcelas,
      parcelaAtual: parseInt(form.get('parcelaAtual')),
      valorParcela: Math.round((valorTotal / parcelas) * 100) / 100,
      cartaoId: form.get('cartaoId') || null,
      dataInicio: form.get('dataInicio'),
      categoria: 'cat-compras'
    });

    closeModal();
    showToast('Parcelamento adicionado!', 'success');
    const pageContent = document.getElementById('page-content');
    if (pageContent) renderCartoes(pageContent);
  });
}
