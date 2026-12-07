/* Zoom, word-wrap, status bar, theme, and the status-bar readout. */
import { $, root } from './util.js';
import { S, cur, ta } from './state.js';
import { renderMenubar } from './menus.js';
import { renderTabs } from './tabs.js';

const THEME_COLOR = { win11: '#dbe7f3', win7: '#a9c4e6' };   // title-bar colour -> Android status bar

function savePrefs() {
  try { localStorage.setItem('np-prefs', JSON.stringify({ zoom: S.zoom, wrap: S.wrap, status: S.status })); } catch (_) {}
}
export function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem('np-prefs') || 'null');
    if (p) {
      if (typeof p.zoom === 'number') S.zoom = Math.max(10, Math.min(500, p.zoom));
      if (typeof p.wrap === 'boolean') S.wrap = p.wrap;
      if (typeof p.status === 'boolean') S.status = p.status;
    }
  } catch (_) {}
  root.style.setProperty('--z', S.zoom / 100);
}

export function zoom(d) {
  S.zoom = d === 0 ? 100 : Math.max(10, Math.min(500, S.zoom + d));
  root.style.setProperty('--z', S.zoom / 100); status(); savePrefs();
}
export function applyView() {
  $('#ed').classList.toggle('nw', !S.wrap);
  S.tabs.forEach(t => t.ta.wrap = S.wrap ? 'soft' : 'off');
  $('#sb').hidden = !S.status; savePrefs();
}

function applyThemeColor() {
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = THEME_COLOR[S.theme] || THEME_COLOR.win11;
}
export function loadTheme() {
  try { const th = localStorage.getItem('np-theme'); if (th === 'win7' || th === 'win11') { S.theme = th; root.dataset.theme = th; } } catch (_) {}
  applyThemeColor();
}
export function setTheme(th) {
  S.theme = th; root.dataset.theme = th;
  try { localStorage.setItem('np-theme', th); } catch (_) {}
  applyThemeColor(); renderMenubar(); renderTabs();
}

export function status() {
  const t = cur(); if (!t) return;
  const e = t.ta, v = e.value, p = e.selectionStart, b = v.slice(0, p);
  const ln = b.split('\n').length, col = p - b.lastIndexOf('\n'), sel = e.selectionEnd - p, w = v.trim() ? v.trim().split(/\s+/).length : 0;
  $('#sp').textContent = `Ln ${ln}, Col ${col}` + (sel ? ` (${sel} selected)` : '');
  $('#sw').textContent = `${w} word${w === 1 ? '' : 's'}, ${v.length} character${v.length === 1 ? '' : 's'}`;
  $('#sz').textContent = S.zoom + '%';
}
export function initView() {
  document.addEventListener('selectionchange', () => { if (S.tabs.length && document.activeElement === ta()) status(); });
}
