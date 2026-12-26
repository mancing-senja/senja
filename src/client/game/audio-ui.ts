/** Volume panel for the three audio buses.
 *
 *  Most of Senja's interface is drawn into the pixel canvas, but three
 *  sliders are one place where native DOM controls are simply better:
 *  keyboard, touch and screen readers all work without a bespoke widget.
 *  The markup and styling live in index.html beside the phone controls, so
 *  this file only owns the behaviour and the settings hand-off to Audio.
 *
 *  Open with `U` (or the VOLUME button in the phone MENU sheet). While the
 *  panel is open it swallows game keys in the capture phase so adjusting a
 *  slider never walks the character or casts a line behind the panel. */

import type { Input } from '../engine/input';
import type { Audio, VolumeKind } from './audio';

export interface AudioPanel {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
  toggle(): void;
}

const ROWS: Array<{ kind: VolumeKind; input: string; out: string }> = [
  { kind: 'music', input: 'ap-music', out: 'ap-music-v' },
  { kind: 'sfx', input: 'ap-sfx', out: 'ap-sfx-v' },
  { kind: 'ambience', input: 'ap-amb', out: 'ap-amb-v' },
];

export function installAudioPanel(audio: Audio, input: Input, canOpen: () => boolean): AudioPanel {
  const root = document.getElementById('audio-panel');
  const muteBtn = document.getElementById('ap-mute');
  const closeBtn = document.getElementById('ap-close');
  let open = false;

  const sync = (): void => {
    const s = audio.getSettings();
    for (const row of ROWS) {
      const el = document.getElementById(row.input) as HTMLInputElement | null;
      const out = document.getElementById(row.out);
      const v = Math.round(s[row.kind] * 100);
      if (el) {
        el.value = String(v);
        el.setAttribute('aria-valuetext', `${v}%`);
      }
      if (out) out.textContent = String(v);
    }
    if (muteBtn) {
      muteBtn.textContent = s.muted ? 'NYALAKAN (M)' : 'BISUKAN (M)';
      muteBtn.setAttribute('aria-pressed', String(s.muted));
    }
  };

  const setOpen = (next: boolean): void => {
    if (next === open) return;
    open = next;
    if (root) root.hidden = !open;
    document.body.classList.toggle('audio-open', open);
    if (open) {
      // Opening from the keyboard is itself a user gesture; starting here
      // covers the case where `U` is the very first key pressed.
      audio.start();
      input.capture(true);
      sync();
      const first = document.getElementById('ap-music') as HTMLElement | null;
      first?.focus({ preventScroll: true });
      audio.uiOpen();
    } else {
      (document.activeElement as HTMLElement | null)?.blur();
      input.capture(false);
      audio.uiClose();
    }
  };

  for (const row of ROWS) {
    const el = document.getElementById(row.input) as HTMLInputElement | null;
    if (!el) continue;
    el.addEventListener('input', () => {
      const v = Math.max(0, Math.min(100, Number(el.value) || 0)) / 100;
      audio.setVolume(row.kind, v);
      const out = document.getElementById(row.out);
      if (out) out.textContent = String(Math.round(v * 100));
    });
    // Play a short tick on release so the effects level can be judged by ear.
    el.addEventListener('change', () => {
      if (row.kind === 'sfx') audio.uiMove();
    });
  }

  muteBtn?.addEventListener('click', () => {
    audio.toggleMute();
    sync();
    if (!audio.getSettings().muted) audio.uiMove();
  });
  closeBtn?.addEventListener('click', () => setOpen(false));

  window.addEventListener('keydown', (e) => {
    if (open) {
      // Auto-repeat must not machine-gun the panel open/closed or the mute
      // toggle when a key is held down.
      if (e.key === 'Escape' || ((e.key === 'u' || e.key === 'U') && !e.repeat)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen(false);
        return;
      }
      if ((e.key === 'm' || e.key === 'M') && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        audio.toggleMute();
        sync();
        if (!audio.getSettings().muted) audio.uiMove();
        return;
      }
      // Tab still walks the sliders and buttons; every other key belongs to
      // the panel (arrow keys go to the focused range input itself).
      if (e.key === 'Tab') return;
      e.stopImmediatePropagation();
      return;
    }
    if ((e.key !== 'u' && e.key !== 'U') || e.repeat) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
    if (!canOpen()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    setOpen(true);
  }, true);

  sync();

  return {
    get isOpen(): boolean { return open; },
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
  };
}
