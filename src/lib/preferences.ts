/**
 * The intro: once per session, on store pages, never with reduced motion or Save-Data. It is over after one
 * second at most, and any click or key ends it at once.
 */
const INTRO = `if(!sessionStorage.getItem('sa-intro')&&location.pathname.indexOf('/admin')!==0&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)){sessionStorage.setItem('sa-intro','1');d.dataset.intro='on';var o=function(e){d.dataset.intro=e?'skipped':'over';removeEventListener('pointerdown',o,true);removeEventListener('keydown',o,true)};addEventListener('pointerdown',o,true);addEventListener('keydown',o,true);setTimeout(o,1000)}`;

/**
 * Runs before the first paint, so a saved theme or a dismissed top bar never flashes.
 * Must stay a self-contained string: it is inlined in <head>.
 */
export const PREFERENCES_SCRIPT = `try{var d=document.documentElement;if(localStorage.getItem('sa-theme')==='light')d.classList.add('light');if(localStorage.getItem('sa-topbar')==='hidden')d.dataset.topbar='hidden';${INTRO}}catch(e){}`;

const THEME_EVENT = 'sa-theme-change';

const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked in private mode. The choice then lasts until the page reloads.
  }
};

export const isLightTheme = () => document.documentElement.classList.contains('light');

export function toggleTheme() {
  const light = document.documentElement.classList.toggle('light');
  save('sa-theme', light ? 'light' : 'dark');
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function onThemeChange(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  return () => window.removeEventListener(THEME_EVENT, callback);
}

export function hideTopBar() {
  document.documentElement.dataset.topbar = 'hidden';
  save('sa-topbar', 'hidden');
}
