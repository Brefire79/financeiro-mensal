/* ========================================
   Metas Page
   ======================================== */

import { Store } from '../store.js';
import { formatCurrency } from '../utils.js';
import { renderMetaCard } from '../components/MetaFinanceira.js';
import { FAB } from '../components/ButtonRounded.js';
import { InputField, SelectField } from '../components/InputField.js';
import { openModal, closeModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function renderMetas(container) {
  const { metas } = Store.state;

  const totalAlvo = metas.reduce((sum, m) => sum + m.valorAlvo, 0);
  const totalAtual = metas.reduce((sum, m) => sum + m.valorAtual, 0);
  const progressoGeral = totalAlvo > 0 ? (totalAtual / totalAlvo) * 100 : 0;

  container.innerHTML = `
    <div class="page-title">Metas</div>
    <div class="page-subtitle">Acompanhe seus objetivos financeiros</div>

    <div class="card mb-24">
      <div class="card-header">
        <span class="card-title">Progresso Geral</span>
        <span class="chip chip-primary">${progressoGeral.toFixed(0)}%</span>
      </div>
      <div class="progress-bar" style="height:10px">
        <div class="progress-bar__fill" style="width:${progressoGeral}%;background:var(--primary)"></div>
      </div>
      <div class="progress-info">
        <span>${formatCurrency(totalAtual)} alcançado</span>
        <span>${formatCurrency(totalAlvo)} total</span>
      </div>
    </div>

    ${metas.length > 0 ? `
      <div class="section">
        ${metas.map(meta => renderMetaCard(meta)).join('')}
      </div>
    ` : `
      <div class="empty-state">
        <div class="empty-state__icon">🎯</div>
        <div class="empty-state__title">Nenhuma meta</div>
        <div class="empty-state__text">Crie metas para economizar, quitar dívidas ou investir</div>
      </div>
    `}

    ${FAB({ id: 'fab-add-meta' })}
  `;

  // FAB
  document.getElementById('fab-add-meta')?.addEventListener('click', () => openFormMeta(container));

  // Meta click → detail
  container.querySelectorAll('.meta-card[data-meta-id]').forEach(el => {
    el.addEventListener('click', () => {
      const meta = metas.find(m => m.id === el.dataset.metaId);
      if (meta) openMetaDetail(meta, container);
    });
  });
}

function openMetaDetail(meta, pageContainer) {
  const progresso = Math.min((meta.valorAtual / meta.valorAlvo) * 100, 100);
  const restante = Math.max(meta.valorAlvo - meta.valorAtual, 0);
  const dataLimite = new Date(meta.dataLimite + 'T00:00:00');
  const hoje = new Date();
  const mesesRestantes = Math.max(0, (dataLimite.getFullYear() - hoje.getFullYear()) * 12 + (dataLimite.getMonth() - hoje.getMonth()));
  const mensalNecessario = mesesRestantes > 0 ? restante / mesesRestantes : restante;

  const tipoLabels = { economizar: '💰 Economizar', quitar: '🎯 Quitar dívida', investir: '📈 Investir' };

  openModal(meta.titulo, `
    <div class="flex flex-col gap-16">
      <div class="text-center">
        <div style="font-size:3rem">${meta.icone || '🎯'}</div>
        <div class="chip ${progresso >= 100 ? 'chip-success' : 'chip-primary'} mt-8">${tipoLabels[meta.tipo] || meta.tipo}</div>
      </div>

      <div class="progress-bar" style="height:10px">
        <div class="progress-bar__fill" style="width:${progresso}%;background:${meta.cor}"></div>
      </div>
      <div class="progress-info">
        <span>${formatCurrency(meta.valorAtual)}</span>
        <span>${formatCurrency(meta.valorAlvo)}</span>
      </div>

      <div class="resumo-grid">
        <div class="resumo-item">
          <span class="resumo-item__label">Falta</span>
          <span class="resumo-item__valor negativo">${formatCurrency(restante)}</span>
        </div>
        <div class="resumo-item">
          <span class="resumo-item__label">Mensal necessário</span>
          <span class="resumo-item__valor neutro">${formatCurrency(mensalNecessario)}</span>
        </div>
      </div>

      <div class="text-sm text-secondary text-center">
        ${mesesRestantes > 0 ? `${mesesRestantes} meses até o prazo` : 'Prazo atingido'}
      </div>

      <!-- Atualizar valor -->
      <div class="input-group">
        <label for="field-atualizar-meta">Atualizar valor atual (R$)</label>
        <div style="display:flex;gap:8px">
          <input class="input-field" type="number" id="field-atualizar-meta" step="0.01" min="0" value="${meta.valorAtual}" style="flex:1">
          <button class="btn btn-primary btn-sm" id="btn-update-meta">Salvar</button>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-danger btn-full" id="btn-del-meta">Excluir meta</button>
        <button class="btn btn-secondary btn-full" id="btn-close-meta">Fechar</button>
      </div>
    </div>
  `);

  document.getElementById('btn-update-meta')?.addEventListener('click', async () => {
    const newValor = parseFloat(document.getElementById('field-atualizar-meta').value);
    if (!isNaN(newValor) && newValor >= 0) {
      await Store.updateMeta({ ...meta, valorAtual: newValor });
      closeModal();
      showToast('Meta atualizada!', 'success');
      renderMetas(pageContainer);
    }
  });

  document.getElementById('btn-del-meta')?.addEventListener('click', async () => {
    await Store.removeMeta(meta.id);
    closeModal();
    showToast('Meta excluída', 'success');
    renderMetas(pageContainer);
  });

  document.getElementById('btn-close-meta')?.addEventListener('click', closeModal);
}

function openFormMeta(pageContainer) {
  openModal('Nova Meta', `
    <form id="form-meta">
      ${InputField({ label: 'Título da meta', name: 'titulo', placeholder: 'Ex: Reserva de emergência', required: true })}
      ${SelectField({ label: 'Tipo', name: 'tipo', options: [
        { value: 'economizar', text: '💰 Economizar' },
        { value: 'quitar', text: '🎯 Quitar dívida' },
        { value: 'investir', text: '📈 Investir' }
      ]})}
      ${InputField({ label: 'Valor alvo (R$)', name: 'valorAlvo', type: 'number', placeholder: '10000', step: '0.01', min: '0', required: true })}
      ${InputField({ label: 'Valor atual (R$)', name: 'valorAtual', type: 'number', placeholder: '0', step: '0.01', min: '0', value: '0' })}
      ${InputField({ label: 'Data limite', name: 'dataLimite', type: 'date', required: true })}
      
      ${SelectField({ label: 'Ícone', name: 'icone', options: [
        { value: '🎯', text: '🎯 Alvo' },
        { value: '🛡️', text: '🛡️ Proteção' },
        { value: '✈️', text: '✈️ Viagem' },
        { value: '🏠', text: '🏠 Casa' },
        { value: '🚗', text: '🚗 Carro' },
        { value: '📚', text: '📚 Educação' },
        { value: '💰', text: '💰 Dinheiro' },
        { value: '📈', text: '📈 Investimento' },
        { value: '💎', text: '💎 Especial' }
      ], selected: '🎯' })}

      <div class="input-group">
        <label>Cor</label>
        <input type="color" class="input-field" name="cor" value="#34C759" style="height:48px;cursor:pointer">
      </div>

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary btn-full" id="btn-cancel-meta">Cancelar</button>
        <button type="submit" class="btn btn-primary btn-full">Criar Meta</button>
      </div>
    </form>
  `);

  document.getElementById('btn-cancel-meta')?.addEventListener('click', closeModal);
  document.getElementById('form-meta')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);

    await Store.addMeta({
      titulo: form.get('titulo'),
      tipo: form.get('tipo'),
      valorAlvo: parseFloat(form.get('valorAlvo')),
      valorAtual: parseFloat(form.get('valorAtual')) || 0,
      dataLimite: form.get('dataLimite'),
      icone: form.get('icone'),
      cor: form.get('cor')
    });

    closeModal();
    showToast('Meta criada! 🎯', 'success');
    renderMetas(pageContainer);
  });
}
