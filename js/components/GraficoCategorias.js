/* ========================================
   GraficoCategorias Component — Canvas
   ======================================== */

import { formatCurrency } from '../utils.js';

const CHART_COLORS = [
  '#007AFF', '#FF9500', '#FF3B30', '#5856D6', '#34C759',
  '#AF52DE', '#FF2D55', '#5AC8FA', '#FFCC00', '#8E8E93'
];

/**
 * Renders a donut chart container
 * @param {string} canvasId
 * @returns {string}
 */
export function renderChartContainer(canvasId = 'chart-categorias') {
  return `
    <div class="card">
      <div class="card-header">
        <span class="card-title">Gastos por Categoria</span>
      </div>
      <div class="chart-container">
        <canvas id="${canvasId}" width="220" height="220" class="chart-canvas"></canvas>
      </div>
      <div class="chart-legend" id="${canvasId}-legend"></div>
    </div>
  `;
}

/**
 * Draws a donut chart on a canvas
 * @param {string} canvasId
 * @param {Array<{nome:string, total:number, cor:string}>} data
 */
export function drawDonutChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const size = 220;
  
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.scale(dpr, dpr);

  const cx = size / 2;
  const cy = size / 2;
  const radius = 90;
  const innerRadius = 55;
  const total = data.reduce((sum, d) => sum + d.total, 0);

  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = '#E5E5EA';
    ctx.fill();
    
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#8E8E93';
    ctx.fillText('Sem dados', cx, cy);
    return;
  }

  // Animate
  let progress = 0;
  const animDuration = 800;
  const startTime = performance.now();

  function animate(now) {
    progress = Math.min((now - startTime) / animDuration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    
    ctx.clearRect(0, 0, size, size);
    
    let startAngle = -Math.PI / 2;
    const maxAngle = Math.PI * 2 * eased;

    data.forEach((item, i) => {
      const sliceAngle = (item.total / total) * maxAngle;
      
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
      ctx.arc(cx, cy, innerRadius, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = item.cor || CHART_COLORS[i % CHART_COLORS.length];
      ctx.fill();

      startAngle += sliceAngle;
    });

    // Center text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 18px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#1C1C1E';
    ctx.fillText(formatCurrency(total * eased), cx, cy - 6);
    ctx.font = '500 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#8E8E93';
    ctx.fillText('Total despesas', cx, cy + 14);

    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }

  requestAnimationFrame(animate);

  // Legend
  const legendEl = document.getElementById(`${canvasId}-legend`);
  if (legendEl) {
    legendEl.innerHTML = data.map((item, i) => {
      const percent = ((item.total / total) * 100).toFixed(1);
      return `
        <div class="chart-legend-item">
          <span class="chart-legend-dot" style="background:${item.cor || CHART_COLORS[i % CHART_COLORS.length]}"></span>
          <span>${item.nome} (${percent}%)</span>
        </div>
      `;
    }).join('');
  }
}
