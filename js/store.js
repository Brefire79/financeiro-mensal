/* ========================================
   Store — Global Reactive State
   ======================================== */

import { Storage } from './storage.js';
import { formatCurrency, getMesAnoAtual } from './utils.js';

const APP_VERSION = '1.0.0';

const state = {
  mesAtual: getMesAnoAtual(),
  transacoes: [],
  cartoes: [],
  parcelamentos: [],
  assinaturas: [],
  metas: [],
  categorias: [],
  fechamentos: [],
  versao: APP_VERSION
};

const listeners = new Map();

function on(event, callback) {
  if (!listeners.has(event)) listeners.set(event, []);
  listeners.get(event).push(callback);
}

function off(event, callback) {
  if (!listeners.has(event)) return;
  const cbs = listeners.get(event);
  const idx = cbs.indexOf(callback);
  if (idx > -1) cbs.splice(idx, 1);
}

function emit(event, data) {
  if (!listeners.has(event)) return;
  listeners.get(event).forEach((cb) => cb(data));
}

// Load all data from IndexedDB
async function loadAll() {
  try {
    const [transacoes, cartoes, parcelamentos, assinaturas, metas, categorias, fechamentos] = await Promise.all([
      Storage.getAll('transacoes'),
      Storage.getAll('cartoes'),
      Storage.getAll('parcelamentos'),
      Storage.getAll('assinaturas'),
      Storage.getAll('metas'),
      Storage.getAll('categorias'),
      Storage.getAll('fechamentos')
    ]);

    state.transacoes = transacoes;
    state.cartoes = cartoes;
    state.parcelamentos = parcelamentos;
    state.assinaturas = assinaturas;
    state.metas = metas;
    state.categorias = categorias;
    state.fechamentos = fechamentos;

    // Seed default categories if empty
    if (state.categorias.length === 0) {
      await seedCategorias();
    }

    // Seed sample data if completely empty
    if (state.transacoes.length === 0 && state.cartoes.length === 0) {
      await seedDemoData();
    }

    emit('dataLoaded', state);
  } catch (err) {
    console.error('Erro ao carregar dados:', err);
  }
}

async function seedCategorias() {
  const cats = [
    { id: 'cat-moradia', nome: 'Moradia', icone: '🏠', cor: '#007AFF' },
    { id: 'cat-alimentacao', nome: 'Alimentação', icone: '🍽️', cor: '#FF9500' },
    { id: 'cat-transporte', nome: 'Transporte', icone: '🚗', cor: '#5856D6' },
    { id: 'cat-saude', nome: 'Saúde', icone: '💊', cor: '#FF2D55' },
    { id: 'cat-educacao', nome: 'Educação', icone: '📚', cor: '#5AC8FA' },
    { id: 'cat-lazer', nome: 'Lazer', icone: '🎬', cor: '#AF52DE' },
    { id: 'cat-salario', nome: 'Salário', icone: '💰', cor: '#34C759' },
    { id: 'cat-freelance', nome: 'Freelance', icone: '💻', cor: '#30D158' },
    { id: 'cat-investimento', nome: 'Investimentos', icone: '📈', cor: '#007AFF' },
    { id: 'cat-compras', nome: 'Compras', icone: '🛒', cor: '#FF3B30' },
    { id: 'cat-assinatura', nome: 'Assinaturas', icone: '📱', cor: '#FF9500' },
    { id: 'cat-outros', nome: 'Outros', icone: '📌', cor: '#8E8E93' }
  ];
  for (const cat of cats) {
    await Storage.add('categorias', cat);
  }
  state.categorias = cats;
}

