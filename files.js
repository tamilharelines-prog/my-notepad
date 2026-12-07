/* Saved notes ("files"): list screen, save / rename / delete, device import-export, backup. */
import { $, mk } from './util.js';
import { S, cur } from './state.js';
import { info, modal } from './ui.js';
import { store } from './storage.js';
import { newTab, activate, renderTabs } from './tabs.js';
import { status } from './view.js';

let FILES = [], warned = false;
export const getFiles = () => FILES;

/* ---------- persistence wrapper ---------- */
async function persist(rec, del) {
  try { await (del ? store.remove(rec.id) : store.put(rec)); }
  catch (e) { if (!warned) { warned = true; info('Storage is blocked in this browser, so files last only until you close the page.'); } }
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const cleanName = s => { let n = (s || '').replace(/[\\\/:*?"<>|]/g, '').trim(); if (!n) n = 'Untitled.txt'; if (!/\.\w+$/.test(n)) n += '.txt'; return n; };
const EXT = { txt: '#3b82c4', md: '#7a5fd0', json: '#d38a1f', csv: '#2f9e62', html: '#d4553a', js: '#b09a12', css: '#2b9ab8' };
const fmtDate = d => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

/* ---------- download helpers ---------- */
function saveBlob(name, data, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
export async function exportFile() {
  const t = cur(), data = t.ta.value.replace(/\r?\n/g, '\r\n') || '\r\n';
  saveBlob(t.name, data, 'text/plain;charset=utf-8'); info('Downloaded ' + t.name);
}

/* ---------- open from device ---------- */
export const openF = () => { $('#file').value = ''; $('#file').click(); };
function onDeviceFiles(e) {
  [...e.target.files].forEach(f => {
    const r = new FileReader();
    r.onload = () => {
      const c = cur(), text = String(r.result).replace(/\r\n?/g, '\n');
      if (S.tabs.length === 1 && !c.dirty && !c.ta.value && !c.saved) { c.ta.value = text; c.name = f.name; c.saved = true; renderTabs(); status(); }
      else newTab(f.name, text, true);
    };
    r.readAsText(f);
  });
}

/* ---------- list ---------- */
export async function loadFiles() {
  FILES = await store.list();
  renderFiles();
  store.requestPersistence();
}
export function renderFiles() {
  const L = $('#flist'); L.textContent = '';
  const arr = [...FILES].sort((a, b) => b.updated - a.updated);
  $('#fempty').hidden = arr.length > 0;
  $('#fcount').textContent = arr.length + (arr.length === 1 ? ' file' : ' files');
  arr.forEach(f => {
    const row = mk('div', 'fitem' + (cur() && cur().fid === f.id ? ' cur' : '')), m = mk('button', 'fmain');
    m.title = 'Open ' + f.name; m.onclick = () => openFile(f.id);
    const ext = (f.name.match(/\.(\w+)$/) || [, 'txt'])[1].toLowerCase(), ic = mk('span', 'fi', ext.slice(0, 4).toUpperCase());
    ic.style.background = EXT[ext] || '#6f7c8a'; ic.setAttribute('aria-hidden', 'true');
    const tx = mk('span', 'ft');
    tx.append(mk('span', 'fn', f.name), mk('span', 'fd', 'Saved ' + fmtDate(f.updated) + ', ' + f.text.length + (f.text.length === 1 ? ' character' : ' characters')));
    m.append(ic, tx);
    const a = mk('span', 'fa'), o = mk('button', 'b', 'Open'), r = mk('button', 'b', 'Rename'), d = mk('button', 'b', 'Delete');
    o.onclick = () => openFile(f.id); r.onclick = () => renameFile(f.id); d.onclick = () => deleteFile(f.id);
    a.append(o, r, d); row.append(m, a); L.append(row);
  });
}
export function showFiles() { renderFiles(); $('#files').hidden = false; $('#fnew').focus(); }
export function closeFiles() { $('#files').hidden = true; if (!matchMedia('(pointer:coarse)').matches) cur().ta.focus(); }

/* ---------- actions ---------- */
export function openFile(id) {
  const f = FILES.find(x => x.id === id); if (!f) return;
  const i = S.tabs.findIndex(t => t.fid === id);
  if (i >= 0) activate(i);
  else {
    const c = cur(); let t;
    if (S.tabs.length === 1 && !c.dirty && !c.ta.value && !c.fid) { c.ta.value = f.text; t = c; } else t = newTab(f.name, f.text);
    t.name = f.name; t.fid = id; t.saved = true; t.dirty = false; activate(S.tabs.indexOf(t));
  }
  closeFiles();
}
export async function newFile() {
  const r = await modal({ title: 'New file', msg: 'File name', input: 'Untitled.txt', buttons: [['Create', 'ok'], ['Cancel', 'c']] });
  if (r.v === 'c') return;
  const now = Date.now(), rec = { id: newId(), name: cleanName(r.text), text: '', created: now, updated: now };
  FILES.push(rec); await persist(rec); openFile(rec.id); info('Created ' + rec.name);
}
async function renameFile(id) {
  const f = FILES.find(x => x.id === id); if (!f) return;
  const r = await modal({ title: 'Rename file', msg: 'New name', input: f.name, buttons: [['Rename', 'ok'], ['Cancel', 'c']] });
  if (r.v === 'c') return;
  f.name = cleanName(r.text); await persist(f);
  S.tabs.forEach(t => { if (t.fid === id) t.name = f.name; }); renderTabs(); renderFiles(); info('Renamed to ' + f.name);
}
async function deleteFile(id) {
  const f = FILES.find(x => x.id === id); if (!f) return;
  const r = await modal({ title: 'Delete file', msg: 'Delete “' + f.name + '”? This can’t be undone.', buttons: [['Delete', 'd'], ['Cancel', 'c']] });
  if (r.v !== 'd') return;
  FILES = FILES.filter(x => x.id !== id); await persist(f, true);
  S.tabs.forEach(t => { if (t.fid === id) { t.fid = null; t.dirty = true; } }); renderTabs(); renderFiles(); info('Deleted ' + f.name);
}
export const renameCurrent = () => cur().fid ? renameFile(cur().fid) : info('Save the file first, then you can rename it');

export async function save(as, t = cur()) {
  let name = t.name, fid = t.fid;
  if (as || !fid) {
    const r = await modal({ title: as ? 'Save as' : 'Save file', msg: 'File name', input: cleanName(name), buttons: [['Save', 'ok'], ['Cancel', 'c']] });
    if (r.v === 'c') return false;
    name = cleanName(r.text); if (as) fid = null;
  }
  const now = Date.now(), old = FILES.find(f => f.id === fid), rec = old || { id: newId(), created: now };
  rec.name = name; rec.text = t.ta.value; rec.updated = now;
  if (!old) FILES.push(rec);
  await persist(rec);
  t.fid = rec.id; t.name = name; t.saved = true; t.dirty = false; renderTabs(); renderFiles(); info('Saved ' + name); return true;
}

/* ---------- backup / restore (one JSON file, no cloud) ---------- */
export function backupAll() {
  if (!FILES.length) { info('No saved files to back up yet'); return; }
  const data = JSON.stringify({ app: 'notepad', version: 1, exported: new Date().toISOString(), files: FILES }, null, 2);
  saveBlob('notepad-backup-' + new Date().toISOString().slice(0, 10) + '.json', data, 'application/json');
  info('Backup downloaded (' + FILES.length + (FILES.length === 1 ? ' file)' : ' files)'));
}
export const restoreF = () => { $('#backup').value = ''; $('#backup').click(); };
async function onBackupPicked(e) {
  const f = e.target.files[0]; if (!f) return;
  let incoming;
  try {
    const d = JSON.parse(await f.text());
    incoming = d && d.app === 'notepad' && Array.isArray(d.files) ? d.files : null;
  } catch (_) { incoming = null; }
  if (!incoming) { info('That isn’t a Notepad backup file'); return; }
  let added = 0, updated = 0;
  for (const r of incoming) {
    if (!r || typeof r.id !== 'string' || typeof r.name !== 'string' || typeof r.text !== 'string') continue;
    const rec = { id: r.id, name: cleanName(r.name), text: r.text, created: +r.created || Date.now(), updated: +r.updated || Date.now() };
    const old = FILES.find(x => x.id === rec.id);
    if (!old) { FILES.push(rec); await persist(rec); added++; }
    else if (rec.updated > old.updated) {
      Object.assign(old, rec); await persist(old); updated++;
      S.tabs.forEach(t => { if (t.fid === old.id && !t.dirty) { t.ta.value = old.text; t.name = old.name; } });
    }
  }
  renderTabs(); renderFiles(); status();
  info(`Restored: ${added} added, ${updated} updated`);
}

export function initFiles() {
  $('#file').onchange = onDeviceFiles;
  $('#backup').onchange = onBackupPicked;
  $('#fbtn').onclick = e => { e.stopPropagation(); showFiles(); };
  $('#fnew').onclick = newFile; $('#fx').onclick = closeFiles;
}
