/** The heads-up layer: clock, purse, room code, the activity feed, and the
 *  chat line. Everything is drawn in the same 320x180 space as the game so
 *  the UI is made of the same pixels as the world — a DOM overlay would be
 *  sharper and would look completely wrong. */

import { MAX_CHAT_LEN } from '../../shared/constants';
import { view } from '../engine/view';
import type { BoardEntry, FeedItem } from '../../shared/protocol';
import { C, col01 } from '../art/palette';
import { LINE_H, textWidth, wrapText } from '../art/font';
import type { Draw } from '../render/draw';
import type { Lighting } from '../world/lighting';
import type { Input } from '../engine/input';
import {
  syncTouchShell, touchPanelBarGamePx, type TouchPanelMode,
} from '../engine/touch';
import { CROP_INFO } from './farm';
import { mouthTypeForSpecies, SPECIES, weatherWeightForSpecies } from './fishing';
import { styleFor } from './fight';
import { GRADES } from './grade';
import { BAITS, baitWeight } from './shop';
import type { Spot } from '../world/spots';
import { Blend } from '../engine/batch';
import { lookColour } from '../art/character';
import type { LoreFragment } from './lore';
import type { Farm } from './farm';
import type { NetStatus, RoomPlayerSummary } from './net';
import { drawWorldMapPanel } from './world-map-panel';
import { placeWord, weatherWord, type CardBook } from '../world/card-book';
import type { OrderView } from './orders';
import {
  VALLEY_MAX_POINTS, VALLEY_TIERS, acceptedDonation, nextValleyTier,
  valleyTier, type ValleyView,
} from '../../shared/progression';

interface FeedLine {
  item: FeedItem;
  age: number;
}

/** Plain words for the fight number. "1.7" tells a player nothing; "kuat"
 *  tells them to hold on. */
function fightWord(f: number): string {
  if (f < 0.6) return 'lemah';
  if (f < 1.0) return 'sedang';
  if (f < 1.5) return 'kuat';
  if (f < 2.0) return 'berat';
  return 'ganas';
}

/** Trims a label to fit a column, with an ellipsis when it does not. */
function clipTo(text: string, px: number): string {
  if (textWidth(text) <= px) return text;
  let out = text;
  while (out.length > 1 && textWidth(out + '.') > px) out = out.slice(0, -1);
  return out + '.';
}

function isTouch(): boolean {
  return typeof document !== 'undefined' && document.body.classList.contains('touch');
}

const FEED_HOLD = 11;
const FEED_FADE = 1.6;

export interface UiHooks {
  /** Setor satu pesanan warga dari panel pesanan (tombol 1..3). */
  onSubmitOrder?: (slot: number) => void;
  /** Sumbang koin ke Pemulihan Lembah dari panel lembah (tombol 1..3). */
  onDonateValley?: (amount: number) => void;
  /** Umpan balik suara untuk buka/tutup panel dan gerak kursor. */
  onUiSound?: (kind: 'open' | 'close' | 'move') => void;
}

type UiPanel = 'help' | 'log' | 'orders' | 'board' | 'valley' | 'map' | 'players';

const HELP_ROWS: ReadonlyArray<readonly [string, string]> = [
  ['wasd / panah', 'jalan'],
  ['spasi', 'lempar, goda, tarik, gulung'],
  ['e', 'cangkul, tanam, siram, jual, ngobrol'],
  ['q', 'ganti bibit / menu kios'],
  ['r / t / y', 'umpan / rod action / kail'],
  ['f', 'atur drag · bisa saat fight'],
  ['v', 'naik / turun perahu'],
  ['j / o', 'jurnal / pesanan warga'],
  ['l / b', 'lembah / papan komunitas'],
  ['1 / 2 / 3', 'setor pesanan / sumbang'],
  ['k / p', 'peta dunia / pemain online'],
  ['enter / c', 'chat / salin link room'],
  ['g / m / u', 'karakter / bisukan / volume'],
  ['- / =', 'zoom keluar / masuk'],
  ['h / esc', 'tutup panel ini'],
];

/** Shorter rows for phones: the visible labels are the key names, so the
 *  panel explains gestures instead of listing keys that do not exist. */
const TOUCH_HELP_ROWS: ReadonlyArray<readonly [string, string]> = [
  ['D-PAD', 'jalan ke 8 arah'],
  ['AKSI', 'ngobrol, tanam, siram, jual'],
  ['LEMPAR', 'tahan lalu lepas buat lempar'],
  ['', 'turun: tekan · TARIK: tahan'],
  ['MENU', 'pesanan, lembah, papan, umpan'],
  ['', 'drag, rod, kail, perahu, pemain'],
  ['', 'karakter, suara, undang, zoom'],
  ['PETA', 'peta dunia'],
  ['JURNAL', 'catatan tangkapan dan detail ikan'],
  ['?', 'bantuan ini'],
];

export interface HudCtx {
  coins: number;
  room: string;
  time: number;
  phase: string;
  status: NetStatus;
  playerCount: number;
  caught: number;
  farm: Farm;
  spots: readonly Spot[];
  L: Lighting;
  board: BoardEntry[];
  myName: string;
  /** Season name and which day of it, for the clock panel. */
  season: string;
  seasonDay: number;
  /** The three villager orders for today, already resolved for the basket. */
  orders: OrderView[];
  ordersDone: number;
  ordersTotal: number;
  ordersReady: number;
  /** Current first-day guide step for brand-new players. */
  guide?: { index: number; total: number; text: string };
  /** Latest collection title earned, shown in the orders panel. */
  title?: string | null;
  /** Pemulihan Lembah state for the current room. */
  valley: ValleyView;
  /** True during dusk on day 7 of a season. */
  lampion?: boolean;
  /** Local keepsake book: one best catch card per species. */
  cardBook?: CardBook;
}

// Board swatches come straight from the character looks, so a row is
// recognisably the person you can see standing across the square.

export class Ui {
  private lines: FeedLine[] = [];
  chatOpen = false;
  chatText = '';
  private helpT = 14;
  /** Set by the frame while the reel bar is up, so the help row gets out of
   *  the way of it. */
  reeling = false;
  /** Set by the frame whenever any fishing state owns the bottom strip
   *  (aim, wait, nibble, bite, reel, card). The tutorial key row and the
   *  phone room pill step aside so prompts and the golden band stay legible. */
  fishingBusy = false;

  /** True while the character creator owns the keyboard (set by the frame).
   *  Ui still listens to window keydown, so without this H or K would open a
   *  panel behind the full-screen creator. */
  creatorOpen = false;
  /** True while a conversation panel is on screen. The controls hint lives
   *  in the same strip of screen, and two panels stacked there is unreadable. */
  talking = false;
  /** True when the active villager conversation is offering numbered answers.
   *  Phones use it to show only the keys the dialogue actually accepts. */
  talkChoices = false;
  private toast = '';
  private toastT = 0;
  private roomPlayers: RoomPlayerSummary[] = [];
  private shellApplied: TouchPanelMode | null = null;
  private srEl: HTMLElement | null = null;
  /** Called once when a full-screen panel opens or closes so the frame can
   *  reel in a live cast instead of leaving a bobber unattended behind it. */
  onModalChange: ((open: boolean) => void) | null = null;
  showHelp = false;
  showPlayers = false;
  showMap = false;
  showOrders = false;
  showValley = false;

  constructor(
    private input: Input,
    private onSend: (text: string) => void,
    private hooks: UiHooks = {},
  ) {
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('senja:players', (e) => {
      const detail = (e as CustomEvent<RoomPlayerSummary[]>).detail;
      this.roomPlayers = Array.isArray(detail) ? detail : [];
    });
  }

