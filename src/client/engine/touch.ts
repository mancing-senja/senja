/** On-screen controls for touch devices.
 *
 *  The game was keyboard-only: every button lives behind Input's `keydown`
 *  listener and the room link is usually opened from WhatsApp on a phone.
 *  Instead of teaching each system a second input path, these buttons
 *  dispatch the same KeyboardEvents a physical keyboard would, so movement,
 *  casting, talking, and the map/journal/help keys all keep working
 *  unchanged. The markup and CSS live in index.html (`#touch`), hidden by
 *  default and shown only when `body.touch` is set.
 *
 *  There are three visual modes:
 *  - world: dpad, AKSI/LEMPAR and the small menu row;
 *  - sheet: extra world keys under MENU, which stays visible and tappable;
 *  - shell: when a panel, dialogue, or the creator is open, gameplay thumbs
 *    collapse into #t-panelbar and expose only keys the open screen accepts.
 *    `syncTouchShell` is the single switch between those modes. */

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

const CAST_LABELS: Record<string, string> = {
  idle: 'LEMPAR',
  aim: 'LEPAS',
  cast: 'LEPAS',
  wait: 'TUNGGU',
  nibble: 'GODA',
  omen: 'TUNGGU',
  bite: 'TARIK!',
  reel: 'TAHAN',
  card: 'LANJUT',
  miss: 'TUNGGU',
};

/** Keeps the big phone button honest about what a tap does right now. The id,
 *  size, and Space key are unchanged; only the caption follows the fishing
 *  state so a player never has to guess why the button says LEMPAR mid-bite. */
export function syncCastButton(state: string, ready = false): void {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('t-cast');
  if (!el) return;
  const label = CAST_LABELS[state] ?? 'LEMPAR';
  const glow = ready && (state === 'nibble' || state === 'bite');
  if (el.classList.contains('ready') !== glow) el.classList.toggle('ready', glow);
  if (el.textContent !== label) el.textContent = label;
  if (el.dataset.action !== state) {
    el.dataset.action = state;
    el.setAttribute('aria-label', state === 'bite' ? 'tarik sekarang!'
      : state === 'nibble' ? 'goda pelan saat pelampung turun'
        : state === 'reel' ? 'tahan untuk tarik, lepas untuk kendurkan'
          : state === 'aim' ? 'lepas untuk melempar'
            : state === 'card' ? 'lanjut'
              : state === 'wait' || state === 'omen' || state === 'miss' ? 'tunggu'
                : 'lempar kail');
  }
}

export type TouchPanelMode =
  | ''
  | 'creator'
  | 'help'
  | 'orders'
  | 'log'
  | 'inspect'
  | 'map'
  | 'board'
  | 'valley'
  | 'players'
  | 'reading'
  | 'talk-choice'
  | 'talk-line';

/** How much canvas space the bottom contextual bar occupies, in game pixels.
 *  The bar is a DOM overlay whose CSS height does not scale with the canvas,
 *  so panels that need to sit above it convert its real rendered height into
 *  the current game-pixel grid. Returns 0 outside a shell mode. */
export function touchPanelBarGamePx(gameW: number): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  const body = document.body;
  if (!body.classList.contains('touch') || !body.classList.contains('panel-open')) return 0;
  const bar = document.getElementById('t-panelbar');
  const rect = bar?.getBoundingClientRect();
  const cssH = rect && rect.height > 0 ? rect.height : 42;
  const cssW = Math.max(1, window.innerWidth);
  // 16 gives bottom gap + breathing room so panel borders never touch the bar.
  return Math.ceil((cssH + 16) * gameW / cssW);
}

/** Applies a shell mode to the DOM. Kept idempotent because Ui calls it
 *  whenever a panel toggles or a conversation gains/loses choices. */
export function syncTouchShell(mode: TouchPanelMode): void {
  if (typeof document === 'undefined') return;
  const body = document.body;
  const open = mode !== '';
  body.classList.toggle('panel-open', open);
  if (mode) body.dataset.panel = mode;
  else delete body.dataset.panel;

  const menuBtn = document.getElementById('t-menu');
  const sheet = document.getElementById('t-sheet');
  if (open) {
    body.classList.remove('sheet-open');
    menuBtn?.classList.remove('on');
    menuBtn?.setAttribute('aria-expanded', 'false');
    sheet?.setAttribute('aria-hidden', 'true');
  } else {
    sheet?.removeAttribute('aria-hidden');
  }

  const pressed: Array<[string, boolean]> = [
    ['t-map', mode === 'map'],
    ['t-log', mode === 'log' || mode === 'inspect'],
    ['t-help', mode === 'help'],
  ];
  for (const [id, on] of pressed) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.classList.toggle('on', on);
    el.setAttribute('aria-pressed', String(on));
  }
}

function pressKey(key: string): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
}

/** Fires one or more keys in order. A pipe separates a short macro such as
 *  Escape|Escape (close inspect, then close journal) without disturbing the
 *  single-space key used for casting. */
function fireKeys(sequence: string | undefined): void {
  if (!sequence) return;
  for (const key of sequence.split('|')) {
    if (key.length === 0) continue;
    pressKey(key);
  }
}

function flash(el: HTMLElement): void {
  el.classList.add('on');
  window.setTimeout(() => el.classList.remove('on'), 140);
}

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

  const menuBtn = document.getElementById('t-menu');
  const sheet = document.getElementById('t-sheet');
  const setSheet = (open: boolean): void => {
    const next = open && !document.body.classList.contains('panel-open');
    document.body.classList.toggle('sheet-open', next);
    menuBtn?.classList.toggle('on', next);
    menuBtn?.setAttribute('aria-expanded', String(next));
    if (next) sheet?.removeAttribute('aria-hidden');
    else sheet?.setAttribute('aria-hidden', 'true');
  };

  // The sheet sits above both thumb rows, so MENU itself closes it as well
  // as opening it. Tapping the world or pressing Escape also folds it away.
  menuBtn?.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    setSheet(!document.body.classList.contains('sheet-open'));
  });
  menuBtn?.addEventListener('contextmenu', (e) => e.preventDefault());
  setSheet(false);

  window.addEventListener('pointerdown', (ev) => {
    if (!document.body.classList.contains('sheet-open')) return;
    const target = ev.target as Node | null;
    if (target && root.contains(target)) return;
    setSheet(false);
  }, true);
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && document.body.classList.contains('sheet-open')) setSheet(false);
  });

  for (const el of sheet?.querySelectorAll<HTMLButtonElement>('.tkey') ?? []) {
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      flash(el);
      fireKeys(el.dataset.key);
      setSheet(false);
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // Contextual shell bar. It exists in the DOM on every device so CSS can
  // reveal the right subset; only buttons matching the current data-panel
  // are displayed.
  for (const el of document.querySelectorAll<HTMLButtonElement>('#t-panelbar .pkey')) {
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      flash(el);
      fireKeys(el.dataset.key);
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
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
    setSheet(false);
  });
}
