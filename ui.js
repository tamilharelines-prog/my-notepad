/* Toast + modal dialog. */
import { $ } from './util.js';

let toastT;
export const info = m => {
  const t = $('#toast');
  t.textContent = m; t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => t.hidden = true, 2200);
};

export function modal(o) {
  return new Promise(res => {
    const m = $('#modal'), inp = $('#mi'), b = $('#mbt');
    $('#mt').textContent = o.title; $('#mm').textContent = o.msg || '';
    inp.hidden = !('input' in o); inp.value = o.input || ''; b.textContent = ''; m.hidden = false;
    const done = v => { m.hidden = true; res({ v, text: inp.value }); };
    o.buttons.forEach(([l, v], i) => {
      const e = document.createElement('button');
      e.className = 'b' + (i === 0 ? ' pri' : ''); e.textContent = l; e.onclick = () => done(v); b.append(e);
    });
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); done(o.buttons[0][1]); } };
    m.cancel = () => done(o.buttons[o.buttons.length - 1][1]);
    inp.hidden ? b.firstChild.focus() : (inp.focus(), inp.select());
  });
}