async function seedDemoData() {
  const today = new Date();
  const mes = String(today.getMonth() + 1).padStart(2, '0');
  const ano = today.getFullYear();

  // Transações demo
  const transacoes = [
    { id: 't1', tipo: 'receita', descricao: 'Salário', valor: 5500, categoria: 'cat-salario', data: `${ano}-${mes}-05`, recorrente: true, cartaoId: null },
    { id: 't2', tipo: 'receita', descricao: 'Freelance Design', valor: 1200, categoria: 'cat-freelance', data: `${ano}-${mes}-15`, recorrente: false, cartaoId: null },
    { id: 't3', tipo: 'despesa', descricao: 'Aluguel', valor: 1800, categoria: 'cat-moradia', data: `${ano}-${mes}-10`, recorrente: true, cartaoId: null },
    { id: 't4', tipo: 'despesa', descricao: 'Supermercado', valor: 850, categoria: 'cat-alimentacao', data: `${ano}-${mes}-08`, recorrente: false, cartaoId: 'card-1' },
    { id: 't5', tipo: 'despesa', descricao: 'Gasolina', valor: 320, categoria: 'cat-transporte', data: `${ano}-${mes}-12`, recorrente: false, cartaoId: null },
    { id: 't6', tipo: 'despesa', descricao: 'Academia', valor: 120, categoria: 'cat-saude', data: `${ano}-${mes}-01`, recorrente: true, cartaoId: null },
    { id: 't7', tipo: 'despesa', descricao: 'Curso Online', valor: 89.90, categoria: 'cat-educacao', data: `${ano}-${mes}-03`, recorrente: true, cartaoId: 'card-2' },
    { id: 't8', tipo: 'despesa', descricao: 'Cinema + Jantar', valor: 175, categoria: 'cat-lazer', data: `${ano}-${mes}-18`, recorrente: false, cartaoId: 'card-1' },
    { id: 't9', tipo: 'despesa', descricao: 'Farmácia', valor: 95, categoria: 'cat-saude', data: `${ano}-${mes}-20`, recorrente: false, cartaoId: null },
    { id: 't10', tipo: 'despesa', descricao: 'Roupas', valor: 450, categoria: 'cat-compras', data: `${ano}-${mes}-14`, recorrente: false, cartaoId: 'card-1' }
  ];

  // Cartões demo
  const cartoes = [
    { id: 'card-1', nome: 'Nubank Platinum', bandeira: 'Mastercard', limite: 8000, vencimento: 15, cor: '#8A05BE' },
    { id: 'card-2', nome: 'Inter Gold', bandeira: 'Visa', limite: 5000, vencimento: 22, cor: '#FF7A00' }
  ];

  // Parcelamentos demo
  const parcelamentos = [
    { id: 'p1', descricao: 'iPhone 15 Pro', valorTotal: 7199, parcelas: 12, parcelaAtual: 4, valorParcela: 599.92, cartaoId: 'card-1', dataInicio: `${ano}-01-15`, categoria: 'cat-compras' },
    { id: 'p2', descricao: 'Notebook Dell', valorTotal: 4200, parcelas: 10, parcelaAtual: 6, valorParcela: 420, cartaoId: 'card-2', dataInicio: `${ano}-03-08`, categoria: 'cat-compras' },
    { id: 'p3', descricao: 'Smart TV 55"', valorTotal: 2800, parcelas: 8, parcelaAtual: 2, valorParcela: 350, cartaoId: 'card-1', dataInicio: `${ano}-01-20`, categoria: 'cat-compras' }
  ];

  // Assinaturas demo
  const assinaturas = [
    { id: 'a1', nome: 'Netflix', valor: 55.90, frequencia: 'mensal', cartaoId: 'card-1', meioPagamento: 'Cartão de Crédito', proximaCobranca: `${ano}-${mes}-08`, categoria: 'cat-assinatura', ativa: true, cor: '#E50914' },
    { id: 'a2', nome: 'Spotify', valor: 21.90, frequencia: 'mensal', cartaoId: 'card-1', meioPagamento: 'Cartão de Crédito', proximaCobranca: `${ano}-${mes}-12`, categoria: 'cat-assinatura', ativa: true, cor: '#1DB954' },
    { id: 'a3', nome: 'iCloud 200GB', valor: 14.90, frequencia: 'mensal', cartaoId: 'card-2', meioPagamento: 'Cartão de Crédito', proximaCobranca: `${ano}-${mes}-20`, categoria: 'cat-assinatura', ativa: true, cor: '#007AFF' },
    { id: 'a4', nome: 'ChatGPT Plus', valor: 104, frequencia: 'mensal', cartaoId: 'card-2', meioPagamento: 'Cartão de Crédito', proximaCobranca: `${ano}-${mes}-28`, categoria: 'cat-assinatura', ativa: true, cor: '#10A37F' },
    { id: 'a5', nome: 'Amazon Prime', valor: 19.90, frequencia: 'mensal', cartaoId: null, meioPagamento: 'PIX', proximaCobranca: `${ano}-${mes}-05`, categoria: 'cat-assinatura', ativa: true, cor: '#FF9900' }
  ];

  // Metas demo
  const metas = [
    { id: 'm1', titulo: 'Reserva de Emergência', tipo: 'economizar', valorAlvo: 20000, valorAtual: 8500, dataLimite: `${ano + 1}-06-30`, cor: '#34C759', icone: '🛡️' },
    { id: 'm2', titulo: 'Viagem Europa', tipo: 'economizar', valorAlvo: 15000, valorAtual: 4200, dataLimite: `${ano + 1}-12-15`, cor: '#007AFF', icone: '✈️' },
    { id: 'm3', titulo: 'Quitar Parcelamentos', tipo: 'quitar', valorAlvo: 14199, valorAtual: 5800, dataLimite: `${ano + 1}-03-01`, cor: '#FF9500', icone: '🎯' }
  ];

  // Save all demo data
  for (const t of transacoes) await Storage.add('transacoes', t);
  for (const c of cartoes) await Storage.add('cartoes', c);
  for (const p of parcelamentos) await Storage.add('parcelamentos', p);
  for (const a of assinaturas) await Storage.add('assinaturas', a);
  for (const m of metas) await Storage.add('metas', m);

  state.transacoes = transacoes;
  state.cartoes = cartoes;
  state.parcelamentos = parcelamentos;
  state.assinaturas = assinaturas;
  state.metas = metas;
}

