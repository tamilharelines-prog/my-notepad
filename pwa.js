/* Offline support: registers the service worker (sw.js). */
import { info } from './ui.js';

export function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) info('Updated. Close and reopen Notepad to use the new version.');
  });
  const reg = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  document.readyState === 'complete' ? reg() : addEventListener('load', reg);
}
