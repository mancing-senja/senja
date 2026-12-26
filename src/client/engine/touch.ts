/** On-screen controls for touch devices.
 *
 *  The game was keyboard-only: every button lives behind Input's `keydown`
 *  listener and the room link is usually opened from WhatsApp on a phone.
 *  Instead of teaching each system a second input path, these buttons
 *  dispatch the same KeyboardEvents a physical keyboard would, so movement,
 *  casting, talking, and the map/journal/help keys all keep working
 *  unchanged. The markup and CSS live in index.html (`#touch`), hidden by
 *  default and shown only when `body.touch` is set. */

const BUTTONS: Array<[id: string, key: string]> = [
  ['t-up', 'ArrowUp'],
  ['t-down', 'ArrowDown'],
  ['t-left', 'ArrowLeft'],
  ['t-right', 'ArrowRight'],
  ['t-act', 'e'],
  ['t-cast', ' '],
  ['t-map', 'k'],
  ['t-log', 'j'],
  ['t-help', 'h'],
];

export function installTouchControls(): void {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  if (!coarse && touchPoints <= 0) return;

  const root = document.getElementById('touch');
  if (!root) return;
  document.body.classList.add('touch');

  for (const [id, key] of BUTTONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    let held = false;

    const press = (ev: PointerEvent): void => {
      ev.preventDefault();
      ev.stopPropagation();
      if (held) return;
      held = true;
      el.classList.add('on');
      try { el.setPointerCapture(ev.pointerId); } catch { /* not fatal */ }
      window.dispatchEvent(new KeyboardEvent('keydown', {
        key, bubbles: true, cancelable: true,
      }));
    };
    const release = (ev?: PointerEvent): void => {
      if (!held) return;
      ev?.preventDefault();
      held = false;
      el.classList.remove('on');
      window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
    };

    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', () => release());
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // The extra-keys sheet: one tap on MENU reveals the v2 controls (orders,
  // bait, drag, rod action, hook size, boat, and so on) as buttons. Each
  // button forwards a single key press, then folds the sheet away so the
  // world or panel underneath is visible again.
  const menuBtn = document.getElementById('t-menu');
  const sheet = document.getElementById('t-sheet');
  if (menuBtn && sheet) {
    const setSheet = (open: boolean): void => {
      document.body.classList.toggle('sheet-open', open);
      menuBtn.classList.toggle('on', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      setSheet(!document.body.classList.contains('sheet-open'));
    });
    menuBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    for (const el of sheet.querySelectorAll<HTMLButtonElement>('.tkey')) {
      el.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const key = el.dataset.key;
        if (!key) return;
        el.classList.add('on');
        window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
        window.setTimeout(() => el.classList.remove('on'), 120);
        setSheet(false);
      });
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }

  // Losing focus with a thumb still down would otherwise leave a direction
  // latched, the same failure Input already guards against for keyboards.
  window.addEventListener('blur', () => {
    for (const [id, key] of BUTTONS) {
      const el = document.getElementById(id);
      if (el?.classList.contains('on')) {
        el.classList.remove('on');
        window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
      }
    }
    if (menuBtn && sheet) {
      document.body.classList.remove('sheet-open');
      menuBtn.classList.remove('on');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
}