// CRUD helpers that update state + storage + emit events
async function addTransacao(item) {
  const saved = await Storage.add('transacoes', { ...item, id: item.id || crypto.randomUUID() });
  state.transacoes.push(saved);
  emit('transacoesChanged', state.transacoes);
  return saved;
}

async function removeTransacao(id) {
  await Storage.remove('transacoes', id);
  state.transacoes = state.transacoes.filter((t) => t.id !== id);
  emit('transacoesChanged', state.transacoes);
}

async function addCartao(item) {
  const saved = await Storage.add('cartoes', { ...item, id: item.id || crypto.randomUUID() });
  state.cartoes.push(saved);
  emit('cartoesChanged', state.cartoes);
  return saved;
}

async function removeCartao(id) {
  await Storage.remove('cartoes', id);
  state.cartoes = state.cartoes.filter((c) => c.id !== id);
  emit('cartoesChanged', state.cartoes);
}

async function addParcelamento(item) {
  const saved = await Storage.add('parcelamentos', { ...item, id: item.id || crypto.randomUUID() });
  state.parcelamentos.push(saved);
  emit('parcelamentosChanged', state.parcelamentos);
  return saved;
}

async function removeParcelamento(id) {
  await Storage.remove('parcelamentos', id);
  state.parcelamentos = state.parcelamentos.filter((p) => p.id !== id);
  emit('parcelamentosChanged', state.parcelamentos);
}

async function addAssinatura(item) {
  const saved = await Storage.add('assinaturas', { ...item, id: item.id || crypto.randomUUID() });
  state.assinaturas.push(saved);
  emit('assinaturasChanged', state.assinaturas);
  return saved;
}

async function updateAssinatura(item) {
  await Storage.update('assinaturas', item);
  const idx = state.assinaturas.findIndex((a) => a.id === item.id);
  if (idx > -1) state.assinaturas[idx] = item;
  emit('assinaturasChanged', state.assinaturas);
}

async function removeAssinatura(id) {
  await Storage.remove('assinaturas', id);
  state.assinaturas = state.assinaturas.filter((a) => a.id !== id);
  emit('assinaturasChanged', state.assinaturas);
}

async function addMeta(item) {
  const saved = await Storage.add('metas', { ...item, id: item.id || crypto.randomUUID() });
  state.metas.push(saved);
  emit('metasChanged', state.metas);
  return saved;
}

