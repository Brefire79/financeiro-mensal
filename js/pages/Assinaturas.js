/* ========================================
   Assinaturas Page
   ======================================== */

import { Store } from '../store.js';
import { formatCurrency, formatDate } from '../utils.js';
import { FAB } from '../components/ButtonRounded.js';
import { InputField, SelectField } from '../components/InputField.js';
import { openModal, closeModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function renderAssinaturas(container) {
  const { assinaturas } = Store.state;
  const ativas = assinaturas.filter(a => a.ativa);
  const inativas = assinaturas.filter(a => !a.ativa);
  const totalMensal = ativas.filter(a => a.frequencia === 'mensal').reduce((sum, a) => sum + a.valor, 0);
  const totalAnual = ativas.filter(a => a.frequencia === 'anual').reduce((sum, a) => sum + a.valor, 0);

  container.innerHTML = `
    <div class="page-title">Assinaturas</div>
    <div class="page-subtitle">Serviços recorrentes</div>

    <div class="card mb-24">
      <div class="resumo-grid">
        <div class="resumo-item">
          <span class="resumo-item__label">Mensal</span>
          <span class="resumo-item__valor negativo">${formatCurrency(totalMensal)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Anual</span>
          <span class="resumo-item__valor negativo">${formatCurrency(totalAnual)}</span>
        </div>
      </div>
    </div>

    ${ativas.length > 0 ? `
      <div class="section">
        <div class="section-header">
          <h3 class="section-title">Ativas (${ativas.length})</h3>
        </div>
        ${ativas.map(renderAssinaturaCard).join('')}
      </div>
    ` : `
      <div class="empty-state">
        <div class="empty-state__icon">📱</div>
        <div class="empty-state__title">Nenhuma assinatura</div>
        <div class="empty-state__text">Cadastre seus serviços recorrentes como Netflix, Spotify, etc.</div>
      </div>
    `}

    ${inativas.length > 0 ? `
      <div class="section">
        <div class="section-header">
          <h3 class="section-title text-secondary">Canceladas</h3>
        </div>
        ${inativas.map(renderAssinaturaCard).join('')}
      </div>
    ` : ''}

    ${FAB({ id: 'fab-add-assinatura' })}
  `;

  // FAB
  document.getElementById('fab-add-assinatura')?.addEventListener('click', () => openFormAssinatura(container));

  // Click on card
  container.querySelectorAll('.sub-card[data-ass-id]').forEach(el => {
    el.addEventListener('click', () => {
      const ass = assinaturas.find(a => a.id === el.dataset.assId);
      if (ass) openAssinaturaDetail(ass, container);
    });
  });
}

function renderAssinaturaCard(ass) {
  const hoje = new Date();
  const proxCobranca = new Date(ass.proximaCobranca + 'T00:00:00');
  const diasAte = Math.ceil((proxCobranca - hoje) / (1000 * 60 * 60 * 24));
  const proximo = diasAte >= 0 && diasAte <= 3;

  const freqLabel = { mensal: '/mês', anual: '/ano', semanal: '/sem' };
  const cartao = Store.state.cartoes.find(c => c.id === ass.cartaoId);

  return `
    <div class="sub-card ${!ass.ativa ? 'opacity-50' : ''}" data-ass-id="${ass.id}" style="${!ass.ativa ? 'opacity:0.5' : ''}">
      <div class="sub-card__logo" style="background:${ass.cor || '#8E8E93'}">
        ${ass.nome.charAt(0).toUpperCase()}
      </div>
      <div class="sub-card__info">
        <div class="sub-card__nome">${ass.nome}</div>
        <div class="sub-card__detalhe">
          ${cartao ? cartao.nome : ass.meioPagamento}
          ${proximo && ass.ativa ? ' · <span style="color:var(--warning)">⚡ Em breve</span>' : ''}
          ${!ass.ativa ? ' · Cancelada' : ''}
        </div>
      </div>
      <div class="sub-card__valor">
        <div class="sub-card__preco">${formatCurrency(ass.valor)}</div>
        <div class="sub-card__freq">${freqLabel[ass.frequencia] || ''}</div>
      </div>
    </div>
  `;
}

function openAssinaturaDetail(ass, pageContainer) {
  const cartao = Store.state.cartoes.find(c => c.id === ass.cartaoId);
  const freqLabel = { mensal: 'Mensal', anual: 'Anual', semanal: 'Semanal' };

  openModal(ass.nome, `
    <div class="flex flex-col gap-16">
      <div class="flex items-center gap-16">
        <div class="sub-card__logo" style="background:${ass.cor || '#8E8E93'};width:56px;height:56px;font-size:1.5rem;border-radius:16px">
          ${ass.nome.charAt(0).toUpperCase()}
        </div>
        <div>
          <div class="text-lg font-semibold">${formatCurrency(ass.valor)}</div>
          <div class="text-sm text-secondary">${freqLabel[ass.frequencia]}</div>
        </div>
      </div>

      <div class="list-card">
        <div class="list-item">
          <div class="list-item__content"><div class="list-item__title">Meio de pagamento</div></div>
          <div class="list-item__detail">${cartao ? cartao.nome : ass.meioPagamento}</div>
        </div>
        <div class="list-item">
          <div class="list-item__content"><div class="list-item__title">Próxima cobrança</div></div>
          <div class="list-item__detail">${formatDate(ass.proximaCobranca)}</div>
        </div>
        <div class="list-item">
          <div class="list-item__content"><div class="list-item__title">Status</div></div>
          <div>
            <span class="chip ${ass.ativa ? 'chip-success' : 'chip-danger'}">${ass.ativa ? 'Ativa' : 'Cancelada'}</span>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn ${ass.ativa ? 'btn-secondary' : 'btn-primary'} btn-full" id="btn-toggle-ass">
          ${ass.ativa ? 'Cancelar assinatura' : 'Reativar'}
        </button>
        <button class="btn btn-danger btn-full" id="btn-del-ass">Excluir</button>
      </div>
      <button class="btn btn-secondary btn-full mt-8" id="btn-close-ass">Fechar</button>
    </div>
  `);

  document.getElementById('btn-toggle-ass')?.addEventListener('click', async () => {
    await Store.updateAssinatura({ ...ass, ativa: !ass.ativa });
    closeModal();
    showToast(ass.ativa ? 'Assinatura cancelada' : 'Assinatura reativada', 'success');
    renderAssinaturas(pageContainer);
  });

  document.getElementById('btn-del-ass')?.addEventListener('click', async () => {
    await Store.removeAssinatura(ass.id);
    closeModal();
    showToast('Assinatura excluída', 'success');
    renderAssinaturas(pageContainer);
  });

  document.getElementById('btn-close-ass')?.addEventListener('click', closeModal);
}

function openFormAssinatura(pageContainer) {
  const cartoes = Store.state.cartoes;

  openModal('Nova Assinatura', `
    <form id="form-assinatura">
      ${InputField({ label: 'Nome do serviço', name: 'nome', placeholder: 'Ex: Netflix', required: true })}
      ${InputField({ label: 'Valor (R$)', name: 'valor', type: 'number', placeholder: '29.90', step: '0.01', min: '0', required: true })}
      ${SelectField({ label: 'Frequência', name: 'frequencia', options: [
        { value: 'mensal', text: 'Mensal' },
        { value: 'anual', text: 'Anual' },
        { value: 'semanal', text: 'Semanal' }
      ], selected: 'mensal' })}
      ${SelectField({ label: 'Meio de pagamento', name: 'meioPagamento', options: [
        { value: 'Cartão de Crédito', text: 'Cartão de Crédito' },
        { value: 'PIX', text: 'PIX' },
        { value: 'Boleto', text: 'Boleto' },
        { value: 'Débito automático', text: 'Débito automático' }
      ]})}
      ${cartoes.length > 0 ? SelectField({ label: 'Cartão vinculado (opcional)', name: 'cartaoId', options: [{ value: '', text: 'Nenhum' }, ...cartoes.map(c => ({ value: c.id, text: c.nome }))] }) : ''}
      ${InputField({ label: 'Próxima cobrança', name: 'proximaCobranca', type: 'date', value: new Date().toISOString().split('T')[0] })}
      
      <div class="input-group">
        <label>Cor</label>
        <input type="color" class="input-field" name="cor" value="#007AFF" style="height:48px;cursor:pointer">
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-full" id="btn-cancel-ass">Cancelar</button>
        <button type="submit" class="btn btn-primary btn-full">Salvar</button>
      </div>
    </form>
  `);

  document.getElementById('btn-cancel-ass')?.addEventListener('click', closeModal);
  document.getElementById('form-assinatura')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);

    await Store.addAssinatura({
      nome: form.get('nome'),
      valor: parseFloat(form.get('valor')),
      frequencia: form.get('frequencia'),
      meioPagamento: form.get('meioPagamento'),
      cartaoId: form.get('cartaoId') || null,
      proximaCobranca: form.get('proximaCobranca'),
      categoria: 'cat-assinatura',
      ativa: true,
      cor: form.get('cor')
    });

    closeModal();
    showToast('Assinatura adicionada!', 'success');
    renderAssinaturas(pageContainer);
  });
}
