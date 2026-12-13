// DOM side panel: labelled numeric counters, spot buttons, the catch log with
// the day's total value, and the pier shop. Rebuilt only when values change.
import { SPOTS } from './spots.js';
import { UPGRADES, nextPrice, MAX_LEVEL } from './shop.js';
import { clockLabel, phaseLabel, lanternsLit, LANTERN_COUNT } from './state.js';

let lastKey = '';
export function renderPanels(s, els, onSpot, onTab, onBuy) {
  const key = [
    s.catches.length, s.coins, s.dayValue, s.spot, s.tab,
    Math.round(s.phase * 60), Object.values(s.gear).join(','), s.casts, s.snaps,
  ].join('|');
  if (key === lastKey) return;
  lastKey = key;
  els.hud.innerHTML = `
    <div class="hud-cell hot">Catches<b>${s.catches.length}</b></div>
    <div class="hud-cell hot">Coins<b>${s.coins.toLocaleString('en-US')}</b></div>
    <div class="hud-cell">Day's catch value<b>${s.dayValue.toLocaleString('en-US')} coins</b></div>
    <div class="hud-cell">${phaseLabel(s.phase)}<b>${clockLabel(s.phase)}</b></div>
    <div class="hud-cell">Lanterns lit<b>${lanternsLit(s)} / ${LANTERN_COUNT}</b></div>
    <div class="hud-cell">Casts · snaps<b>${s.casts} · ${s.snaps}</b></div>`;
  els.spots.innerHTML = SPOTS.map((spot, i) => `
    <button type="button" class="spot-btn${i === s.spot ? ' on' : ''}" data-spot="${i}">
      ${i + 1}. ${spot.name}<small>${spot.sub}</small>
    </button>`).join('');
  els.spots.querySelectorAll('[data-spot]').forEach((b) =>
    b.addEventListener('click', () => onSpot(Number(b.dataset.spot))));
  els.tabLog.classList.toggle('on', s.tab === 'log');
  els.tabShop.classList.toggle('on', s.tab === 'shop');
  els.tabLog.onclick = () => onTab('log');
  els.tabShop.onclick = () => onTab('shop');
  if (s.tab === 'log') {
    const rows = s.catches.slice(-7).reverse().map((c, i) => `
      <div class="log-row"><span class="nm">#${s.catches.length - i} ${c.species}</span>
      <span class="wt">${c.kg.toFixed(1)} kg · ${c.clock}</span>
      <span class="val">+${c.value}c</span></div>`).join('');
    els.body.innerHTML = `
      <h2>CATCH LOG — ${s.catches.length} FISH</h2>
      ${rows || '<p class="log-empty">No fish yet tonight. The first catch lights the first lantern.</p>'}
      <div class="log-total"><span>Day's total value</span><span>${s.dayValue.toLocaleString('en-US')} coins</span></div>`;
  } else {
    els.body.innerHTML = `<h2>PIER SHOP — ${s.coins.toLocaleString('en-US')} COINS</h2>` + UPGRADES.map((up) => {
      const lvl = s.gear[up.id], price = nextPrice(s, up);
      const pips = '●'.repeat(lvl) + '○'.repeat(MAX_LEVEL - lvl);
      return `<div class="shop-row">
        <div class="shop-ico">${up.icon}</div>
        <div class="shop-txt"><b>${up.name}</b> <span class="pips">${pips}</span>
          <small>${up.desc}</small></div>
        ${price === null
          ? '<button type="button" class="buy-btn" disabled>MAX</button>'
          : `<button type="button" class="buy-btn" data-buy="${up.id}" ${s.coins < price ? 'disabled' : ''}>${price}c</button>`}
      </div>`;
    }).join('');
    els.body.querySelectorAll('[data-buy]').forEach((b) =>
      b.addEventListener('click', () => onBuy(b.dataset.buy)));
  }
}