async function updateMeta(item) {
  await Storage.update('metas', item);
  const idx = state.metas.findIndex((m) => m.id === item.id);
  if (idx > -1) state.metas[idx] = item;
  emit('metasChanged', state.metas);
}

async function removeMeta(id) {
  await Storage.remove('metas', id);
  state.metas = state.metas.filter((m) => m.id !== id);
  emit('metasChanged', state.metas);
}

// Computed values
function getResumoMensal(mesAno = null) {
  const target = mesAno || state.mesAtual;
  const [ano, mes] = target.split('-').map(Number);

  const transacoesMes = state.transacoes.filter((t) => {
    const d = new Date(t.data);
    return d.getFullYear() === ano && (d.getMonth() + 1) === mes;
  });

  const receitas = transacoesMes.filter((t) => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0);
  const despesas = transacoesMes.filter((t) => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0);

  const totalParcelamentos = state.parcelamentos
    .filter((p) => p.parcelaAtual <= p.parcelas)
    .reduce((sum, p) => sum + p.valorParcela, 0);

  const totalAssinaturas = state.assinaturas
    .filter((a) => a.ativa && a.frequencia === 'mensal')
    .reduce((sum, a) => sum + a.valor, 0);

  const despesasTotal = despesas + totalParcelamentos + totalAssinaturas;
  const saldo = receitas - despesasTotal;

  return { receitas, despesas: despesasTotal, saldo, totalParcelamentos, totalAssinaturas, transacoesMes };
}

function getGastosPorCategoria() {
  const target = state.mesAtual;
  const [ano, mes] = target.split('-').map(Number);

  const despesasMes = state.transacoes.filter((t) => {
    const d = new Date(t.data);
    return t.tipo === 'despesa' && d.getFullYear() === ano && (d.getMonth() + 1) === mes;
  });

  const porCategoria = {};
  despesasMes.forEach((t) => {
    const cat = state.categorias.find((c) => c.id === t.categoria) || { nome: 'Outros', cor: '#8E8E93', icone: '📌' };
    if (!porCategoria[t.categoria]) {
      porCategoria[t.categoria] = { nome: cat.nome, cor: cat.cor, icone: cat.icone, total: 0 };
    }
    porCategoria[t.categoria].total += t.valor;
  });

  return Object.values(porCategoria).sort((a, b) => b.total - a.total);
}

function getFaturaCartao(cartaoId) {
  const transacoes = state.transacoes.filter((t) => t.cartaoId === cartaoId);
  const parcelamentos = state.parcelamentos.filter((p) => p.cartaoId === cartaoId && p.parcelaAtual <= p.parcelas);
  const assinaturas = state.assinaturas.filter((a) => a.cartaoId === cartaoId && a.ativa);

  const totalTransacoes = transacoes.reduce((sum, t) => sum + t.valor, 0);
  const totalParcelas = parcelamentos.reduce((sum, p) => sum + p.valorParcela, 0);
  const totalAssinaturas = assinaturas.reduce((sum, a) => sum + a.valor, 0);

  return {
    total: totalTransacoes + totalParcelas + totalAssinaturas,
    transacoes: totalTransacoes,
    parcelas: totalParcelas,
    assinaturas: totalAssinaturas,
    itens: [...transacoes, ...parcelamentos.map(p => ({ ...p, tipo: 'parcelamento' })), ...assinaturas.map(a => ({ ...a, tipo: 'assinatura' }))]
  };
}