  /** The current shell layer, in priority order. Public for HUD tests and
   *  the debug snapshot. */
  get panelId(): TouchPanelMode {
    if (this.creatorOpen) return 'creator';
    if (this.showMap) return 'map';
    if (this.reading) return 'reading';
    if (this.showOrders) return 'orders';
    if (this.showBoard) return 'board';
    if (this.showValley) return 'valley';
    if (this.showLog) return this.inspecting ? 'inspect' : 'log';
    if (this.showHelp) return 'help';
    if (this.showPlayers) return 'players';
    return '';
  }

  /** True only for panels drawn by this class (the creator has its own
   *  full-screen state and input capture). */
  get modalOpen(): boolean {
    return !this.creatorOpen && this.panelId !== '';
  }

  /** Touch shell mode: panels win, then dialogue, then the world. */
  get shellMode(): TouchPanelMode {
    const panel = this.panelId;
    if (panel) return panel;
    if (this.talking) return this.talkChoices ? 'talk-choice' : 'talk-line';
    return '';
  }

  /** Pushes the current shell state to the DOM when it actually changes. */
  syncShell(force = false): void {
    const mode = this.shellMode;
    if (!force && mode === this.shellApplied) return;
    this.shellApplied = mode;
    syncTouchShell(mode);
  }

  private srSay(text: string): void {
    const el = this.srEl ?? (this.srEl = document.getElementById('sr-status'));
    if (!el) return;
    // Clearing first makes repeated messages announce again in live regions.
    el.textContent = '';
    window.setTimeout(() => { el.textContent = text; }, 20);
  }

  private announcePanel(panel: TouchPanelMode): void {
    const copy: Record<string, string> = {
      help: 'Bantuan dibuka. Tekan H atau Escape untuk menutup.',
      orders: 'Pesanan warga dibuka. Tekan 1, 2, atau 3 untuk menyetor. Escape untuk menutup.',
      log: 'Catatan tangkapan dibuka. Tekan A D untuk halaman, W S untuk memilih, E untuk melihat, Escape untuk menutup.',
      inspect: 'Detail ikan dibuka. Tekan E atau Escape untuk kembali ke jurnal.',
      map: 'Peta dunia dibuka. Tekan K atau Escape untuk menutup.',
      board: 'Papan komunitas dibuka. Tekan B atau Escape untuk menutup.',
      valley: 'Pemulihan Lembah dibuka. Tekan 1, 2, atau 3 untuk menyumbang. Escape untuk menutup.',
      players: 'Daftar pemain dibuka. Tekan P atau Escape untuk menutup.',
      reading: 'Catatan sejarah dibuka. Tekan E atau Escape untuk menutup.',
    };
    if (copy[panel]) this.srSay(copy[panel]);
  }

  private closeAllPanels(): void {
    this.showHelp = false;
    this.showPlayers = false;
    this.showMap = false;
    this.showOrders = false;
    this.showLog = false;
    this.inspecting = false;
    this.showBoard = false;
    this.showValley = false;
    this.reading = null;
  }

  private setPanelFlag(panel: UiPanel, on: boolean): void {
    if (panel === 'help') this.showHelp = on;
    else if (panel === 'log') this.showLog = on;
    else if (panel === 'orders') this.showOrders = on;
    else if (panel === 'board') this.showBoard = on;
    else if (panel === 'valley') this.showValley = on;
    else if (panel === 'map') this.showMap = on;
    else if (panel === 'players') this.showPlayers = on;
  }

  private afterPanelChange(was: TouchPanelMode): void {
    if (!this.creatorOpen) this.input.capture(this.modalOpen || this.chatOpen);
    const wasModal = was !== '' && was !== 'creator' && was !== 'talk-choice' && was !== 'talk-line';
    if (!wasModal && this.modalOpen) this.onModalChange?.(true);
    else if (wasModal && !this.modalOpen) this.onModalChange?.(false);
    this.syncShell(true);
    const now = this.panelId;
    if (now !== was) {
      if (now) {
        this.announcePanel(now);
        this.hooks.onUiSound?.('open');
      } else {
        this.srSay('Panel ditutup.');
        this.hooks.onUiSound?.('close');
      }
    }
  }

  /** Opens one panel, closing any other. */
  togglePanel(panel: UiPanel): void {
    if (this.creatorOpen || this.chatOpen) return;
    const was = this.panelId;
    const same = panel === 'log' ? this.showLog : was === panel;
    this.closeAllPanels();
    if (!same) {
      this.setPanelFlag(panel, true);
      if (panel === 'log') {
        this.logPage = 0;
        this.logSel = 0;
      }
    }
    this.afterPanelChange(was);
  }

  /** Opens a found lore fragment. Reading is modal like any other panel. */
  openReading(fragment: LoreFragment): void {
    if (this.creatorOpen || this.chatOpen) return;
    const was = this.panelId;
    this.closeAllPanels();
    this.reading = fragment;
    this.afterPanelChange(was);
  }

  /** Opens or closes the species sheet without dropping back to the world. */
  toggleInspect(): void {
    if (!this.showLog || this.creatorOpen) return;
    this.inspecting = !this.inspecting;
    if (this.inspecting) this.inspectT = 0;
    this.hooks.onUiSound?.('move');
    this.syncShell(true);
    this.srSay(this.inspecting
      ? 'Detail ikan dibuka. Tekan E atau Escape untuk kembali ke jurnal.'
      : 'Kembali ke catatan tangkapan.');
  }

  closePanels(): void {
    if (!this.panelId) return;
    const was = this.panelId;
    this.closeAllPanels();
    this.afterPanelChange(was);
  }

  private moveLogSel(delta: number): void {
    const per = Ui.LOG_PER_PAGE;
    const before = this.logSel;
    this.logSel = ((this.logSel + delta) % per + per) % per;
    if (this.logSel !== before) this.hooks.onUiSound?.('move');
  }

