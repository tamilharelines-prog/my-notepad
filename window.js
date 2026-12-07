/* The fake "window" chrome: minimize / maximize / close, and the launch button. */
import { $ } from './util.js';
import { cur } from './state.js';
import { newTab } from './tabs.js';
import { saveSession } from './session.js';

export const exitApp = () => { saveSession(); $('#win').hidden = true; $('#launch').hidden = false; };

export function initWindow() {
  $('#win').addEventListener('mousedown', e => { if (e.target.closest('button,.tab,.sb')) e.preventDefault(); });
  $('#plus').onclick = () => newTab();
  $('#wmin').onclick = () => $('#win').classList.toggle('min');
  $('#wmax').onclick = () => { $('#win').classList.remove('min'); $('#win').classList.toggle('max'); };
  $('#tb').ondblclick = e => { if (!e.target.closest('button,.tab')) $('#wmax').click(); };
  $('#wcl').onclick = exitApp;
  $('#launch').onclick = () => { $('#win').hidden = false; $('#launch').hidden = true; cur().ta.focus(); };
}
