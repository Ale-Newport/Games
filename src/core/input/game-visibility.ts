/** A modal makes the play surface inert even if the tab itself stays visible. */
export function gameHidden() {
  return document.hidden || document.querySelector('dialog[open]') !== null;
}

const panelChange = 'arcade-panel-change';

export function notifyPanelChange() {
  document.dispatchEvent(new Event(panelChange));
}

/** Keep panel and tab events distinct. Day changes still follow the real clock. */
export function onGameVisibilityChange(update: () => void) {
  document.addEventListener('visibilitychange', update);
  document.addEventListener(panelChange, update);
  return () => {
    document.removeEventListener('visibilitychange', update);
    document.removeEventListener(panelChange, update);
  };
}
