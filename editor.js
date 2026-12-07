/* Text editing commands. */
import { ta } from './state.js';
import { info, modal } from './ui.js';

export function ins(text) {
  const e = ta(); e.focus();
  if (!document.execCommand('insertText', false, text)) { e.setRangeText(text, e.selectionStart, e.selectionEnd, 'end'); e.dispatchEvent(new Event('input')); }
}
export const ex = c => { ta().focus(); document.execCommand(c); };
export async function copy() {
  const e = ta(), s = e.value.slice(e.selectionStart, e.selectionEnd); if (!s) return;
  try { await navigator.clipboard.writeText(s); } catch (_) { ex('copy'); }
}
export async function paste() {
  try { ins(await navigator.clipboard.readText()); } catch (_) { info('Paste blocked by the browser. Press Ctrl+V instead.'); }
}
export const del = () => ex(ta().selectionStart === ta().selectionEnd ? 'forwardDelete' : 'delete');
export const selAll = () => { ta().focus(); ta().select(); };
export async function gotoLine() {
  const r = await modal({ title: 'Go to line', input: '1', buttons: [['Go to', 'ok'], ['Cancel', 'c']] });
  if (r.v === 'c') return; const n = Math.max(1, parseInt(r.text) || 1), e = ta(), L = e.value.split('\n');
  if (n > L.length) { info('Line number is beyond the last line'); return; }
  const p = L.slice(0, n - 1).reduce((a, l) => a + l.length + 1, 0); e.blur(); e.setSelectionRange(p, p); e.focus();
}