function getAlertasAtivos() {
  const alertas = [];
  const hoje = new Date();

  // Alertas de vencimento de fatura
  state.cartoes.forEach((cartao) => {
    const fatura = getFaturaCartao(cartao.id);
    const percentUso = (fatura.total / cartao.limite) * 100;
    if (percentUso > 80) {
      alertas.push({
        tipo: 'danger',
        icone: '⚠️',
        texto: `${cartao.nome}: Fatura em ${Math.round(percentUso)}% do limite`
      });
    } else if (percentUso > 60) {
      alertas.push({
        tipo: 'warning',
        icone: '💳',
        texto: `${cartao.nome}: ${Math.round(percentUso)}% do limite utilizado`
      });
    }
  });

  // Alertas de assinaturas próximas
  state.assinaturas.filter((a) => a.ativa).forEach((assinatura) => {
    const prox = new Date(assinatura.proximaCobranca);
    const diff = Math.ceil((prox - hoje) / (1000 * 60 * 60 * 24));
    if (diff >= 0 && diff <= 3) {
      alertas.push({
        tipo: 'info',
        icone: '🔔',
        texto: `${assinatura.nome}: cobrança em ${diff === 0 ? 'hoje' : diff + ' dia(s)'}`
      });
    }
  });

  // Alertas de metas
  state.metas.forEach((meta) => {
    const progresso = (meta.valorAtual / meta.valorAlvo) * 100;
    if (progresso >= 90) {
      alertas.push({
        tipo: 'success',
        icone: '🎉',
        texto: `"${meta.titulo}" está quase completa: ${Math.round(progresso)}%`
      });
    }
  });

  return alertas;
}

// ==========================================
//  Fechamento de Mês
// ==========================================
function getResumoParaFechamento(mesAno = null) {
  const target = mesAno || state.mesAtual;
  const [ano, mes] = target.split('-').map(Number);

  const transacoesMes = state.transacoes.filter((t) => {
    const d = new Date(t.data);
    return d.getFullYear() === ano && (d.getMonth() + 1) === mes;
  });

  const receitas = transacoesMes.filter((t) => t.tipo === 'receita');
  const despesas = transacoesMes.filter((t) => t.tipo === 'despesa');

  const receitasTotais = receitas.reduce((sum, t) => sum + t.valor, 0);
  const despesasFixas = despesas.filter((t) => t.recorrente).reduce((sum, t) => sum + t.valor, 0);
  const despesasVariaveis = despesas.filter((t) => !t.recorrente).reduce((sum, t) => sum + t.valor, 0);

  const totalParcelamentos = state.parcelamentos
    .filter((p) => p.parcelaAtual <= p.parcelas)
    .reduce((sum, p) => sum + p.valorParcela, 0);

  const totalAssinaturas = state.assinaturas
    .filter((a) => a.ativa && a.frequencia === 'mensal')
    .reduce((sum, a) => sum + a.valor, 0);

  const despesasTotais = despesasFixas + despesasVariaveis;
  const dividasTotais = totalParcelamentos + totalAssinaturas;
  const saldoFinal = receitasTotais - despesasTotais - dividasTotais;

  return {
    mesAno: target,
    receitasTotais,
    despesasFixas,
    despesasVariaveis,
    despesasTotais,
    dividasTotais,
    totalParcelamentos,
    totalAssinaturas,
    saldoFinal,
    receitas,
    despesas,
    transacoesMes
  };
}

