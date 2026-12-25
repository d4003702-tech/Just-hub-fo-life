(() => {
  'use strict';

  function pad2(n) { return String(n).padStart(2, '0'); }
  function dateKey(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }

  /* 1. GitHub-style Activity Heatmap on Home (12 weeks = 84 days) */
  function mountHeatmap() {
    const home = document.getElementById('view-home');
    if (!home || document.getElementById('v48HeatmapCard')) return;

    const card = document.createElement('div');
    card.id = 'v48HeatmapCard';
    card.className = 'card mt-12';
    card.innerHTML = `
      <div class="card-head">
        <span class="card-title">Теплокарта активности (12 недель)</span>
        <span class="small muted mono" id="v48HmSummary">0 активных дн.</span>
      </div>
      <div class="v48-hm-wrap">
        <div class="v48-hm-grid" id="v48HmGrid" role="grid" aria-label="Календарь активности"></div>
        <div class="v48-hm-legend">
          <span id="v48HmHint">Нажми на день для деталей</span>
          <span class="v48-hm-scale">Меньше <i></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><i class="lv4"></i> Больше</span>
        </div>
      </div>
    `;

    const weekCard = document.getElementById('weekBars') && document.getElementById('weekBars').closest('.card');
    const xpCard = document.getElementById('homeLevelBadge') && document.getElementById('homeLevelBadge').closest('.card');
    if (weekCard) weekCard.insertAdjacentElement('afterend', card);
    else if (xpCard) xpCard.insertAdjacentElement('afterend', card);
    else home.appendChild(card);

    renderHeatmap();
  }

  function renderHeatmap(detail) {
    const grid = document.getElementById('v48HmGrid');
    const sumEl = document.getElementById('v48HmSummary');
    const hintEl = document.getElementById('v48HmHint');
    if (!grid) return;

    const data = detail || (typeof window.__PH_V48_GET_ACTIVITY === 'function' ? window.__PH_V48_GET_ACTIVITY() : { act: {}, streak: 0 });
    const act = data.act || {};

    const now = new Date();
    const todayStr = dateKey(now);
    const dow = (now.getDay() + 6) % 7; // Mon=0..Sun=6
    const thisMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
    const startMonday = new Date(thisMonday.getFullYear(), thisMonday.getMonth(), thisMonday.getDate() - 11 * 7);

    let activeDays = 0;
    let totalActions = 0;
    let colsHtml = '';

    for (let w = 0; w < 12; w++) {
      let col = '<div class="v48-hm-col">';
      for (let d = 0; d < 7; d++) {
        const dt = new Date(startMonday.getFullYear(), startMonday.getMonth(), startMonday.getDate() + w * 7 + d);
        const k = dateKey(dt);
        const isFuture = dt > now && k !== todayStr;
        const v = isFuture ? 0 : Math.max(0, Number(act[k]) || 0);
        if (v > 0) { activeDays++; totalActions += v; }
        let lv = '';
        if (v >= 10) lv = ' lv4';
        else if (v >= 6) lv = ' lv3';
        else if (v >= 3) lv = ' lv2';
        else if (v >= 1) lv = ' lv1';
        const tdCls = k === todayStr ? ' today' : '';
        const lbl = `${pad2(dt.getDate())}.${pad2(dt.getMonth() + 1)}.${dt.getFullYear()}`;
        col += `<button type="button" class="v48-hm-cell${lv}${tdCls}" data-hm-day="${lbl}" data-hm-val="${v}" title="${lbl}: ${v} действ."${isFuture ? ' style="opacity:.25;pointer-events:none"' : ''}></button>`;
      }
      col += '</div>';
      colsHtml += col;
    }

    grid.innerHTML = colsHtml;
    if (sumEl) sumEl.textContent = `${activeDays} дн. · ${totalActions} действ.`;

    grid.querySelectorAll('.v48-hm-cell').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.v48-hm-cell.sel').forEach(x => x.classList.remove('sel'));
        btn.classList.add('sel');
        if (hintEl) hintEl.textContent = `${btn.dataset.hmDay}: ${btn.dataset.hmVal} действ.`;
      });
    });
  }

  /* 2. Honest Offline Badge on World Map */
  function mountMapOfflineBadge() {
    const wm = document.getElementById('view-worldmap');
    if (!wm || document.getElementById('v48MapOfflineBadge')) return;
    const badge = document.createElement('div');
    badge.id = 'v48MapOfflineBadge';
    badge.className = 'v48-map-offline hidden';
    badge.textContent = 'Офлайн — онлайн-тайлы карты недоступны (работают офлайн-схемы городов и метро)';
    wm.insertBefore(badge, wm.firstChild);

    const sync = () => badge.classList.toggle('hidden', navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
  }

  document.addEventListener('ph:activity-updated', (e) => renderHeatmap(e.detail));

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { mountHeatmap(); mountMapOfflineBadge(); });
  } else {
    mountHeatmap();
    mountMapOfflineBadge();
  }
})();
