/** First-day guide.
 *
 *  A small, non-blocking checklist for brand-new anglers: talk to somebody,
 *  catch a fish, sell it, buy a seed, plant and water it, and read one piece
 *  of the valley's history. One line sits under the HUD; nothing pauses the
 *  world and nothing is mandatory.
 *
 *  Returning players (a profile that already has catches) never see it and
 *  receive no retroactive reward. Step order is flexible: every event is
 *  recorded as it happens, so doing things out of order still counts. */

export interface GuideStep {
  id: string;
  /** Short Indonesian instruction shown in the HUD. */
  label: string;
}

export const GUIDE_STEPS: readonly GuideStep[] = [
  { id: 'sapa_warga', label: 'ngobrol dengan 1 warga' },
  { id: 'lepas_kail', label: 'lempar kail dan tangkap 1 ikan' },
  { id: 'jual_keranjang', label: 'jual hasil di keranjang desa' },
  { id: 'beli_bibit', label: 'beli 1 bibit di papan bibit' },
  { id: 'tanam_siram', label: 'tanam dan siram 1 petak' },
  { id: 'baca_prasasti', label: 'baca 1 catatan sejarah' },
];

export interface GuideState {
  done: string[];
  finished: boolean;
}

const KEY = 'senja.guide';

function fresh(): GuideState {
  return { done: [], finished: false };
}

export function loadGuide(): GuideState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<GuideState> | null;
    if (!raw) return fresh();
    const valid = new Set(GUIDE_STEPS.map((s) => s.id));
    const done = Array.isArray(raw.done)
      ? [...new Set(raw.done.filter((v): v is string => typeof v === 'string' && valid.has(v)))]
      : [];
    return { done, finished: raw.finished === true };
  } catch {
    return fresh();
  }
}

export function saveGuide(state: GuideState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* the checklist can simply start again next session */ }
}

/** The next step to show, or null when there is nothing left. */
export function guideStep(state: GuideState): GuideStep | null {
  if (state.finished) return null;
  return GUIDE_STEPS.find((s) => !state.done.includes(s.id)) ?? null;
}

export function guideIndex(state: GuideState): number {
  const step = guideStep(state);
  return step ? GUIDE_STEPS.findIndex((s) => s.id === step.id) + 1 : GUIDE_STEPS.length;
}

export interface GuideUpdate {
  state: GuideState;
  changed: boolean;
  finishedNow: boolean;
  next: GuideStep | null;
}

/** Records an event. Returns a new state object; callers save it only when
 *  `changed` is true. `finishedNow` is true exactly once, when the last
 *  outstanding step completes, so the reward cannot be paid twice. */
export function guideEvent(state: GuideState, id: string): GuideUpdate {
  if (state.finished || state.done.includes(id)) {
    return { state, changed: false, finishedNow: false, next: guideStep(state) };
  }
  if (!GUIDE_STEPS.some((s) => s.id === id)) {
    return { state, changed: false, finishedNow: false, next: guideStep(state) };
  }
  const done = [...state.done, id];
  const finished = GUIDE_STEPS.every((s) => done.includes(s.id));
  const nextState: GuideState = { done, finished };
  return {
    state: nextState,
    changed: true,
    finishedNow: finished && !state.finished,
    next: guideStep(nextState),
  };
}

/** Returning player: hide the guide without granting anything. */
export function skipGuideForVeteran(state: GuideState): GuideState {
  if (state.finished || state.done.length > 0) return state;
  return { done: GUIDE_STEPS.map((s) => s.id), finished: true };
}

/** True when a saved profile looks like someone who has already played. */
export function looksLikeVeteran(caught: number, logSize: number): boolean {
  return caught > 0 || logSize > 0;
}
