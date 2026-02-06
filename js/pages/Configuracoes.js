/* ========================================
   Configurações Page
   ======================================== */

import { Store } from '../store.js';
import { Storage } from '../storage.js';
import { showToast } from '../components/Toast.js';
import { openModal, closeModal } from '../components/Modal.js';

export function renderConfiguracoes(container) {
  const resumo = Store.getResumoMensal();
  const totalTransacoes = Store.state.transacoes.length;
  const totalCartoes = Store.state.cartoes.length;
  const totalAssinaturas = Store.state.assinaturas.length;
  const totalMetas = Store.state.metas.length;

  container.innerHTML = `
    <div class="page-title">Ajustes</div>
    <div class="page-subtitle">Preferências e informações</div>

    <!-- Estatísticas -->
    <div class="config-section">
      <div class="config-section__title">Dados do app</div>
      <div class="list-card">
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--primary-bg)">📊</div>
          <div class="list-item__content">
            <div class="list-item__title">Transações registradas</div>
          </div>
          <div class="list-item__detail">${totalTransacoes}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--success-bg)">💳</div>
          <div class="list-item__content">
            <div class="list-item__title">Cartões cadastrados</div>
          </div>
          <div class="list-item__detail">${totalCartoes}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--warning-bg)">📱</div>
          <div class="list-item__content">
            <div class="list-item__title">Assinaturas ativas</div>
          </div>
          <div class="list-item__detail">${totalAssinaturas}</div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--danger-bg)">🎯</div>
          <div class="list-item__content">
            <div class="list-item__title">Metas ativas</div>
          </div>
          <div class="list-item__detail">${totalMetas}</div>
        </div>
      </div>
    </div>

    <!-- Ações -->
    <div class="config-section">
      <div class="config-section__title">Gerenciamento</div>
      <div class="list-card">
        <div class="list-item" id="btn-export">
          <div class="list-item__icon" style="background:var(--primary-bg)">📤</div>
          <div class="list-item__content">
            <div class="list-item__title">Exportar dados</div>
            <div class="list-item__subtitle">Salvar backup em JSON</div>
          </div>
          <div class="list-item__right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div class="list-item" id="btn-import">
          <div class="list-item__icon" style="background:var(--success-bg)">📥</div>
          <div class="list-item__content">
            <div class="list-item__title">Importar dados</div>
            <div class="list-item__subtitle">Restaurar backup JSON</div>
          </div>
          <div class="list-item__right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div class="list-item" id="btn-clear-data">
          <div class="list-item__icon" style="background:var(--danger-bg)">🗑️</div>
          <div class="list-item__content">
            <div class="list-item__title" style="color:var(--danger)">Limpar todos os dados</div>
            <div class="list-item__subtitle">Esta ação é irreversível</div>
          </div>
          <div class="list-item__right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Sobre -->
    <div class="config-section">
      <div class="config-section__title">Sobre</div>
      <div class="list-card">
        <div class="list-item">
          <div class="list-item__icon" style="background:linear-gradient(135deg,#007AFF,#5856D6);color:white;font-size:1.25rem">💰</div>
          <div class="list-item__content">
            <div class="list-item__title">Orçamento Inteligente</div>
            <div class="list-item__subtitle">Controle financeiro pessoal</div>
          </div>
          <div class="list-item__right">
            <span class="chip chip-primary">v${Store.APP_VERSION}</span>
          </div>
        </div>
        <div class="list-item">
          <div class="list-item__icon" style="background:var(--bg)">⚙️</div>
          <div class="list-item__content">
            <div class="list-item__title">PWA Offline-First</div>
            <div class="list-item__subtitle">Funciona sem internet</div>
          </div>
        </div>
        <div class="list-item" id="btn-check-update">
          <div class="list-item__icon" style="background:var(--success-bg)">🔄</div>
          <div class="list-item__content">
            <div class="list-item__title">Verificar atualização</div>
            <div class="list-item__subtitle">Buscar nova versão</div>
          </div>
          <div class="list-item__right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      </div>
    </div>

    <div class="version-tag">
      Orçamento Inteligente v${Store.APP_VERSION}<br>
      Feito com ❤️ para suas finanças
    </div>

    <!-- Hidden file input for import -->
    <input type="file" id="import-file-input" accept=".json" style="display:none">
  `;

  // Export
  document.getElementById('btn-export')?.addEventListener('click', exportData);

  // Import
  document.getElementById('btn-import')?.addEventListener('click', () => {
    document.getElementById('import-file-input')?.click();
  });
  document.getElementById('import-file-input')?.addEventListener('change', (e) => importData(e, container));

  // Clear data
  document.getElementById('btn-clear-data')?.addEventListener('click', () => confirmClearData(container));

  // Check update
  document.getElementById('btn-check-update')?.addEventListener('click', checkForUpdate);
}

function exportData() {
  const data = {
    versao: Store.APP_VERSION,
    exportadoEm: new Date().toISOString(),
    transacoes: Store.state.transacoes,
    cartoes: Store.state.cartoes,
    parcelamentos: Store.state.parcelamentos,
    assinaturas: Store.state.assinaturas,
    metas: Store.state.metas,
    categorias: Store.state.categorias
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `orcamento-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('Dados exportados com sucesso!', 'success');
}

async function importData(e, pageContainer) {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    // Validate structure
    if (!data.transacoes || !data.categorias) {
      showToast('Arquivo inválido', 'danger');
      return;
    }

    // Clear existing data
    const stores = ['transacoes', 'cartoes', 'parcelamentos', 'assinaturas', 'metas', 'categorias'];
    for (const storeName of stores) {
      await Storage.clear(storeName);
    }

    // Import each store
    for (const t of (data.transacoes || [])) await Storage.add('transacoes', t);
    for (const c of (data.cartoes || [])) await Storage.add('cartoes', c);
    for (const p of (data.parcelamentos || [])) await Storage.add('parcelamentos', p);
    for (const a of (data.assinaturas || [])) await Storage.add('assinaturas', a);
    for (const m of (data.metas || [])) await Storage.add('metas', m);
    for (const cat of (data.categorias || [])) await Storage.add('categorias', cat);

    // Reload state
    await Store.loadAll();

    showToast('Dados importados com sucesso!', 'success');
    renderConfiguracoes(pageContainer);
  } catch (err) {
    console.error('Import error:', err);
    showToast('Erro ao importar dados', 'danger');
  }
}

function confirmClearData(pageContainer) {
  openModal('Limpar dados', `
    <div class="flex flex-col gap-16 text-center">
      <div style="font-size:3rem">⚠️</div>
      <p>Tem certeza que deseja excluir <strong>todos os dados</strong>? Esta ação é irreversível.</p>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-full" id="btn-cancel-clear">Cancelar</button>
        <button class="btn btn-danger btn-full" id="btn-confirm-clear">Excluir tudo</button>
      </div>
    </div>
  `);

  document.getElementById('btn-cancel-clear')?.addEventListener('click', closeModal);
  document.getElementById('btn-confirm-clear')?.addEventListener('click', async () => {
    const stores = ['transacoes', 'cartoes', 'parcelamentos', 'assinaturas', 'metas', 'categorias'];
    for (const storeName of stores) {
      await Storage.clear(storeName);
    }
    await Store.loadAll();
    closeModal();
    showToast('Todos os dados foram excluídos', 'success');
    renderConfiguracoes(pageContainer);
  });
}

function checkForUpdate() {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.getRegistration().then(reg => {
      if (reg) {
        reg.update();
        showToast('Verificando atualizações...', '');
      }
    });
  } else {
    showToast('Nenhuma atualização disponível', '');
  }
}