  private onKey(e: KeyboardEvent): void {
    // The creator is a full-screen screen with its own key handling.
    if (this.creatorOpen) return;

    if (this.chatOpen) {
      e.preventDefault();
      if (e.key === 'Escape') {
        this.closeChat();
      } else if (e.key === 'Enter') {
        const text = this.chatText.trim();
        if (text) this.onSend(text);
        this.closeChat();
      } else if (e.key === 'Backspace') {
        this.chatText = this.chatText.slice(0, -1);
      } else if (e.key.length === 1 && this.chatText.length < MAX_CHAT_LEN) {
        this.chatText += e.key;
      }
      return;
    }

    if (e.repeat) return;
    const k = e.key.toLowerCase();

    // While a panel is open it owns navigation. Escape peels one layer:
    // the species sheet first, then the journal itself.
    if (this.modalOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.showLog && this.inspecting) this.toggleInspect();
        else this.closePanels();
        return;
      }
      if (this.showLog && k === 'e') {
        e.preventDefault();
        this.toggleInspect();
        return;
      }
      if (this.reading && k === 'e') {
        e.preventDefault();
        this.closePanels();
        return;
      }
      if (this.showOrders && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        this.hooks.onSubmitOrder?.(Number(e.key) - 1);
        return;
      }
      if (this.showValley && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        const amounts = [100, 500, 2000];
        this.hooks.onDonateValley?.(amounts[Number(e.key) - 1] ?? 100);
        return;
      }
      if (this.showLog && !this.inspecting) {
        if (k === 'a' || e.key === 'ArrowLeft') {
          e.preventDefault();
          this.logPage--;
          return;
        }
        if (k === 'd' || e.key === 'ArrowRight') {
          e.preventDefault();
          this.logPage++;
          return;
        }
        if (k === 'w' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.moveLogSel(-1);
          return;
        }
        if (k === 's' || e.key === 'ArrowDown') {
          e.preventDefault();
          this.moveLogSel(1);
          return;
        }
      }
    }

    // Panel shortcuts. Another panel's key switches straight to it; pressing
    // the same key again closes it. J always restarts at page one.
    if (k === 'h') { e.preventDefault(); this.togglePanel('help'); return; }
    if (k === 'j') { e.preventDefault(); this.togglePanel('log'); return; }
    if (k === 'o') { e.preventDefault(); this.togglePanel('orders'); return; }
    if (k === 'b') { e.preventDefault(); this.togglePanel('board'); return; }
    if (k === 'l') { e.preventDefault(); this.togglePanel('valley'); return; }
    if (k === 'k') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.togglePanel('map');
      return;
    }
    if (k === 'p') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.togglePanel('players');
      return;
    }
    if (this.modalOpen) return;

    if (k === 'c') {
      e.preventDefault();
      void this.copyInvite();
      return;
    }
    if (e.key === 'Enter') {
      this.chatOpen = true;
      this.chatText = '';
      this.input.capture(true);
      e.preventDefault();
    }
  }

  /** Copy the exact room URL. A keyboard gesture keeps the Clipboard API
   * permission model happy without introducing a DOM button into pixel UI. */
  private async copyInvite(): Promise<void> {
    const url = `${location.origin}${location.pathname}${location.hash}`;
    try {
      await navigator.clipboard.writeText(url);
      this.say('link room disalin');
    } catch {
      this.say('gagal salin link room');
    }
  }

  private closeChat(): void {
    this.chatOpen = false;
    this.chatText = '';
    if (!this.creatorOpen) this.input.capture(this.modalOpen);
  }

  push(item: FeedItem): void {
    this.lines.push({ item, age: 0 });
    if (this.lines.length > 12) this.lines.shift();
  }

  say(text: string): void {
    this.toast = text;
    this.toastT = 2.4;
    this.srSay(text);
  }

  private place = '';
  private placeSub = '';
  private placeT = 0;

  /** Announces arriving somewhere. Fades in, holds, fades out — the only
   *  thing telling the player the world has named regions at all. */
  showPlace(label: string, blurb: string): void {
    this.place = label;
    this.placeSub = blurb;
    this.placeT = 4.2;
  }

  private placeLines(): string[] {
    return this.placeSub ? wrapText(this.placeSub, 190) : [];
  }

  private drawPlace(d: Draw): void {
    const t = this.placeT;
    const a = Math.min(1, Math.min((4.2 - t) * 3, t * 1.4));
    if (a <= 0) return;
    const y = 40;
    const lines = this.placeLines();
    const w = Math.max(textWidth(this.place), 40, ...lines.map((l) => textWidth(l)));
    // Busy cobble and dark neon signs swallowed the bare shadowed text. A
    // translucent plate keeps the region card readable in every district.
    d.rect(Math.round(view.w / 2 - w / 2 - 8), y - 5, w + 16, 14 + lines.length * LINE_H + 2,
      C.InkDeep, a * 0.62);
    d.textCentered(this.place, view.w / 2, y, C.Lantern, C.InkDeep, a);
    d.rect(view.w / 2 - (w + 16) / 2, y + 9, w + 16, 1, C.Amber, a * 0.6);
    for (let i = 0; i < lines.length; i++) {
      d.textCentered(lines[i], view.w / 2, y + 14 + i * LINE_H, C.Pale, C.InkDeep, a * 0.95);
    }
  }

  update(dt: number): void {
    this.inspectT = this.inspecting ? this.inspectT + dt : 0;
    for (const l of this.lines) l.age += dt;
    while (this.lines.length && this.lines[0].age > FEED_HOLD + FEED_FADE) this.lines.shift();
    this.helpT = Math.max(0, this.helpT - dt);
    this.toastT = Math.max(0, this.toastT - dt);
    this.placeT = Math.max(0, this.placeT - dt);
  }

  /** Top edge for a panel, leaving room for the phone's contextual bar when
   *  it is visible. Falls back to a 4px inset on very short viewports. */
  private topFor(h: number): number {
    const reserve = touchPanelBarGamePx(view.w);
    return Math.max(4, Math.round((view.h - reserve - h) / 2));
  }

  private toastPlan(guideVisible: boolean): { y: number; lines: string[]; w: number; h: number } {
    let lines: string[];
    let y = 4;
    if (this.modalOpen) {
      // Inside a panel the corner HUD is already dimmed by the scrim, so the
      // toast can use the full width and stay a single line.
      const msg = textWidth(this.toast) > view.w - 22 ? clipTo(this.toast, view.w - 22) : this.toast;
      lines = [msg];
    } else {
      // In the world keep clear of the clock (left) and purse (right); long
      // feedback wraps to a second row instead of covering either corner.
      const maxTextW = Math.max(120, view.w - 140);
      lines = wrapText(this.toast, maxTextW);
      if (lines.length > 2) {
        lines = lines.slice(0, 2);
        let tail = lines[1];
        while (tail.length > 1 && textWidth(`${tail}...`) > maxTextW) tail = tail.slice(0, -1);
        lines[1] = `${tail}...`;
      }
      if (guideVisible && lines.length === 1) y = 20;
    }
    const w = Math.min(view.w - 8, Math.max(...lines.map((l) => textWidth(l))) + 14);
    const h = 12 + (lines.length - 1) * LINE_H;
    return { y, lines, w, h };
  }

  private drawToast(d: Draw, plan: { y: number; lines: string[]; w: number; h: number }): void {
    const a = Math.min(1, this.toastT * 2);
    const x = Math.round(view.w / 2 - plan.w / 2);
    d.panel(x, plan.y, plan.w, plan.h, 0.96 * a, C.Amber);
    for (let i = 0; i < plan.lines.length; i++) {
      d.textCentered(plan.lines[i], view.w / 2, plan.y + 2 + i * LINE_H, C.Lantern, C.InkDeep, Math.min(1, a + 0.08));
    }
  }

  draw(d: Draw, ctx: HudCtx): void {
    const touch = isTouch();
    this.syncShell();

    // --- base HUD
    this.drawClock(d, ctx);
    this.drawPurse(d, ctx);
    this.drawRoom(d, ctx);
    if (this.placeT > 0 && !this.modalOpen) this.drawPlace(d);
    this.drawFeed(d);

    // The guide is world guidance, not part of a modal screen or a villager
    // conversation. A two-line toast borrows its row for a moment so the two
    // never overlap.
    const guideWanted = Boolean(ctx.guide) && !this.modalOpen && !this.chatOpen && !this.talking;
    const toast = this.toastT > 0 ? this.toastPlan(guideWanted) : null;
    const guideDrawn = guideWanted && !(toast && toast.lines.length > 1);
    if (guideDrawn && ctx.guide) this.drawGuide(d, ctx.guide);
    else if (ctx.lampion && !toast && guideWanted) this.drawLampionBanner(d);

    // --- modal stack. One scrim separates every panel from the live world
    // and HUD behind it; the inspect sheet adds a second scrim so journal
    // text cannot bleed through its rows.
    if (this.modalOpen) d.rect(0, 0, view.w, view.h, C.InkDeep, 0.66);
    if (this.showHelp) this.drawHelpPanel(d);
    if (this.showLog) this.drawLogPanel(d, ctx);
    if (this.showLog && this.inspecting) {
      d.rect(0, 0, view.w, view.h, C.InkDeep, 0.6);
      this.drawInspect(d, ctx);
    }
    if (this.showBoard) this.drawBoardPanel(d, ctx);
    if (this.showOrders) this.drawOrdersPanel(d, ctx);
    if (this.showValley) this.drawValleyPanel(d, ctx);
    if (this.reading) this.drawLorePanel(d);
    if (this.showMap) drawWorldMapPanel(d, { top: this.topFor(160), touch });
    if (this.showPlayers) this.drawPlayersPanel(d, ctx);

    // Toasts belong above panels: an order handed in from the orders panel
    // has to be readable immediately, and a top slot also clears dialogues.
    if (toast) this.drawToast(d, toast);

    // The keyboard strip is desktop-only and never competes with a panel,
    // a fight, or a conversation.
    if (this.helpT > 0 && !touch && !this.chatOpen && !this.talking && !this.reeling
      && !this.fishingBusy && !this.modalOpen) {
      this.drawHelpHint(d);
    }
    if (this.chatOpen) this.drawChatInput(d);
  }

  showLog = false;
  /** Which page of the catch journal is open. */
  logPage = 0;
  /** Cursor within the page, 0..32. */
  logSel = 0;
  /** True while the species detail sheet is up. */
  inspecting = false;
  showBoard = false;

  /** The fragment currently being read, if any. */
  reading: LoreFragment | null = null;
  /** How many of the world's fragments have been found. */
  loreRead = 0;
  loreTotal = 0;

  /** A found piece of the valley's history. Deliberately plain: a page, a
   *  heading, and a line telling you how much of the story is still out
   *  there somewhere. */
  private drawLorePanel(d: Draw): void {
    const f = this.reading;
    if (!f) return;
    const w = 230;
    const h = 34 + f.body.length * LINE_H;
    const x = Math.round(view.w / 2 - w / 2);
    const y = this.topFor(h);
    const accent = f.form === 'terminal' ? C.NeonMint
      : f.form === 'runestone' ? C.Arcane
      : f.form === 'plaque' ? C.Gold
      : C.Amber;

    d.panel(x, y, w, h, 1, accent);
    d.text(f.title, x + 8, y + 6, accent);
    d.rect(x + 6, y + 16, w - 12, 1, C.Slate, 0.6);

    const body = f.form === 'terminal' ? C.NeonMint : C.Pale;
    for (let i = 0; i < f.body.length; i++) {
      d.text(f.body[i], x + 8, y + 21 + i * LINE_H, body, 0.95);
    }

    const count = `${this.loreRead}/${this.loreTotal}`;
    d.text(count, x + w - textWidth(count) - 8, y + 6, C.Mist, 0.8);
    d.textCentered(isTouch() ? 'tutup lewat tombol bawah' : 'e / esc tutup',
      view.w / 2, y + h - 10, C.Mist, C.InkDeep, 0.7);
  }

  /** The people actually connected right now. Kept separate from the
   * community board because a newcomer should appear here before catching
   * their first fish. */
  private drawPlayersPanel(d: Draw, ctx: HudCtx): void {
    const touch = isTouch();
    const visible = this.roomPlayers.slice(0, 8);
    const extra = Math.max(0, this.roomPlayers.length - visible.length);
    let widest = textWidth('PEMAIN DI ROOM');
    for (const p of visible) {
      const label = p.mine ? `${p.name} (kamu)` : p.name;
      widest = Math.max(widest, textWidth(label) + 18);
    }
    const w = Math.min(236, view.w - 12, Math.max(160, widest + 24));
    const x = Math.round((view.w - w) / 2);
    const rows = visible.length === 0 ? 2 : visible.length + (extra > 0 ? 1 : 0);
    const h = 40 + rows * 10 + 10;
    const y = this.topFor(h);

    d.panel(x, y, w, h, 1, C.GrassLt);
    d.text('PEMAIN DI ROOM', x + 8, y + 6, C.GrassLt);
    const count = `${this.roomPlayers.length} pemain`;
    d.text(count, x + w - textWidth(count) - 8, y + 6, C.Mist, 0.85);
    d.rect(x + 6, y + 16, w - 12, 1, C.Slate, 0.6);

    if (visible.length === 0) {
      const empty = ctx.status === 'connecting' ? 'lagi nyambung...' : 'belum ada yang online';
      const sub = touch ? 'bagikan link lewat UNDANG di MENU' : 'bagikan link room pakai C';
      d.textCentered(empty, view.w / 2, y + 21, C.Pale, C.InkDeep, 0.9);
      d.textCentered(clipTo(sub, w - 16), view.w / 2, y + 31, C.Mist, C.InkDeep, 0.75);
    } else {
      for (let i = 0; i < visible.length; i++) {
        const p = visible[i];
        const ry = y + 21 + i * 10;
        const label = p.mine ? `${p.name} (kamu)` : p.name;
        if (p.mine) d.rect(x + 5, ry - 1, w - 10, 9, C.Amber, 0.14);
        d.rect(x + 7, ry + 1, 4, 5, lookColour(p.hue));
        d.rect(x + 14, ry + 2, 3, 3, C.Grass);
        d.text(clipTo(label, w - 28), x + 21, ry, p.mine ? C.Lantern : C.Pale, 0.95);
      }
      if (extra > 0) {
        d.text(`+${extra} pemain lain`, x + 21, y + 21 + visible.length * 10, C.Mist, 0.8);
      }
    }

    const footer = touch ? 'tutup lewat tombol bawah' : 'p / esc tutup';
    d.textCentered(footer, view.w / 2, y + h - 10, C.Mist, C.InkDeep, 0.72);
  }

  /** The community board: everyone in the room, ranked by how much of the
   *  lake they have actually seen rather than by how long they idled. */
  private drawBoardPanel(d: Draw, ctx: HudCtx): void {
    const touch = isTouch();
    const w = Math.min(236, view.w - 12);
    const h = 148;
    const x = Math.round((view.w - w) / 2);
    const y = this.topFor(h);
    d.panel(x, y, w, h, 1, C.Amber);
    d.text('PAPAN KOMUNITAS', x + 8, y + 6, C.Lantern);
    const roomLabel = clipTo(ctx.room, Math.max(24, w - textWidth('PAPAN KOMUNITAS') - 24));
    d.text(roomLabel, x + w - textWidth(roomLabel) - 8, y + 6, C.Mist, 0.85);

    d.rect(x + 6, y + 17, w - 12, 1, C.Slate, 0.6);
    d.text('nama', x + 8, y + 20, C.Mist, 0.75);
    d.text('jenis', x + 108, y + 20, C.Mist, 0.75);
    d.text('rekor', x + 150, y + 20, C.Mist, 0.75);

    if (ctx.board.length === 0) {
      d.textCentered('belum ada yang dapat apa-apa', view.w / 2, y + 44, C.Pale, C.InkDeep, 0.85);
      d.textCentered('lempar kail dulu, nanti muncul di sini', view.w / 2, y + 56, C.Mist, C.InkDeep, 0.75);
    }

    for (let i = 0; i < Math.min(9, ctx.board.length); i++) {
      const e = ctx.board[i];
      const ry = y + 32 + i * 11;
      const mine = e.name === ctx.myName;
      if (mine) d.rect(x + 5, ry - 2, w - 10, 10, C.Slate, 0.35);
      d.text(`${i + 1}`, x + 8, ry, i === 0 ? C.Lantern : C.Mist, 0.9);
      d.rect(x + 20, ry + 1, 4, 5, lookColour(e.hue));
      d.text(clipTo(e.name, 78), x + 28, ry, mine ? C.Lantern : C.White, 0.95);
      d.text(`${e.species}`, x + 112, ry, C.GrassLt, 0.9);
      d.text(e.bestCm > 0 ? clipTo(`${e.bestSpecies} ${e.bestCm}`, 70) : '-', x + 150, ry, C.Amber, 0.9);
      if (e.online) d.rect(x + w - 12, ry + 2, 3, 3, C.Grass);
    }

    const footer = touch
      ? 'tutup lewat tombol bawah'
      : `lembah ${ctx.valley.points}/${VALLEY_MAX_POINTS} poin · l buka · b / esc tutup`;
    d.textCentered(footer, view.w / 2, y + h - 10, C.Mist, C.InkDeep, 0.72);
  }

  /** The catch log: every species, greyed out until you have landed one.
   *  Rows are laid out in two columns so the whole roster fits one screen. */
  /** How many rows a journal page holds. Shared by the drawing and by the
   *  cursor, so the two can never disagree about where the page ends. */
  static readonly LOG_COLS = 3;
  static readonly LOG_ROWS = 11;
  static get LOG_PER_PAGE(): number { return Ui.LOG_COLS * Ui.LOG_ROWS; }

  /** Which species the journal cursor is on right now. */
  selectedSpecies(): (typeof SPECIES)[number] | null {
    const i = this.logPage * Ui.LOG_PER_PAGE + this.logSel;
    return SPECIES[i] ?? null;
  }

  /** The species sheet.
   *
   *  The journal answers "have I caught this"; it cannot answer "what is
   *  it, where does it live, and how big do they get" — which is the
   *  question anybody keeping a list actually has. So E on a row opens the
   *  fish at size, at the best grade you have ever landed it at, with the
   *  numbers that decide where you should go looking for a better one.
   *
   *  Nothing here is revealed for a species you have never caught. A
   *  reference book that tells you the answers before you find them is a
   *  spoiler, not a journal. */
  private drawInspect(d: Draw, ctx: HudCtx): void {
    const sp = this.selectedSpecies();
    if (!sp) return;
    const e = ctx.farm.log[sp.id];
    const card = e && ctx.cardBook ? ctx.cardBook.best(sp.id) : undefined;
    // Two columns with a hard divide between them. The first pass let the
    // blurb run under the whole panel width and it landed straight across
    // the bite-time bars — the two halves have to own their own space.
    const touch = isTouch();
    // Buku Kartu adds a slim third column on the right when there is a saved
    // card and enough room. The original columns keep their exact width; on
    // very narrow viewports the old 224px sheet is kept unchanged.
    const wide = Boolean(card) && view.w >= 280;
    const w = wide ? Math.min(304, view.w - 8) : 224;
    const h = touch ? 168 : 180;
    const x = Math.round(view.w / 2 - w / 2);
    const y = this.topFor(h);
    // The two original columns keep their 224px sheet's inner right edge even
    // when Buku Kartu widens the panel, so stat values never slide into the
    // new third column.
    const RIGHT_EDGE = x + 224 - 8;
    const tier = e ? (e.bestGrade ?? 0) : 0;
    const grade = GRADES[Math.min(GRADES.length - 1, Math.max(0, tier))];
    const accent = e ? grade.colour : C.Slate;
    const LEFT = x + 8;
    const RIGHT = x + 110;

    d.panel(x, y, w, h, 1, accent);

    if (!e) {
      d.text('BELUM PERNAH KETANGKAP', LEFT, y + 8, C.Mist);
      d.textCentered('?', view.w / 2, y + 56, C.Mist, C.InkDeep, 0.9);
      d.textCentered(
        'catat sendiri, jangan dikasih tau',
        view.w / 2, y + 78, C.Mist, C.InkDeep, 0.8,
      );
      if (!touch) d.textCentered('e / esc tutup', view.w / 2, y + h - 10, C.Mist, C.InkDeep, 0.7);
      return;
    }

    d.text(sp.label, LEFT, y + 7, C.White);
    d.text(grade.label.toLowerCase(), RIGHT_EDGE - textWidth(grade.label), y + 7, accent, 0.95);
    d.rect(x + 6, y + 17, w - 12, 1, C.Slate, 0.6);
    d.rect(RIGHT - 8, y + 20, 1, h - 32, C.Slate, 0.35);
    if (wide) d.rect(x + 216, y + 20, 1, h - 32, C.Slate, 0.35);

    // --- left: the fish, swimming, at the best grade you have landed it
    // at. A still sprite in a reference panel reads as a diagram; the same
    // bob the catch card uses reads as an animal.
    const t = this.inspectT;
    const bob = Math.sin(t * 2.4) * 1.5;
    const sway = Math.sin(t * 2.4 - 0.7) * 1.0;
    if (grade.glow > 0) {
      const gs = grade.glow > 32 ? 64 : 32;
      d.sprite(`glow${gs}`, LEFT + 40 - gs / 2, y + 40 - gs / 2, {
        tint: col01(accent), alpha: 0.26 + tier * 0.05, blend: Blend.Add,
      });
    }
    d.sprite(`fishg${tier}_${sp.id}`, LEFT + 20 + sway, y + 29 + bob, { alpha: 1 });

    // --- left: the grade ladder, with the ones you have landed lit.
    d.text('grade kamu', LEFT, y + 60, C.Mist, 0.8);
    for (let i = 0; i < GRADES.length; i++) {
      const gx = LEFT + i * 14;
      const got = i <= tier;
      d.rect(gx, y + 71, 12, 7, GRADES[i].colour, got ? 1 : 0.18);
      if (got) d.rect(gx, y + 71, 12, 1, C.White, 0.5);
    }

    // --- left: what it is. Two lines, inside the left column's width.
    const lines = wrapText(sp.blurb, 92);
    for (let i = 0; i < Math.min(2, lines.length); i++) {
      d.text(lines[i], LEFT, y + 88 + i * LINE_H, C.Mist, 0.85);
    }

    // Learned hunting notes. These are computed from the exact systems used
    // by the roll, so the journal is a field notebook rather than flavour text.
    const style = styleFor(sp);
    let bestSpot: Spot | null = null;
    let bestMul = 1;
    for (const spot of ctx.spots) {
      const mul = spot.mult[sp.id] ?? 1;
      if (mul > bestMul) {
        bestMul = mul;
        bestSpot = spot;
      }
    }

    let bestBait = BAITS[0];
    let bestBaitMul = -Infinity;
    for (const bait of BAITS) {
      const mul = baitWeight(bait.id, sp.value, sp.fight, sp.maxCm, style.id);
      if (mul > bestBaitMul) {
        bestBaitMul = mul;
        bestBait = bait;
      }
    }

    d.text(`gaya: ${style.label}`, LEFT, y + 109, C.Pale, 0.88);
    const habitat = bestSpot ? bestSpot.label : 'air terbuka';
    d.text(`cari: ${clipTo(habitat, 67)}`, LEFT, y + 120, C.GrassLt, 0.88);
    d.text(`umpan: ${clipTo(bestBait.label, 61)}`, LEFT, y + 131, C.Amber, 0.88);

    // Weather notes unlock through repetition, not spoilers. The multiplier
    // comes from fishing.ts itself, so this notebook always describes the same
    // rain response the species roll actually uses.
    let weatherNote = 'belum terbaca';
    if (e.count >= 3 && ctx.spots.length > 0) {
      let drizzleMul = -Infinity;
      let heavyMul = -Infinity;
      for (const spot of ctx.spots) {
        drizzleMul = Math.max(drizzleMul, weatherWeightForSpecies(sp, spot, 0.45));
        heavyMul = Math.max(heavyMul, weatherWeightForSpecies(sp, spot, 0.82));
      }
      weatherNote = heavyMul >= 1.17 ? 'hujan: aktif'
        : drizzleMul >= 1.10 ? 'gerimis: aktif'
          : heavyMul < 0.99 ? 'deras: turun' : 'hujan: netral';
    }
    d.text(clipTo(`cuaca: ${weatherNote}`, 92), LEFT, y + 142, C.WaterBr, 0.84);

    const mouth = mouthTypeForSpecies(sp);
    const hookAdvice = mouth === 'lunak' || sp.maxCm <= 30
      ? 'kecil'
      : mouth === 'keras' || sp.maxCm >= 55 ? 'besar' : 'sedang';
    d.text(clipTo(`${mouth} · kail ${hookAdvice}`, 92), LEFT, y + 153, C.Pale, 0.84);

    // --- right: the numbers that say where to go looking for a bigger one.
    let ry = y + 24;
    const row = (k: string, v: string, col: C): void => {
      d.text(k, RIGHT, ry, C.Mist, 0.8);
      d.text(v, RIGHT_EDGE - textWidth(v), ry, col, 0.95);
      ry += 11;
    };
    row('rekor kamu', `${e.best} cm`, C.Amber);
    row('ukuran jenis', `${sp.minCm}-${sp.maxCm}`, C.Pale);
    row('sudah dapat', `${e.count}x`, C.Pale);
    row('harga dasar', `${sp.value}`, C.Lantern);
    row('perlawanan', fightWord(sp.fight), C.Pale);

    const reserve = sp.maxCm >= 65 && sp.fight >= 1.30 ? 'ada' : 'tidak';
    row('tenaga akhir', reserve, reserve === 'ada' ? C.Amber : C.Mist);
    const bestQuality = e.bestQuality ?? 0;
    const qualityLabel = bestQuality >= 2 ? 'mulus' : bestQuality >= 1 ? 'rapi' : 'kasar';
    row('landing terbaik', qualityLabel, bestQuality >= 2 ? C.Grass : C.Pale);
    row('landing mulus', `${e.cleanCount ?? 0}x`, C.GrassLt);

    // --- right: when it bites. Four bars beat four numbers — the shape of
    // the day is the actual answer to "when should I be out here".
    ry += 4;
    d.text('waktu gigit', RIGHT, ry, C.Mist, 0.8);
    ry += 11;
    const peak = Math.max(...sp.weight);
    const PH = ['pagi', 'siang', 'senja', 'malam'];
    for (let i = 0; i < 4; i++) {
      const by = ry + i * 10;
      d.text(PH[i], RIGHT, by, C.Pale, 0.85);
      const bx = RIGHT + 32;
      const bw = RIGHT_EDGE - bx;
      d.rect(bx, by + 1, bw, 5, C.Slate, 0.55);
      const fill = Math.round((sp.weight[i] / peak) * bw);
      const best = sp.weight[i] >= peak - 0.001;
      d.rect(bx, by + 1, fill, 5, best ? C.Lantern : C.Water, 0.95);
    }

    // --- third column: the best saved card for this species. Pure memory:
    // nickname, size, landing, grade, place, phase, weather and day.
    if (wide && card) {
      const cx = x + 224;
      const cw = x + w - 8 - cx;
      d.text('BUKU KARTU', cx, y + 24, C.Mist, 0.8);
      let cy = y + 35;
      for (const line of wrapText(card.epithet, cw).slice(0, 2)) {
        d.text(line, cx, cy, C.Lemon, 0.98);
        cy += LINE_H;
      }
      cy += 2;
      d.text(clipTo(`${card.cm} cm, ${card.quality}`, cw), cx, cy, C.Amber, 0.95);
      cy += 10;
      const cg = GRADES[Math.min(GRADES.length - 1, Math.max(0, card.gradeTier))];
      d.text(clipTo(cg.label.toLowerCase(), cw), cx, cy, cg.colour, 0.95);
      cy += 10;
      for (const line of wrapText(placeWord(card.where), cw).slice(0, 2)) {
        d.text(line, cx, cy, C.GrassLt, 0.88);
        cy += LINE_H;
      }
      cy += 1;
      d.text(clipTo(`${card.phase}, ${weatherWord(card.rain)}`, cw), cx, cy, C.WaterBr, 0.9);
      cy += 10;
      d.text(clipTo(`hari ${card.day}, ${card.season}`, cw), cx, cy, C.Mist, 0.75);
    }

    if (!isTouch()) d.textCentered('e / esc tutup', view.w / 2, y + h - 10, C.Mist, C.InkDeep, 0.7);
  }

  /** Seconds the inspect sheet has been open, for its animation. */
  inspectT = 0;

  private drawLogPanel(d: Draw, ctx: HudCtx): void {
    // Paged, because the roster is eighty-six species and a single sheet
    // needed four hundred and seventy pixels of a hundred-and-fifty-pixel
    // panel. Three columns of eleven fits the box exactly; anything that
    // does not fit gets a page rather than being drawn off the bottom edge
    // where nobody can see it.
    const touch = isTouch();
    const w = Math.min(306, view.w - 8);
    const h = 156;
    const x = Math.round((view.w - w) / 2);
    const y = this.topFor(h);
    const ROWS = Ui.LOG_ROWS;
    const perPage = Ui.LOG_PER_PAGE;
    const pages = Math.max(1, Math.ceil(SPECIES.length / perPage));
    const page = ((this.logPage % pages) + pages) % pages;

    d.panel(x, y, w, h, 1, C.Amber);
    d.text('CATATAN TANGKAPAN', x + 8, y + 6, C.Lantern);

    // 80 fish + 6 treasures are tracked separately: a rusty can is a find,
    // not one of the eighty fish in the collection.
    const fishKnown = SPECIES.filter((s) => s.value >= 7 && (ctx.farm.log[s.id]?.count ?? 0) > 0).length;
    const fishTotal = SPECIES.filter((s) => s.value >= 7).length;
    const found = SPECIES.filter((s) => s.value < 7 && (ctx.farm.log[s.id]?.count ?? 0) > 0).length;
    const treasures = SPECIES.length - fishTotal;
    const label = `${fishKnown}/${fishTotal} ikan · ${found}/${treasures} temuan`;
    d.text(label, x + w - textWidth(label) - 8, y + 6, C.Pale, 0.85);

    const from = page * perPage;
    const to = Math.min(SPECIES.length, from + perPage);
    for (let i = from; i < to; i++) {
      const s = SPECIES[i];
      const k = i - from;
      const cx = x + 8 + Math.floor(k / ROWS) * 98;
      const cy = y + 18 + (k % ROWS) * 11;
      const e = ctx.farm.log[s.id];
      if (k === this.logSel) {
        d.rect(cx - 2, cy - 2, 94, 10, C.Amber, 0.22);
      }
      if (e) {
        d.sprite(`fish_${s.id}`, cx, cy - 2, { scale: 1, alpha: 1, dw: 14, dh: 8 });
        // Names are longer than they were and the columns are narrower;
        // clipping beats overlapping the next column.
        d.text(clipTo(s.label, 58), cx + 17, cy, C.White, 0.95);
        d.text(`${e.best}`, cx + 90 - textWidth(`${e.best}`), cy, C.Amber, 0.9);
      } else {
        d.rect(cx + 2, cy + 1, 10, 5, C.Slate, 0.42);
        d.text('- - -', cx + 17, cy, C.Mist, 0.45);
      }
    }

    const nav = touch
      ? (pages > 1
        ? `${page + 1}/${pages} · kiri/kanan halaman · atas/bawah pilih`
        : 'atas/bawah pilih · LIHAT detail')
      : pages > 1
        ? `< ${page + 1}/${pages} >   a d halaman   w s pilih   e lihat   j tutup`
        : 'w s pilih   e lihat   j tutup';
    d.textCentered(nav, view.w / 2, y + h - 10, touch ? C.Pale : C.Mist, C.InkDeep, 0.78);
  }

  private drawClock(d: Draw, ctx: HudCtx): void {
    // A 24h clock derived from the shared world time — the point is that
    // everyone in the room is looking at the same sky.
    const mins = Math.floor(ctx.time * 24 * 60);
    const hh = String(Math.floor(mins / 60)).padStart(2, '0');
    const mm = String(Math.floor(mins % 60)).padStart(2, '0');
    const label = `${hh}:${mm}`;

    const x = 4;
    const y = 4;
    // Taller than it was, for the calendar line. A world with a season needs
    // to say which one somewhere the player can find without asking.
    d.panel(x, y, 58, 30, 0.9, C.CyanSoft);
    d.text(label, x + 5, y + 3, C.White);
    d.text(ctx.phase, x + 5, y + 12, C.Amber, 0.9);
    d.text(`${ctx.season} ${ctx.seasonDay}`, x + 5, y + 21, C.Mist, 0.85);

    // A tiny sun/moon arc that mirrors the real one in the sky.
    const cx = x + 44;
    const cy = y + 14;
    const sx = cx + ctx.L.sunX * 8;
    const sy = cy - Math.max(-2, ctx.L.sunY * 9);
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      d.rect(cx - 8 + t * 16, cy - Math.sin(t * Math.PI) * 9, 1, 1, C.Slate, 0.5);
    }
    d.rect(sx - 1, sy - 1, 3, 3, ctx.L.night > 0.5 ? C.Pale : C.Lantern);
  }

  private drawPurse(d: Draw, ctx: HudCtx): void {
    const text = `${ctx.coins}`;
    const crop = ctx.farm.selectedCrop;
    const seeds = ctx.farm.seeds[crop] ?? 0;
    const seedText = `${CROP_INFO[crop].label}: ${seeds}`;
    const orderText = `PESANAN ${ctx.ordersDone}/${ctx.ordersTotal}`;
    // Both rows live inside the panel. The old seed line hung below a 21px
    // box at x+4 and ran off the right edge on every crop name; sizing the
    // box to the widest row keeps it on screen without clipping. A third
    // row carries the daily order counter so it is visible without opening
    // the panel.
    const w = Math.max(44, textWidth(text) + 30, textWidth(seedText) + 12, textWidth(orderText) + 12);
    const x = view.w - w - 4;
    const y = 4;
    d.panel(x, y, w, 39, 0.9, C.CyanSoft);
    d.rect(x + 5, y + 5, 5, 5, C.Lantern);
    d.rect(x + 6, y + 6, 2, 2, C.SunGlow);
    d.text(text, x + 14, y + 4, C.White);
    d.text(seedText, x + 5, y + 16, C.GrassLt, 0.8);
    d.text(orderText, x + 5, y + 27, ctx.ordersReady > 0 ? C.Amber : C.Mist, 0.85);

    const basket = ctx.farm.basketCount;
    if (basket > 0) {
      d.text(`${basket} di keranjang`, x - textWidth(`${basket} di keranjang`) - 6, y + 4, C.Mist, 0.85);
    }
  }

  /** The first-day guide sits at the top centre, between the clock and the
   *  purse. It is one line and never takes focus away from the world. */
  private drawGuide(d: Draw, guide: { index: number; total: number; text: string }): void {
    const line = `PANDUAN ${guide.index}/${guide.total} - ${guide.text}`;
    const w = Math.min(view.w - 8, textWidth(line) + 12);
    const x = Math.round(view.w / 2 - w / 2);
    const y = 4;
    d.panel(x, y, w, 13, 0.82, C.PinkGlow);
    d.textCentered(line, view.w / 2, y + 3, C.Lantern, C.InkDeep, 0.95);
  }

  /** Daily villager orders. Keys 1..3 hand in the matching row; the actual
   *  hand-in lives in main.ts because it touches the basket and coins. */
  private drawOrdersPanel(d: Draw, ctx: HudCtx): void {
    const touch = isTouch();
    const w = Math.min(300, view.w - 8);
    const h = 126;
    const x = Math.round((view.w - w) / 2);
    const y = this.topFor(h);
    d.panel(x, y, w, h, 1, C.Amber);
    d.text('PESANAN WARGA', x + 8, y + 6, C.Lantern);
    const count = `${ctx.ordersDone}/${ctx.ordersTotal}`;
    d.text(count, x + w - textWidth(count) - 8, y + 6, C.Pale, 0.85);
    if (ctx.lampion) {
      const tag = 'MALAM LAMPION';
      d.text(tag, x + w - textWidth(count) - textWidth(tag) - 16, y + 6, C.Amber, 0.85);
    } else if (ctx.title) {
      const t = clipTo(ctx.title, 96);
      d.text(t, x + 112, y + 6, C.Gold, 0.8);
    }
    d.rect(x + 6, y + 16, w - 12, 1, C.Slate, 0.6);

    if (ctx.orders.length === 0) {
      d.textCentered('memuat pesanan...', view.w / 2, y + 62, C.Mist, C.InkDeep, 0.8);
    }

    for (let i = 0; i < ctx.orders.length; i++) {
      const o = ctx.orders[i];
      const ry = y + 21 + i * 30;
      // Row card, slightly lit when it can be handed in right now.
      d.rect(x + 5, ry - 2, w - 10, 27, o.ready ? C.Amber : C.InkDeep, o.ready ? 0.16 : 0.34);
      const key = `[${i + 1}]`;
      d.text(key, x + 9, ry, o.done ? C.Slate : o.ready ? C.Lantern : C.Amber);
      const reward = `+${o.coins} koin · +${o.points} poin`;
      d.text(reward, x + w - textWidth(reward) - 9, ry, o.done ? C.Slate : C.Gold, 0.9);
      const nameWidth = Math.max(36, x + w - textWidth(reward) - 9 - (x + 28) - 6);
      const name = clipTo(o.npcName, nameWidth);
      d.text(name, x + 28, ry, o.done ? C.Mist : C.White, 0.95);
      const req = clipTo(o.request, w - 24);
      d.text(req, x + 12, ry + 10, o.done ? C.Slate : C.Pale, o.done ? 0.78 : 0.95);
      d.text(clipTo(o.status, w - 24), x + 12, ry + 19,
        o.done ? C.GrassLt : o.ready ? C.GrassLt : C.Mist, 0.88);
    }

    const footer = touch
      ? (ctx.lampion
        ? 'Lampion: koin x1,5, poin +5 · SETOR lewat tombol bawah'
        : 'SETOR 1/2/3 lewat tombol bawah · TUTUP buat kembali')
      : (ctx.lampion
        ? 'Lampion: koin x1,5, poin +5 · 1/2/3 setor · o / esc tutup'
        : '1/2/3 setor · poin ke Lembah · o / esc tutup');
    d.textCentered(footer, view.w / 2, y + h - 11, C.Mist, C.InkDeep, 0.78);
  }

  /** A small top-centre ribbon during Malam Lampion, in the same slot as the
   *  first-day guide once that has been dismissed. */
  private drawLampionBanner(d: Draw): void {
    const line = 'MALAM LAMPION · Ikan Lentera x3';
    const w = Math.min(view.w - 8, textWidth(line) + 14);
    const x = Math.round(view.w / 2 - w / 2);
    d.panel(x, 4, w, 13, 0.86, C.HotPink);
    d.textCentered(line, view.w / 2, 7, C.Lantern, C.InkDeep, 0.95);
  }

  /** Pemulihan Lembah: four shared stages, the next reward, top contributors
   *  and the three donation buttons. Keys 1..3 route through onDonateValley. */
  private drawValleyPanel(d: Draw, ctx: HudCtx): void {
    const touch = isTouch();
    const w = Math.min(300, view.w - 8);
    const h = 164;
    const x = Math.round(view.w / 2 - w / 2);
    const y = this.topFor(h);
    const points = ctx.valley.points;
    const tier = valleyTier(points);
    const next = nextValleyTier(points);
    const textX = x + 8;

    d.panel(x, y, w, h, 1, C.Amber);
    d.text('LEMBAH SENJA', textX, y + 6, C.Lantern);
    if (ctx.lampion) {
      d.textCentered('Malam Lampion', view.w / 2, y + 6, C.Amber, C.InkDeep, 0.95);
    }
    const score = `${points}/${VALLEY_MAX_POINTS} poin`;
    d.text(score, x + w - textWidth(score) - 8, y + 6, C.Pale, 0.9);
    d.rect(x + 6, y + 17, w - 12, 1, C.Slate, 0.6);

    for (const def of VALLEY_TIERS) {
      const reached = tier >= def.tier;
      const rowY = y + 21 + (def.tier - 1) * 17;
      const mark = reached ? 'OK' : '  ';
      d.rect(x + 7, rowY + 1, 12, 8, reached ? C.GrassDk : C.InkDeep, 0.85);
      d.textCentered(mark, x + 13, rowY + 2, reached ? C.White : C.Slate, C.InkDeep, 0.9);
      d.text(`${def.tier}. ${def.label}`, x + 23, rowY, reached ? C.GrassLt : C.White, 0.95);
      const need = reached ? 'tercapai' : `${def.points} poin`;
      d.text(need, x + w - textWidth(need) - 8, rowY, reached ? C.GrassLt : C.Amber, 0.85);
      d.text(clipTo(def.blurb, w - 36), x + 23, rowY + 8, reached ? C.Pale : C.Mist, 0.82);
    }
    d.rect(x + 6, y + 90, w - 12, 1, C.Slate, 0.6);

    const nextLine = next
      ? `Berikutnya: ${next.label} (${next.points} poin)`
      : 'Lembah Pulih - desa sudah kembali hidup.';
    d.text(nextLine, textX, y + 94, next ? C.Amber : C.GrassLt, 0.92);
    if (next) {
      const gap = next.points - points;
      const gapText = `${gap} poin lagi`;
      d.text(gapText, x + w - textWidth(gapText) - 8, y + 94, C.Pale, 0.85);
    }

    d.text('Penyumbang teratas', textX, y + 104, C.Mist, 0.8);
    const top = ctx.valley.contributors.slice(0, 3);
    if (top.length === 0) {
      d.text('belum ada - tekan 1 buat mulai merawat desa', textX, y + 113, C.Pale, 0.85);
    } else {
      for (let i = 0; i < top.length; i++) {
        const c = top[i];
        const cy = y + 113 + i * 9;
        const line = `${i + 1}. ${clipTo(c.name, 120)}  ${c.coins} koin  (+${c.points} poin)`;
        d.text(line, textX, cy, i === 0 ? C.White : C.Pale, 0.88);
      }
    }

    // Three quick donations. Disabled when the purse is short or the gift
    // would exceed the remaining points.
    const buttons: Array<[string, number]> = [['1', 100], ['2', 500], ['3', 2000]];
    let bx = textX;
    const by = y + 140;
    for (const [key, amount] of buttons) {
      const accepted = acceptedDonation(points, amount);
      const enabled = accepted > 0 && ctx.coins >= accepted;
      const label = amount >= 1000 ? '2.000' : `${amount}`;
      const txt = `[${key}] ${label} koin`;
      d.text(txt, bx, by, enabled ? C.Lantern : C.Slate, enabled ? 0.96 : 0.65);
      bx += textWidth(txt) + 8;
    }
    const footer = touch
      ? (ctx.lampion
        ? 'Malam Lampion aktif! 500+ konfirmasi · tombol bawah'
        : '500+ minta konfirmasi · pakai tombol bawah')
      : (ctx.lampion
        ? 'Malam Lampion aktif! 500+ minta konfirmasi · l / esc tutup'
        : '500+ minta konfirmasi · l / esc tutup');
    d.textCentered(footer, view.w / 2, y + h - 12, C.Mist, C.InkDeep, 0.7);
  }

  private drawRoom(d: Draw, ctx: HudCtx): void {
    // Fishing owns the bottom strip for its prompt, golden band and hearts;
    // the room status is secondary there and returns as soon as the reel ends.
    if (this.fishingBusy) return;
    const dot = ctx.status === 'online' ? C.Grass : ctx.status === 'connecting' ? C.Amber : C.Slate;
    if (isTouch()) {
      // The thumb clusters own the bottom corners on a phone. A compact room
      // pill in the clear centre-bottom strip keeps the room code readable
      // without stacking a second full-width row behind AKSI/LEMPAR.
      if (this.talking || this.reeling || this.fishingBusy) return;
      const label = ctx.status === 'online'
        ? `${ctx.room} · ${ctx.playerCount}`
        : ctx.status === 'connecting' ? 'nyambung...' : 'solo';
      const w = textWidth(label) + 15;
      const x = Math.round(view.w / 2 - w / 2);
      const y = view.h - 15;
      d.panel(x, y, w, 12, 0.78, C.CyanSoft);
      d.rect(x + 4, y + 4, 3, 3, dot);
      d.text(label, x + 10, y + 3, C.Pale, 0.92);
      return;
    }
    const label = ctx.status === 'online'
      ? `${ctx.room} · ${ctx.playerCount} · p pemain · c undang`
      : ctx.status === 'connecting' ? 'nyambung...' : 'sendirian';
    const w = textWidth(label) + 15;
    const x = 4;
    const y = view.h - 15;
    d.panel(x, y, w, 12, 0.85, C.CyanSoft);
    d.rect(x + 4, y + 4, 3, 3, dot);
    d.text(label, x + 10, y + 3, C.Pale, 0.9);
  }

  private drawFeed(d: Draw): void {
    const x = 4;
    // The clock panel ends at y=34. The feed starts below it, and below the
    // place banner whenever one is still on screen so the first seconds of
    // a session never stack two left-aligned messages on each other.
    let y = 38;
    if (!this.modalOpen && this.placeT > 0.02) y = 54 + this.placeLines().length * LINE_H;
    for (const l of this.lines) {
      const fade = l.age < FEED_HOLD ? 1 : Math.max(0, 1 - (l.age - FEED_HOLD) / FEED_FADE);
      if (fade <= 0) continue;
      const { item } = l;
      const who = item.who ? `${item.who}` : '';
      const body = item.tone === 'chat' ? item.text : item.text;
      const color = item.tone === 'catch' ? C.Lantern
        : item.tone === 'farm' ? C.GrassLt
        : item.tone === 'chat' ? C.White
        : C.Mist;

      const lines = wrapText(item.tone === 'chat' ? `${who}: ${body}` : `${who} ${body}`, 110);
      for (const line of lines) {
        d.textShadow(line, x, y, color, C.InkDeep, fade * 0.95);
        y += LINE_H;
      }
      y += 1;
    }
  }

  private drawChatInput(d: Draw): void {
    const y = view.h - 29;
    d.panel(2, y, view.w - 4, 13, 1, C.Amber);
    const caret = Math.floor(performance.now() / 400) % 2 === 0 ? '_' : ' ';
    const shown = this.chatText.slice(-46);
    d.text(`> ${shown}${caret}`, 6, y + 3, C.White);
  }

  private drawHelpHint(d: Draw): void {
    const a = Math.min(1, this.helpT / 2);
    d.textCentered(
      'wasd jalan · spasi mancing · e aksi · k peta · h bantuan',
      view.w / 2, view.h - 26, C.Pale, C.InkDeep, a * 0.9,
    );
  }

  private drawHelpPanel(d: Draw): void {
    const touch = isTouch();
    const rows = touch ? TOUCH_HELP_ROWS : HELP_ROWS;
    // Height follows the row count. On short desktop windows the rhythm
    // tightens so the whole card still fits above the bottom border.
    const compact = view.h < (touch ? 204 : 220);
    const w = Math.min(264, view.w - 8);
    const step = compact ? 8 : 10;
    const titleH = 18;
    const footerH = 15;
    const h = titleH + rows.length * step + footerH + 4;
    const x = Math.round((view.w - w) / 2);
    const y = this.topFor(h);
    d.panel(x, y, w, h, 1, C.Amber);
    d.text(touch ? 'CARA MAIN · SENTUH' : 'CARA MAIN', x + 8, y + 7, C.Lantern);
    const valueX = x + (touch ? 62 : 72);
    let ry = y + titleH;
    for (const [k, v] of rows) {
      if (k) d.text(k, x + 8, ry, C.Amber, compact ? 0.88 : 0.95);
      d.text(v, valueX, ry, k ? C.Pale : C.Mist, compact ? 0.88 : 0.95);
      ry += step;
    }
    d.text(
      touch ? 'semua tombol sentuh ada di layar' : 'kirim linknya ke teman, langsung satu room',
      x + 8, ry + 3, C.Mist, 0.82,
    );
  }
}
