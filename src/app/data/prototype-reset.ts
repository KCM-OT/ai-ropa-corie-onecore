// Prototype reset, sent by Data Mapping's "Clear Data" (sidebar → Prototype).
// It opens this app in a small window at /#prototype-reset=1. Before the app
// starts (main.ts), we remove everything this prototype saved in localStorage
// (keys starting `ai-ropa-onecore-`: drafts, authoring history, check-ins and
// records received from Data Mapping) and close the window. Settings choices
// (`ropa-onecore.preferences`) are display preferences and stay.
//
// The sender is ai-ropa-datamapping lib/authoring/prototype-reset.ts; change
// both together.

export const PROTOTYPE_RESET_PARAM = 'prototype-reset';

const STORE_PREFIX = 'ai-ropa-onecore-';

function requested(): boolean {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return params.get(PROTOTYPE_RESET_PARAM) === '1';
}

/** Removes this app's saved prototype data. Returns the keys removed. */
export function clearPrototypeData(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(STORE_PREFIX)) keys.push(key);
    }
    // Removing each key fires a storage event for other open tabs of this app.
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage blocked: nothing was saved to clear.
  }
  return keys;
}

/**
 * Runs the reset when the URL asks for it, and says so: main.ts then doesn't
 * start the app. The window closes itself; if the browser keeps it open (it
 * wasn't opened by a script), it says the data was cleared and links home.
 */
export function runPrototypeReset(): boolean {
  if (!requested()) return false;
  const removed = clearPrototypeData();
  history.replaceState(null, '', window.location.pathname + window.location.search);

  document.title = 'Prototype data cleared';
  const message = document.createElement('main');
  message.setAttribute('role', 'status');
  message.style.cssText = 'font-size: var(--oc-font-size-sm); padding: 32px; color: var(--oc-foreground);';
  const heading = document.createElement('h1');
  heading.textContent = 'OneCore prototype data cleared';
  heading.style.cssText = 'font-size: var(--oc-font-size-lg); margin: 0 0 8px;';
  const detail = document.createElement('p');
  detail.textContent = `${removed.length} saved ${removed.length === 1 ? 'item' : 'items'} removed. This window closes by itself.`;
  detail.style.margin = '0 0 12px';
  const home = document.createElement('a');
  home.href = '/';
  home.textContent = 'Open the OneCore prototype';
  message.append(heading, detail, home);
  document.body.replaceChildren(message);

  setTimeout(() => {
    window.close();
    // Still open: not a script-opened window.
    detail.textContent = `${removed.length} saved ${removed.length === 1 ? 'item' : 'items'} removed. You can close this window.`;
  }, 1500);
  return true;
}
