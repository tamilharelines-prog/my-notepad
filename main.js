/* App entry point: wires the modules together and starts Notepad. */
import { S } from './state.js';
import { loadTheme, loadPrefs, applyView, initView } from './view.js';
import { renderMenubar, initMenus } from './menus.js';
import { initWindow } from './window.js';
import { initFiles, loadFiles, getFiles, showFiles } from './files.js';
import { initFind } from './find.js';
import { initKeyboard } from './keyboard.js';
import { initSession, restoreSession } from './session.js';
import { newTab } from './tabs.js';
import { registerSW } from './pwa.js';
import { cur } from './state.js';

async function start() {
  loadTheme(); loadPrefs();
  initView(); initMenus(); initWindow(); initFiles(); initFind(); initKeyboard(); initSession();
  renderMenubar();

  await loadFiles();
  const restored = await restoreSession();   // reopen last session's tabs (incl. unsaved text)
  if (!restored) newTab();
  applyView();
  // Fresh start on a phone: show the notes list first (same as the original app)
  if (!restored && innerWidth <= 700 && getFiles().length && S.tabs.length === 1 && !cur().dirty) showFiles();

  registerSW();
}
start();