async function fecharMes(observacao = '') {
  const resumo = getResumoParaFechamento();
  const target = resumo.mesAno;

  // Check if already closed
  const jaFechado = state.fechamentos.find((f) => f.id === target);
  if (jaFechado) {
    // Update existing
    const updated = {
      ...jaFechado,
      receitasTotais: resumo.receitasTotais,
      despesasFixas: resumo.despesasFixas,
      despesasVariaveis: resumo.despesasVariaveis,
      despesasTotais: resumo.despesasTotais,
      dividasTotais: resumo.dividasTotais,
      totalParcelamentos: resumo.totalParcelamentos,
      totalAssinaturas: resumo.totalAssinaturas,
      saldoFinal: resumo.saldoFinal,
      observacao,
      fechadoEm: new Date().toISOString()
    };
    await Storage.update('fechamentos', updated);
    const idx = state.fechamentos.findIndex((f) => f.id === target);
    if (idx > -1) state.fechamentos[idx] = updated;
    emit('fechamentosChanged', state.fechamentos);
    return updated;
  }

  // Create new fechamento
  const fechamento = {
    id: target,
    receitasTotais: resumo.receitasTotais,
    despesasFixas: resumo.despesasFixas,
    despesasVariaveis: resumo.despesasVariaveis,
    despesasTotais: resumo.despesasTotais,
    dividasTotais: resumo.dividasTotais,
    totalParcelamentos: resumo.totalParcelamentos,
    totalAssinaturas: resumo.totalAssinaturas,
    saldoFinal: resumo.saldoFinal,
    observacao,
    fechadoEm: new Date().toISOString()
  };

  await Storage.add('fechamentos', fechamento);
  state.fechamentos.push(fechamento);

  // Advance parcelamentos
  for (const p of state.parcelamentos) {
    if (p.parcelaAtual <= p.parcelas) {
      p.parcelaAtual++;
      await Storage.update('parcelamentos', p);
    }
  }

  // Copy recurring transactions to next month
  const [ano, mes] = target.split('-').map(Number);
  const proxDate = new Date(ano, mes); // month is 0-indexed, so mes (1-indexed) = next month
  const proxMesAno = `${proxDate.getFullYear()}-${String(proxDate.getMonth() + 1).padStart(2, '0')}`;
  const [pAno, pMes] = proxMesAno.split('-').map(Number);

  const recorrentes = resumo.transacoesMes.filter((t) => t.recorrente);
  for (const t of recorrentes) {
    const oldDate = new Date(t.data);
    const newDay = Math.min(oldDate.getDate(), new Date(pAno, pMes, 0).getDate());
    const newData = `${pAno}-${String(pMes).padStart(2, '0')}-${String(newDay).padStart(2, '0')}`;

    // Check if it already exists in the next month
    const exists = state.transacoes.find(
      (tr) => tr.descricao === t.descricao && tr.data === newData && tr.tipo === t.tipo
    );
    if (!exists) {
      await addTransacao({
        tipo: t.tipo,
        descricao: t.descricao,
        valor: t.valor,
        categoria: t.categoria,
        data: newData,
        recorrente: true,
        cartaoId: t.cartaoId
      });
    }
  }

  emit('fechamentosChanged', state.fechamentos);
  return fechamento;
}

// Salvar fechamento com upsert (sobrescreve se já existir)
async function salvarFechamento(fechamento) {
  const existenteIndex = state.fechamentos.findIndex(f => f.id === fechamento.id);

  if (existenteIndex !== -1) {
    // Substitui se já existir
    state.fechamentos[existenteIndex] = fechamento;
    await Storage.update('fechamentos', fechamento);
  } else {
    state.fechamentos.push(fechamento);
    await Storage.add('fechamentos', fechamento);
  }

  emit('fechamentosChanged', state.fechamentos);
  return fechamento;
}

// Buscar fechamento por mês
function getFechamento(mesId) {
  return state.fechamentos.find(f => f.id === mesId) || null;
}

async function removeFechamento(id) {
  await Storage.remove('fechamentos', id);
  state.fechamentos = state.fechamentos.filter((f) => f.id !== id);
  emit('fechamentosChanged', state.fechamentos);
}

function isMesFechado(mesAno = null) {
  const target = mesAno || state.mesAtual;
  return !!state.fechamentos.find((f) => f.id === target);
}

// Proteção: evita reset sem confirmação
async function clearAllData(confirmed = false) {
  if (!confirmed) {
    console.warn('⚠️ clearAllData chamado sem confirmação. Ação cancelada.');
    return false;
  }
  const stores = ['transacoes', 'cartoes', 'parcelamentos', 'assinaturas', 'metas', 'fechamentos'];
  for (const store of stores) {
    await Storage.clear(store);
  }
  Object.assign(state, {
    transacoes: [], cartoes: [], parcelamentos: [],
    assinaturas: [], metas: [], fechamentos: []
  });
  emit('dataCleared');
  return true;
}

export const Store = {
  state,
  on,
  off,
  emit,
  loadAll,
  addTransacao,
  removeTransacao,
  addCartao,
  removeCartao,
  addParcelamento,
  removeParcelamento,
  addAssinatura,
  updateAssinatura,
  removeAssinatura,
  addMeta,
  updateMeta,
  removeMeta,
  getResumoMensal,
  getGastosPorCategoria,
  getFaturaCartao,
  getAlertasAtivos,
  getResumoParaFechamento,
  fecharMes,
  salvarFechamento,
  getFechamento,
  removeFechamento,
  isMesFechado,
  clearAllData,
  APP_VERSION
};
