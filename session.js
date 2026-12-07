/*
 * Session memory: remembers your open tabs (including unsaved text) so nothing
 * is lost if Android closes the app in the background.
 */
import { S } from './state.js';
import { store } from './storage.js';
import { getFiles } from './files.js';
import { newTab, activate } from './tabs.js';

let timer;
export function scheduleSession() { clearTimeout(timer); timer = setTimeout(saveSession, 400); }

export async function saveSession() {
  clearTimeout(timer);
  if (!S.tabs.length) return;
  const data = { cur: S.cur, tabs: S.tabs.map(t => ({ name: t.name, fid: t.fid || null, text: t.ta.value, dirty: t.dirty, saved: !!t.saved })) };
  try { await store.setMeta('session', data); } catch (_) {}
}

/** Re-open the tabs from last time. Returns false if there was nothing to restore. */
export async function restoreSession() {
  const s = await store.getMeta('session');
  if (!s || !Array.isArray(s.tabs) || !s.tabs.length) return false;
  const files = getFiles();
  s.tabs.forEach(d => {
    const t = newTab(d.name, String(d.text || ''), !!d.saved);
    const exists = d.fid && files.some(f => f.id === d.fid);
    t.fid = exists ? d.fid : null;
    t.dirty = !!d.dirty || (!!d.fid && !exists);
  });
  activate(Math.max(0, Math.min(s.cur | 0, S.tabs.length - 1)));
  return true;
}

export function initSession() {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveSession(); });
  addEventListener('pagehide', saveSession);
}
