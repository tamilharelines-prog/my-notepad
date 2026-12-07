/* Find & replace bar. */
import { $ } from './util.js';
import { ta } from './state.js';
import { info } from './ui.js';
import { ins } from './editor.js';

export function showFind(rep) {
  $('#find').hidden = false; $('#rrow').hidden = !rep;
  const e = ta(), s = e.value.slice(e.selectionStart, e.selectionEnd);
  if (s && !s.includes('\n')) $('#fq').value = s;
  $('#fq').focus(); $('#fq').select(); count();
}
const norm = s => $('#fcase').checked ? s : s.toLowerCase();
function count() {
  const q = $('#fq').value; if (!q) { $('#fcnt').textContent = ''; return 0; }
  const v = norm(ta().value), s = norm(q); let n = 0, i = -1; while ((i = v.indexOf(s, i + 1)) >= 0) n++;
  $('#fcnt').textContent = n + (n === 1 ? ' match' : ' matches'); return n;
}
export function findNext(back) {
  const q = $('#fq').value; if (!q) return false;
  const e = ta(), v = norm(e.value), s = norm(q); let i;
  if (back) { i = v.lastIndexOf(s, e.selectionStart - 1); if (i < 0) i = v.lastIndexOf(s); }
  else { i = v.indexOf(s, e.selectionEnd); if (i < 0) i = v.indexOf(s); }
  if (i < 0) { info('No results for “' + q + '”'); return false; }
  e.blur(); e.setSelectionRange(i, i + q.length); e.focus(); return true;
}
function replaceOne() {
  const e = ta(), q = $('#fq').value; if (!q) return;
  if (norm(e.value.slice(e.selectionStart, e.selectionEnd)) === norm(q)) ins($('#frep').value);
  findNext(); count();
}
function replaceAll() {
  const q = $('#fq').value; if (!q) return; const n = count(); if (!n) { info('No results'); return; }
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $('#fcase').checked ? 'g' : 'gi'), rep = $('#frep').value;
  const e = ta(); e.focus(); e.select(); ins(e.value.replace(re, () => rep)); count(); info('Replaced ' + n + (n === 1 ? ' match' : ' matches'));
}
export function initFind() {
  $('#fq').oninput = count; $('#fcase').onchange = count;
  $('#fq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); findNext(e.shiftKey); } if (e.key === 'Escape') $('#find').hidden = true; };
  $('#fnext').onclick = () => findNext(); $('#fprev').onclick = () => findNext(true);
  $('#rone').onclick = replaceOne; $('#rall').onclick = replaceAll; $('#fclose').onclick = () => { $('#find').hidden = true; ta().focus(); };
}
