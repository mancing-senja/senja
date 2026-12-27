/** Boot and main loop. */

import {
  CROP_STAGES, DAY_LENGTH_S, DAY_START, FARM_TOTAL_PLOT_COUNT, HORIZON_Y,
  SKY_H, WORLD_H, WORLD_W,
} from '../shared/constants';
import { cropStageMs } from '../shared/crops';
import {
  VALLEY_TIERS, acceptedDonation, addValleyPoints, donateToValley, emptyValleyView,
  hasDermagaTerang, hasLapakRamai, hasLembahPulih, isLampionWindow,
  sanitizeValleyView, unlockedPlotCount, valleyTier, type ValleyView,
} from '../shared/progression';
import type { PlotState } from '../shared/protocol';

import { RenderTarget, createContext } from './engine/gl';
import { Input } from './engine/input';
import { DEFAULT_ZOOM_INDEX, ZOOM_STEPS, applyView, fitView, view } from './engine/view';
import { installTouchControls, syncCastButton } from './engine/touch';
import { buildAtlas } from './art/atlas';
import {
  SEASON_DAYS, dayOfSeason, seasonForDay, type Season,
} from './world/season';
import {
  advancePlotsWhileAway, loadWorld, safeDay, saveWorld,
} from './world/world-save';
import { CardBook } from './world/card-book';
import { loadHandDrawn } from './art/handdrawn';
import type { PixelCanvas } from './art/canvas';
import { LOOKS, LOOK_COUNT, type Look } from './art/character';
import { lookFromCode, randomCode } from './art/custom';
import { Creator } from './game/creator';
import { col01, C } from './art/palette';
import { Draw } from './render/draw';
import {
  Particles, collectLamps, drawFarTowers, drawGround, drawLampLight, drawNeonWash,
  drawPuddles, drawReflections, propRenderable,
  type Renderable,
} from './render/scene';
import { SkyWater } from './world/skywater';
import { Post } from './world/post';
import { lightingAt } from './world/lighting';
import { Tile, buildMap, isWater, tileAt } from './world/map';
import { buildInterior, type Interior } from './world/interior';
import {
  drawRoom, drawRoomLight, drawRoomVignette, furnitureRenderables, indoorAmbient,
} from './render/indoors';
import { DEFAULT_SPOT, spotAt } from './world/spots';
import { districtAt } from './world/districts';
import {
  LocalPlayer, beginActorLabels, drawActor, drawActorLabels, drawActorReflection, drawFishingLine, poseOf, canStand,
} from './game/player';
import { Fishing, phaseLabel, speciesById, type Catch } from './game/fishing';
import { Farm } from './game/farm';
import { Net } from './game/net';
import { Ui } from './game/ui';
import { Npc, nearestNpc, villagerDefs } from './game/npc';
import { setLocalNpcWorld } from './game/npc-schedule';
import { loadMinds, remember, saveMinds, witnessCatch } from './game/dialogue';
import { LORE, loadRead, saveRead } from './game/lore';
import { Audio, type Surface } from './game/audio';
import { installAudioPanel } from './game/audio-ui';
import {
  baitCount, cycleBait, cycleDrag, cycleHookSize, cycleRodAction,
  dragStats, gearCondition, grantBaitCasts, hookSizeStats, rodActionStats, selectedBait,
} from './game/shop';
import {
  ordersFor, quoteOrder, recordOrderClaim, settleOrder,
  syncOrderClaims, type OrderQuote, type OrderView,
} from './game/orders';
import { caughtFishSpecies, collectMilestones, currentTitle, loadMilestones } from './game/milestones';
import {
  GUIDE_STEPS, guideEvent, guideIndex, guideStep, loadGuide, looksLikeVeteran,
  saveGuide, skipGuideForVeteran, type GuideState,
} from './game/guide';

/** How much of the sprite shading the normal maps do. Under a half the
 *  effect is invisible; over about 0.75 the palette starts banding, because
 *  a continuous light curve has only so many palette steps to land on. */
const LIGHT_AMOUNT = 0.62;

const NAMES = ['Rian', 'Sari', 'Bayu', 'Nadia', 'Adit', 'Tari', 'Galih', 'Wulan', 'Dimas', 'Ayu'];

function playerName(): string {
  const saved = localStorage.getItem('senja.name');
  if (saved) return saved;
  const n = NAMES[Math.floor(Math.random() * NAMES.length)];
  localStorage.setItem('senja.name', n);
  return n;
}

/** The player's own appearance, as the packed code from `art/custom.ts`.
 *
 *  Kept separate from `senja.look`, which is the preset index and still what
 *  goes over the wire. Somebody who played before this existed keeps their
 *  preset until they open the creator, and somebody who opens the creator and
 *  backs out is unchanged. */
function playerFace(): number | null {
  const saved = localStorage.getItem('senja.face');
  if (saved === null) return null;
  const n = Number(saved);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

/** Which of the twelve preset looks this player wears when no custom face is
 *  saved. Stored, so you are the same person every time you come back; a
 *  damaged value falls back to a fresh preset instead of an invisible NaN. */
function playerLook(): number {
  const saved = localStorage.getItem('senja.look');
  const n = saved === null ? Number.NaN : Number(saved);
  if (Number.isFinite(n)) {
    const look = ((Math.floor(n) % LOOK_COUNT) + LOOK_COUNT) % LOOK_COUNT;
    return look;
  }
  const h = Math.floor(Math.random() * LOOK_COUNT);
  localStorage.setItem('senja.look', String(h));
  return h;
}

function boot(handDrawn: ReadonlyMap<string, PixelCanvas>): void {
  installTouchControls();
  const reduceMotion = typeof matchMedia === 'function'
    && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('game') as HTMLCanvasElement;
  const gl = createContext(canvas);

  // Restore the solo world before anything reads the clock: season depends on
  // the day, and villagers must start in the same phase the HUD shows.
  const savedWorld = loadWorld(localStorage);
  const legacyDay = safeDay(localStorage.getItem('senja.day'), 0);
  /** Whole in-game days elapsed. Drives seasons, dialogue and daily orders. */
  let dayCount = Math.max(legacyDay, savedWorld?.day ?? 0);
  localStorage.setItem('senja.day', String(dayCount));
  let time = savedWorld?.time ?? DAY_START;
  let rain = savedWorld?.rain ?? 0;
  let rainTarget = savedWorld?.rainTarget ?? 0;
  let nextWeather = savedWorld?.nextWeather ?? 70;
  setLocalNpcWorld({ day: dayCount, time, rain });

  let season: Season = seasonForDay(dayCount);
  // A saved custom appearance is baked into the slot above the presets, and
  // the player renders from that slot. No saved appearance means no extra
  // look and no extra pixels: the atlas is exactly what it was.
  let face = playerFace();
  const extraLooks = (): Look[] =>
    face === null ? [] : [lookFromCode(face, 'me')];
  const atlas = buildAtlas(handDrawn, season, extraLooks());
  const draw = new Draw(gl, atlas);
  const rt = new RenderTarget(gl, view.w, view.h);
  const skywater = new SkyWater(gl);
  const post = new Post(gl);

  const map = buildMap();
  const input = new Input(canvas);
  const audio = new Audio();
  const particles = new Particles();

  const name = playerName();
  const hue = playerLook();
  // The wire still carries the preset index — the protocol clamps it to
  // twelve — so remote players see a preset until that lands. Locally the
  // custom slot is used when there is one.
  const player = new LocalPlayer(name, face === null ? hue : LOOK_COUNT, map);
  const fishing = new Fishing();
  const farm = new Farm();
  const cardBook = new CardBook();
  // Coins, basket, seeds, harvest and journal survive reloads even without
  // a room server; the server profile still merges on top when present.
  player.caught = Math.max(player.caught, farm.savedCaught);
  /** The character creator. Opens on `G`, and unprompted the first time
   *  somebody arrives with no saved appearance — a game that hands you a
   *  random stranger and never mentions you can change it is a game where
   *  nobody knows they can. */
  const creator = new Creator(face ?? randomCode(), name, input);
  if (face === null) creator.show();
  const net = new Net(name, hue);

  const lm = map.landmarks;
  const npcs = villagerDefs({
    vx: lm.villageX, vy: lm.villageY,
    pierX: lm.pierX, pierTipY: lm.pierTipY,
    plotX: lm.plotX, plotY: lm.plotY,
    bayX: lm.bayX, bayY: lm.bayY,
    keepX: lm.keepX, keepY: lm.keepY,
    quayX: lm.quayX, quayY: lm.quayY,
    groveX: lm.groveX, groveY: lm.groveY,
  }).map((def, i) => new Npc(def, i + 1));
  // Villagers remember you across sessions. Walking back in after a week
  // and being greeted as a stranger is the thing this avoids.
  loadMinds(npcs.map((n) => n.mind));

  /** Which pieces of the valley's history have been found. */
  const loreRead = loadRead();
  /** First-day checklist and today's villager orders. Both are local and
   *  deterministic so they keep working when the room server is away. */
  let guide: GuideState = loadGuide();
  let dailyOrders: OrderView[] = [];
  let ordersKey = '';

  /** Pemulihan Lembah. Online the room server is authoritative; offline a
   *  per-room mirror in localStorage keeps solo progress between visits. */
  const valleyKey = `senja.valley.${(net.room || 'solo').trim().toLowerCase() || 'solo'}`;
  let offlineValley: ValleyView = loadOfflineValley();
  let knownValleyTier = 0;
  let valleySynced = false;
  /** Quote waiting for the server's order:accept. Basket is not touched yet. */
  let pendingOrder: { day: number; slot: number; quote: OrderQuote; at: number } | null = null;
  /** Second press confirmation for 500/2000 coin donations. */
  let pendingDonation: { amount: number; until: number } | null = null;
  let donationInFlight = false;
  let donationFlightAt = 0;
  let lampionActive = false;

  /** The room the player is standing in, or null when outdoors. Interiors
   *  are built on first entry and cached, so a house you have been in keeps
   *  its layout for the session. */
  let indoors: Interior | null = null;
  const rooms = new Map<string, Interior>();
  /** Residents, built once per room and kept for the session. They have to
   *  outlive the visit: an Npc carries its memory of you, and rebuilding one
   *  on every entry would mean everybody indoors greets you as a stranger
   *  forever. */
  const roomPeople = new Map<string, Npc[]>();
  const peopleIn = (it: Interior): Npc[] => {
    let p = roomPeople.get(it.id);
    if (!p) {
      p = it.residents.map((def, i) => new Npc(def, doorSeed(it.id) + i * 31));
      loadMinds(p.map((n) => n.mind));
      roomPeople.set(it.id, p);
    }
    return p;
  };
  /** Everyone who currently exists, indoors and out. saveMinds replaces the
   *  whole record, so handing it a subset would quietly wipe the memories of
   *  everybody left out of the call. */
  const allMinds = () => {
    const m = npcs.map((n) => n.mind);
    for (const p of roomPeople.values()) for (const n of p) m.push(n.mind);
    return m;
  };
  /** Set on any teleport. The camera eases everywhere else, but easing
   *  across a doorway means several seconds of flying over the map with the
   *  room's black surround filling the screen. */
  let snapCamera = false;
  /** Seconds before a doorway will take you again. Stepping out lands you
   *  next to the door you came from, and without this the very next frame
   *  would read that as walking in. */
  let doorCooldown = 0;

  const ui = new Ui(input, (text) => {
    net.chat(text);
    if (net.status !== 'online') {
      // Solo play still shows what you typed, so the box is never a dead end.
      ui.push({ id: Date.now(), tone: 'chat', who: name, text, t: Date.now() });
    }
  }, {
    onSubmitOrder: (slot) => submitDailyOrder(slot),
    onDonateValley: (amount) => requestDonation(amount),
    onUiSound: (kind) => {
      if (kind === 'open') audio.uiOpen();
      else if (kind === 'close') audio.uiClose();
      else audio.uiMove();
    },
  });
  ui.onModalChange = (open) => {
    pendingDonation = null;
    // Panels pause the player's own rod, not the shared world. Reeling in a
    // live cast avoids leaving a bobber fighting behind an opaque sheet.
    if (open) fishing.cancel(player);
  };
  net.onFeed = (item) => ui.push(item);
  // `U` opens the volume panel unless a text field, map or modal screen
  // currently owns the keyboard.
  const audioPanel = installAudioPanel(
    audio, input,
    () => !ui.chatOpen && !ui.modalOpen && !ui.creatorOpen && !creator.open,
  );

  function loadOfflineValley(): ValleyView {
    try {
      return sanitizeValleyView(JSON.parse(localStorage.getItem(valleyKey) ?? 'null'));
    } catch {
      return emptyValleyView();
    }
  }

  function saveOfflineValley(view: ValleyView): void {
    try { localStorage.setItem(valleyKey, JSON.stringify(view)); } catch { /* solo keeps working in memory */ }
  }

  function currentValley(): ValleyView {
    return net.status === 'online' ? net.valley : offlineValley;
  }

  function announceValleyUnlock(def: { label: string; blurb: string }): void {
    ui.say(`Lembah naik tahap: ${def.label}! ${def.blurb}`);
    ui.push({
      id: Date.now(), tone: 'farm', who: 'Lembah',
      text: `Tahap baru: ${def.label} - ${def.blurb}`, t: Date.now(),
    });
    audio.catchJingle(true);
  }

  net.onValley = (view) => {
    const tier = valleyTier(view.points);
    if (valleySynced && tier > knownValleyTier) {
      const def = VALLEY_TIERS.find((d) => d.tier === tier);
      if (def) announceValleyUnlock(def);
    }
    valleySynced = true;
    knownValleyTier = tier;
    refreshOrders();
  };

  net.onOrderSnapshot = (claims) => {
    syncOrderClaims(net.room || 'solo', dayCount, claims);
    refreshOrders();
  };

  net.onOrderClaimed = (claim) => {
    if (claim.day !== dayCount) return;
    recordOrderClaim(net.room || 'solo', claim.day, claim.slot, claim.who);
    refreshOrders();
  };

  net.onOrderAccept = (msg) => {
    if (!pendingOrder || pendingOrder.day !== msg.day || pendingOrder.slot !== msg.slot) return;
    const pending = pendingOrder;
    pendingOrder = null;
    if (!msg.ok) {
      ui.say(msg.reason || 'pesanan sudah disetor');
      audio.blip(220, 0.07, 0.1);
      refreshOrders();
      return;
    }
    finishOrder(pending.quote, pending.slot, true);
  };

  net.onValleyAccepted = (msg) => {
    donationInFlight = false;
    if (msg.accepted <= 0) {
      ui.say(msg.reason || 'sumbangan tidak tersedia');
      audio.blip(200, 0.07, 0.1);
      return;
    }
    farm.coins = Math.max(0, farm.coins - msg.accepted);
    ui.say(`sumbang ${msg.accepted} koin - +${msg.pointsAdded} poin Lembah`);
    audio.blip(660, 0.08, 0.12);
    farm.saveLocal(player.caught);
    pushProfile();
  };

  /** The server's copy of this player wins on connect.
   *
   *  localStorage is per-browser: clear the site data and a month of
   *  fishing is gone, and opening the game on a laptop makes you a
   *  stranger with no coins. The stored profile is the real one; the local
   *  copy is a cache that keeps solo play working when there is no server. */
  net.onProfile = (p) => {
    if (p.name) {
      localStorage.setItem('senja.name', p.name);
      player.name = p.name;
    }
    if (Number.isFinite(p.look)) {
      const look = ((Math.floor(p.look) % LOOK_COUNT) + LOOK_COUNT) % LOOK_COUNT;
      localStorage.setItem('senja.look', String(look));
      // A custom face is baked above the presets; the remote preset must not
      // replace it as soon as the profile arrives on connect.
      player.hue = face === null ? look : LOOK_COUNT;
    }
    farm.coins = Math.max(farm.coins, p.coins ?? 0);
    player.caught = Math.max(player.caught, p.caught ?? 0);
    dayCount = Math.max(dayCount, safeDay(p.day, 0));
    farm.setDay(dayCount);
    localStorage.setItem('senja.day', String(dayCount));

    // Journals merge rather than replace: a catch landed offline a minute
    // ago must not be thrown away by a profile that predates it.
    for (const [id, e] of Object.entries(p.log ?? {})) {
      const cur = farm.log[id] ?? {
        count: 0, best: 0, bestGrade: 0, bestQuality: 0, cleanCount: 0,
      };
      farm.log[id] = {
        count: Math.max(cur.count, e.count ?? 0),
        best: Math.max(cur.best, e.best ?? 0),
        bestGrade: Math.max(cur.bestGrade ?? 0, e.bestGrade ?? 0),
        bestQuality: Math.max(cur.bestQuality ?? 0, e.bestQuality ?? 0),
        cleanCount: Math.max(cur.cleanCount ?? 0, e.cleanCount ?? 0),
      };
    }
    for (const id of p.lore ?? []) loreRead.add(id);
    saveRead(loreRead);
    ui.loreRead = loreRead.size;
    // A veteran arriving on a fresh browser should not be shown the
    // first-day checklist, and gets no retroactive reward for it.
    if (!guide.finished && guide.done.length === 0
      && looksLikeVeteran(p.caught ?? 0, Object.keys(p.log ?? {}).length)) {
      guide = skipGuideForVeteran(guide);
      saveGuide(guide);
    }
    const backfilled = collectMilestones(farm.log, farm);
    ui.say(backfilled.length
      ? `koleksi - ${backfilled[0].label} - +${backfilled[0].coins} koin`
      : 'progres dimuat');
    refreshOrders();
    farm.saveLocal(player.caught);
  };

  /** Pushes this player's record up. Called on a timer and on the way out;
   *  the server rate-limits and merges forward, so sending too often is
   *  wasteful rather than harmful. */
  const pushProfile = (): void => {
    farm.saveLocal(player.caught);
    if (net.status !== 'online') return;
    net.send({
      t: 'save',
      profile: {
        name: player.name,
        look: player.hue,
        coins: farm.coins,
        caught: player.caught,
        day: dayCount,
        log: farm.log,
        lore: [...loreRead],
      },
    });
  };
  setInterval(pushProfile, 15000);
  // A closing tab is the most common way a session ends, and it is the one
  // moment a timer is guaranteed to miss.
  window.addEventListener('pagehide', pushProfile);

  /** Rebuilds today's order cards from the room code, day, Lampion state and
   *  basket. Cheap enough to call after every catch, sale, harvest and hand-in. */
  function refreshOrders(): void {
    ordersKey = `${net.room || 'solo'}:${dayCount}:${lampionActive ? 1 : 0}`;
    dailyOrders = ordersFor(net.room || 'solo', dayCount, farm, { lampion: lampionActive });
  }
  refreshOrders();

  function guideFire(id: string): void {
    const upd = guideEvent(guide, id);
    if (!upd.changed) return;
    guide = upd.state;
    saveGuide(guide);
    if (upd.finishedNow) {
      farm.coins += 100;
      grantBaitCasts('cacing', 6);
      ui.say('Panduan selesai! +100 koin, 6 umpan cacing');
      audio.fanfare('guide');
      farm.saveLocal(player.caught);
      pushProfile();
    } else {
      audio.uiConfirm();
    }
  }

  /** One path for real and debug catches: basket, guide, milestones, feed
   *  and network side effects all stay in step. */
  function handleCatch(c: Catch, fromDebug: boolean): void {
    const prevBest = farm.log[c.species.id]?.best ?? 0;
    const isRecord = c.cm > prevBest && c.cm >= Math.max(20, prevBest);
    const isRare = c.species.value >= 90;
    farm.addCatch(c);
    // Buku Kartu keeps the best card per species on this device, separate
    // from the server profile. Side effects never block the catch itself.
    cardBook.record({
      speciesId: c.species.id,
      epithet: c.epithet ?? 'Kawan Mancing',
      cm: c.cm,
      gradeTier: c.grade.tier,
      quality: c.quality,
      where: c.where,
      phase: phaseLabel(time),
      rain,
      season: season.label,
      day: dayCount,
    });
    player.caught++;
    if (!fromDebug) {
      // Anyone close enough to have seen it remembers it. Distance is the
      // whole rule — you cannot brag to someone who was not there.
      for (const n of npcs) {
        if (Math.hypot(n.x - player.x, n.y - player.y) > 140) continue;
        witnessCatch(n.mind, dayCount, c.species.label, c.cm, isRecord, isRare);
      }
      saveMinds(allMinds());
      net.send({
        t: 'catch', species: c.species.label, size: c.cm,
        // Only the 80 real fish count; the six treasures stay separate.
        speciesCount: caughtFishSpecies(farm.log),
      });
      net.send({ t: 'reel' });
    }
    ui.say(`${c.species.label} ${c.cm} cm · ${c.quality}  +${c.coins}`);
    if (c.species.value >= 7) guideFire('lepas_kail');
    const gained = collectMilestones(farm.log, farm);
    if (gained.length) {
      const first = gained[0];
      const more = gained.length > 1 ? ` - +${gained.length - 1} langkah lain` : '';
      ui.say(`KOLEKSI - ${first.label} - +${first.coins} koin${first.title ? ' - ' + first.title : ''}${more}`);
      audio.fanfare('milestone');
      pushProfile();
    }
    refreshOrders();
    farm.saveLocal(player.caught);
  }

  /** Settles an already-quoted order: consumes the fish/harvest, pays coins,
   *  records the NPC gift memory, and (solo) credits Poin Lembah. Online the
   *  room server has already credited the points, so we do not add them here. */
  function finishOrder(quote: OrderQuote, slot: number, online: boolean): void {
    const room = net.room || 'solo';
    const res = settleOrder(room, quote.day, farm, slot, player.name, quote);
    if (!res.ok) {
      ui.say(res.message);
      audio.error();
      refreshOrders();
      return;
    }
    if (res.gift) {
      const npc = npcs.find((n) => n.mind.id === res.gift!.npcId);
      if (npc) {
        // The villager remembers who brought them something. The dialogue
        // engine already knows how to bring a gift memory up later.
        remember(npc.mind, { kind: 'gift', day: dayCount, weight: 2, subject: res.gift.subject });
        saveMinds(allMinds());
      }
    }
    if (!online) {
      const added = addValleyPoints(offlineValley, res.points);
      offlineValley = added.view;
      saveOfflineValley(offlineValley);
      if (added.unlocked) announceValleyUnlock(added.unlocked);
    }
    ui.say(res.message);
    audio.fanfare('order');
    refreshOrders();
    farm.saveLocal(player.caught);
    pushProfile();
  }

  /** Hands in one daily order (keys 1..3 while the orders panel is open).
   *  Online, the basket is only consumed after the room accepts the claim. */
  function submitDailyOrder(slot: number): void {
    if (pendingOrder) {
      ui.say('pesanan lagi diproses...');
      return;
    }
    const quote = quoteOrder(net.room || 'solo', dayCount, farm, slot, { lampion: lampionActive });
    if (!quote.ok) {
      ui.say(quote.message);
      audio.blip(220, 0.07, 0.1);
      refreshOrders();
      return;
    }
    if (net.status === 'online') {
      pendingOrder = { day: quote.day, slot, quote, at: clock };
      net.send({ t: 'order:claim', day: quote.day, slot, points: quote.points });
      return;
    }
    recordOrderClaim(net.room || 'solo', quote.day, slot, player.name);
    finishOrder(quote, slot, false);
  }

  /** Donates to Pemulihan Lembah. 500 and 2000 require a second press within
   *  four seconds; 100 goes straight through. */
  function requestDonation(amount: number): void {
    const view = currentValley();
    const accepted = acceptedDonation(view.points, amount);
    if (accepted <= 0) {
      ui.say('Lembah sudah pulih');
      audio.blip(480, 0.06, 0.1);
      return;
    }
    if (farm.coins < accepted) {
      ui.say('koin kurang');
      audio.blip(200, 0.07, 0.1);
      return;
    }
    if (amount >= 500) {
      const confirmed = pendingDonation
        && pendingDonation.amount === amount && clock <= pendingDonation.until;
      if (!confirmed) {
        pendingDonation = { amount, until: clock + 4 };
        const key = amount === 500 ? '2' : '3';
        ui.say(`tekan [${key}] lagi buat sumbang ${accepted} koin`);
        return;
      }
    }
    pendingDonation = null;

    if (net.status === 'online') {
      if (donationInFlight) return;
      donationInFlight = true;
      donationFlightAt = clock;
      net.send({ t: 'valley:donate', amount });
      return;
    }
    const out = donateToValley(offlineValley, player.name, amount);
    if (out.accepted <= 0) {
      ui.say('sumbangan tidak tersedia');
      return;
    }
    farm.coins -= out.accepted;
    offlineValley = out.view;
    saveOfflineValley(offlineValley);
    ui.say(`sumbang ${out.accepted} koin - +${out.pointsAdded} poin Lembah`);
    if (out.unlocked) announceValleyUnlock(out.unlocked);
    else audio.blip(660, 0.08, 0.12);
    refreshOrders();
    farm.saveLocal(player.caught);
    pushProfile();
  }

  ui.loreTotal = LORE.length;
  ui.loreRead = loreRead.size;

  /** Plots live locally when there is no server, so the farm works solo and
   *  survives a reload. A bed left watered may finish its current stage while
   *  the tab is closed; it does not grow a second stage without new water. */
  const localPlots: PlotState[] = [];
  for (let i = 0; i < FARM_TOTAL_PLOT_COUNT; i++) {
    const saved = savedWorld?.plots[i];
    localPlots.push(saved
      ? { ...saved, i }
      : { i, crop: null, stage: -1, watered: false, t: Date.now(), by: '' });
  }
  if (savedWorld) {
    advancePlotsWhileAway(localPlots, Date.now() - savedWorld.savedAt);
  }
  const plots = (): PlotState[] => (net.status === 'online' ? net.plots : localPlots);

  /** Pushes the current solo world to localStorage. Online the room server
   *  stays authoritative while connected; this record is what a later solo
   *  session resumes from. */
  let lastWorldSaveAt = Date.now();
  const persistWorld = (): void => {
    saveWorld(localStorage, {
      day: dayCount, time, rain, rainTarget, nextWeather, plots: localPlots,
    });
    lastWorldSaveAt = Date.now();
  };
  // Closing or backgrounding the tab must not lose the last few seconds of a
  // day, the weather roll, or a bed watered right before leaving.
  window.addEventListener('pagehide', persistWorld);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persistWorld();
  });

  net.connect();

  // --- local clock state. Restored above; the room server's clock eases it
  // toward shared time while connected.
  let clock = 0;
  let lastSpot = '';
  let lastDistrict = '';
  let prevTime = time;
  // Ambience follows where you stand; scanning 11×11 tiles four times a
  // second is plenty to notice the shoreline.
  let waterNear = 0.55;
  let waterScanT = 0;
  let wasChatOpen = false;
  let wasMapOpen = false;
  let wasPlayersOpen = false;

  // --- camera
  let camX = player.x - view.w / 2;
  let camY = player.y - view.h * 0.66;

  let zoomIndex = clampInt(
    Number(localStorage.getItem('senja.zoom') ?? DEFAULT_ZOOM_INDEX),
    0, ZOOM_STEPS.length - 1,
  );

  function resize(): void {
    // Two rules, and they fight each other. Pixels must be square and whole,
    // so the scale factor has to be an integer. And the game should fill
    // whatever window it is given, which is never an exact multiple of a
    // fixed buffer. The way out is to fix the *scale* and flex the *buffer*:
    // pick the integer scale, then make the internal resolution exactly big
    // enough to cover the window at that scale.
    //
    // The scale is computed in device pixels, not CSS pixels. On a display
    // with OS scaling (or browser zoom) a canvas sized in CSS pixels gets
    // resampled a second time by the compositor, and that second resample is
    // fractional — some game pixels land on three screen dots and some on
    // four. That is what makes a pixel game look like a badly resized JPEG.
    const dpr = window.devicePixelRatio || 1;
    const fit = fitView(window.innerWidth, window.innerHeight, dpr, ZOOM_STEPS[zoomIndex]);
    applyView(fit, dpr);

    rt.resize(view.w, view.h);

    canvas.width = view.w * fit.scale;
    canvas.height = view.h * fit.scale;
    canvas.style.width = `${fit.cssW}px`;
    canvas.style.height = `${fit.cssH}px`;
  }
  resize();
  window.addEventListener('resize', resize);
  // Moving the window to a monitor with a different scaling factor fires
  // this rather than a resize event.
  matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    .addEventListener('change', resize);

  // Audio can only start from a gesture.
  const kick = (): void => {
    audio.start();
    canvas.focus();
  };
  // Capture so the very first tap on an on-screen button also unlocks audio:
  // those buttons stop propagation so the event never reaches a bubble-phase
  // window listener.
  window.addEventListener('pointerdown', kick, { once: true, capture: true });
  window.addEventListener('keydown', kick, { once: true, capture: true });

  window.addEventListener('keydown', (e) => {
    // Panel keys, Escape, chat and journal navigation belong to Ui. This
    // listener keeps only global controls that are valid everywhere.
    if (ui.chatOpen || ui.creatorOpen) return;
    if (e.key === 'm' || e.key === 'M') {
      const muted = audio.toggleMute();
      ui.say(muted ? 'suara mati' : 'suara nyala');
    }
    if (ui.modalOpen) return;
    // Zoom. Changing it re-fits the buffer, so the pixel grid stays whole.
    if (e.key === '-' || e.key === '_') setZoom(zoomIndex - 1);
    if (e.key === '=' || e.key === '+') setZoom(zoomIndex + 1);
  });

  function setZoom(i: number): void {
    const next = clampInt(i, 0, ZOOM_STEPS.length - 1);
    if (next === zoomIndex) return;
    zoomIndex = next;
    localStorage.setItem('senja.zoom', String(zoomIndex));
    resize();
    ui.say(`zoom ${ZOOM_STEPS[zoomIndex].toFixed(2)}x  (${view.w}x${view.h})`);
  }

  let last = performance.now();
  let veilGone = false;

  /** Dev capture hook. Runs a step and a draw inline rather than waiting
   *  for the next animation frame, so it also works when the page is not
   *  being composited (a hidden tab never fires requestAnimationFrame). */
  (window as unknown as Record<string, unknown>).__snap = (setTime?: number, steps = 1): string => {
    for (let i = 0; i < steps; i++) {
      update(1 / 60);
      input.endFrame();
    }
    // Set the clock after stepping, or the world clock sync would drag it
    // straight back to the server's time before the frame is drawn.
    if (typeof setTime === 'number') time = setTime;
    render();
    return readFrame();
  };
  /** Advances the simulation without drawing — capturing a frame costs a
   *  full-resolution pixel readback, which is far too slow to drive a
   *  multi-second state machine with. */
  (window as unknown as Record<string, unknown>).__step = (n = 1): void => {
    for (let i = 0; i < n; i++) {
      // The animation clock lives in frame(), not update(), and frame() is
      // driven by requestAnimationFrame — which never fires in a headless
      // pane. Stepping without advancing it froze every clock-driven
      // animation under test while leaving the animT-driven walk cycle
      // running, so idle breath, blink, the work swing and the talking nod
      // all looked broken when they were only unticked.
      clock += 1 / 60;
      update(1 / 60);
      input.endFrame();
    }
  };
  /** Forces a catch of a named species at a named grade, so the card, the
   *  rare sprite and the celebration can be inspected without waiting for
   *  a one-in-two-thousand roll to come up. */
  (window as unknown as Record<string, unknown>).__catch = (
    speciesId: string, gradeId: string,
  ) => fishing.debugCatch(speciesId, gradeId, particles, audio, (c) => handleCatch(c, true), player);
  /** Jumps the world clock, so the moving key light can be compared at
   *  four times of day without waiting out a real day cycle. */
  (window as unknown as Record<string, unknown>).__setTime = (t: number): void => {
    time = ((t % 1) + 1) % 1;
    prevTime = time;
  };
  (window as unknown as Record<string, unknown>).__plots = () => plots();
  (window as unknown as Record<string, unknown>).__map = () => map;
  (window as unknown as Record<string, unknown>).__npcs = () =>
    npcs.map((n) => ({
      name: n.name, action: n.action, talking: n.talking,
      pose: poseOf(n, clock), phase: n.phase, destination: n.destination,
      activity: n.activity, goal: n.goal, rainAdjusted: n.rainAdjusted,
      x: Math.round(n.x), y: Math.round(n.y),
    }));
  /** Solo world record currently driving the valley, for save/restore tests. */
  (window as unknown as Record<string, unknown>).__world = () => ({
    day: dayCount, time: Number(time.toFixed(4)),
    rain: Number(rain.toFixed(3)), rainTarget: Number(rainTarget.toFixed(3)),
    nextWeather: Number(nextWeather.toFixed(1)),
    plots: localPlots.map((p) => ({ ...p })),
    saved: loadWorld(localStorage, { now: Date.now() }) !== null,
  });
  /** Jumps to a season, so all four can be looked at without playing
   *  through twenty-eight in-game days. */
  (window as unknown as Record<string, unknown>).__season = (id: string) => {
    const next = seasonForDay(
      ['semi', 'panas', 'gugur', 'dingin'].indexOf(id) * SEASON_DAYS,
    );
    if (next.id !== id) return `tidak ada musim ${id}`;
    season = next;
    draw.reload(buildAtlas(handDrawn, season, extraLooks()));
    return `${season.label} — ${season.blurb}`;
  };

  /** Drops straight into a fight with a chosen species and grade, so the reel
   *  can be looked at without waiting on the odds. */
  (window as unknown as Record<string, unknown>).__fight = (
    speciesId: string, gradeId: string,
  ) => fishing.debugFight(speciesId, gradeId, player);

  /** Lightweight fishing read-out for play-feel checks. __dbg builds the
   *  whole journal and orders table, which is too heavy to poll every frame
   *  while a Playwright angler follows a reel. */
  (window as unknown as Record<string, unknown>).__fish = () => ({
    state: fishing.state,
    reel: fishing.reel,
    coins: farm.coins,
    caught: player.caught,
    px: Math.round(player.x),
    py: Math.round(player.y),
  });

  /** Audio read-out for automated checks: settings, music arrangement and
   *  the latest limiter peak/RMS at the time of the call. */
  (window as unknown as Record<string, unknown>).__audio = () => ({
    ...audio.debugInfo(),
    panelOpen: audioPanel.isOpen,
  });

  (window as unknown as Record<string, unknown>).__dbg = () => ({
    season: season.id,
    fishing: fishing.state,
    indoors: indoors ? {
      id: indoors.id, w: indoors.w, h: indoors.h,
      people: peopleIn(indoors).map((n) => ({
        name: n.name, action: n.action, x: Math.round(n.x), y: Math.round(n.y),
      })),
    } : null,
    reel: fishing.reel,
    coins: farm.coins,
    basket: farm.basketCount,
    caught: player.caught,
    bait: { id: selectedBait().id, label: selectedBait().label, casts: baitCount() },
    gear: gearCondition(),
    drag: dragStats(),
    action: rodActionStats(),
    hookSize: hookSizeStats(),
    weather: { rain: Number(rain.toFixed(3)) },
    lineFeel: fishing.lineFeel,
    journal: farm.log,
    orders: dailyOrders.map((o) => ({
      slot: o.slot, kind: o.kind, npc: o.npcName, request: o.request,
      coins: o.coins, points: o.points, ready: o.ready, done: o.done, doneBy: o.doneBy,
      status: o.status, speciesId: o.speciesId, cropId: o.cropId, count: o.count,
      minGrade: o.minGrade, spotId: o.spotId,
    })),
    guide: { ...guide, step: guideStep(guide)?.id ?? null },
    milestones: loadMilestones(),
    title: currentTitle(farm.log),
    valley: currentValley(),
    valleyTier: valleyTier(currentValley().points),
    unlockedPlots: unlockedPlotCount(currentValley().points),
    discountActive: farm.discountActive,
    lampion: lampionActive,
    dayOfSeason: dayOfSeason(dayCount),
    net: net.status,
    peers: net.players.size,
    room: net.room,
    px: Math.round(player.x),
    py: Math.round(player.y),
    time: Number(time.toFixed(3)),
    panel: ui.panelId,
    inspecting: ui.inspecting,
    logPage: ui.logPage,
    logSel: ui.logSel,
    talking: ui.talking,
    talkChoices: ui.talkChoices,
  });
  /** Dev/QA seam: grant Poin Lembah to the offline mirror so progression can
   *  be inspected without donating 3,000 coins through the panel. */
  (window as unknown as Record<string, unknown>).__valleyGrant = (points: number) => {
    if (net.status === 'online') return currentValley();
    const added = addValleyPoints(offlineValley, points);
    offlineValley = added.view;
    saveOfflineValley(offlineValley);
    refreshOrders();
    return offlineValley;
  };
  (window as unknown as Record<string, unknown>).__tp = (tx: number, ty: number): void => {
    player.x = tx * 16;
    player.y = ty * 16;
    camX = clamp(player.x - view.w / 2, 0, WORLD_W - view.w);
    camY = clamp(player.y - view.h * 0.66, -SKY_H, WORLD_H - view.h);
    snapCamera = true;
  };

  function frame(now: number): void {
    // Clamp dt so a background tab does not fast-forward the whole day, and
    // never let it go negative: the rAF timestamp marks the start of the
    // frame, so after a slow synchronous boot it can predate the last
    // performance.now() and push the clock, rain and weather timer backwards.
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    clock += dt;

    update(dt);
    render();

    input.endFrame();

    if (!veilGone) {
      veilGone = true;
      document.getElementById('veil')?.classList.add('gone');
      window.setTimeout(() => document.getElementById('veil')?.remove(), 800);
    }
    requestAnimationFrame(frame);
  }

  function update(dt: number): void {
    // While the creator is open it owns the keyboard and the whole world is
    // paused, clock included. Letting the valley live on while the player is
    // still choosing a face means arriving hours later, and letting them walk
    // behind a full-screen overlay means arriving somewhere unexpected.
    // The creator also owns Enter, which Ui otherwise grabs for chat.
    // Ui gets the same flag so panel hotkeys cannot fire underneath it and
    // phones swap in creator controls.
    ui.creatorOpen = creator.open;
    if (creator.open) {
      const chosen = creator.update(dt, input);
      if (chosen !== null) {
        face = chosen.code;
        localStorage.setItem('senja.face', String(chosen.code));
        localStorage.setItem('senja.name', chosen.name);
        player.name = chosen.name;
        // The name travels on `join`, so a rename lands for other players on
        // the next connect rather than immediately. Saying so beats a silent
        // half-change.
        ui.say('karakter disimpan · nama tampil setelah reconnect');
        // One rebake, on confirm only. The preview never touched the atlas.
        draw.reload(buildAtlas(handDrawn, season, extraLooks()));
        player.hue = LOOK_COUNT;
        audio.uiConfirm();
      }
      ui.creatorOpen = creator.open;
      ui.syncShell();
      return;
    }

    // --- world clock: follow the server if there is one, else run locally
    if (net.status === 'online' && net.serverTime >= 0) {
      let diff = net.serverTime - time;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      time = (time + diff * Math.min(1, dt * 3) + dt / DAY_LENGTH_S + 1) % 1;
      rain += (net.serverRain - rain) * Math.min(1, dt * 2);
    } else {
      time = (time + dt / DAY_LENGTH_S) % 1;
      nextWeather -= dt;
      if (nextWeather <= 0) {
        rainTarget = Math.random() < 0.25 ? 0.4 + Math.random() * 0.4 : 0;
        nextWeather = 120 + Math.random() * 200;
      }
      rain += (rainTarget - rain) * dt * 0.25;
      if (rain < 0.005) rain = 0;

      // Solo growth, mirroring the server's rule and each crop's growMul.
      for (const p of localPlots) {
        if (!p.crop || p.stage < 1 || p.stage >= CROP_STAGES) continue;
        if (!(p.watered || rain > 0.25)) continue;
        if (Date.now() - p.t >= cropStageMs(p.crop)) {
          p.stage++;
          p.t = Date.now();
          p.watered = false;
        }
      }
    }

    // Villager routines read the same clock, day and rain as the HUD, so a
    // restored evening or a time jump moves the whole village with it.
    setLocalNpcWorld({ day: dayCount, time, rain });

    // A wrap past midnight is a new day: villagers greet you differently,
    // moods are redrawn, and yesterday becomes something to refer back to.
    if (time < prevTime - 0.5) {
      dayCount++;
      localStorage.setItem('senja.day', String(dayCount));
      farm.setDay(dayCount);
      refreshOrders();
      const next = seasonForDay(dayCount);
      if (next.id !== season.id) {
        // Foliage and clothing are baked into the atlas rather than tinted
        // at draw time — a tint can only darken, and no amount of
        // multiplying green reaches the orange of an autumn leaf. So the
        // season turning means baking again. It happens once a week of
        // in-game days and takes a frame. The custom face is passed again or
        // the player visually reverts to a preset until the next reload.
        season = next;
        draw.reload(buildAtlas(handDrawn, season, extraLooks()));
        ui.say(`musim ${season.label.toLowerCase()} · ${season.blurb}`);
        audio.fanfare('season');
      } else {
        ui.say(`hari ke-${dayCount + 1} · ${season.label.toLowerCase()}`);
        audio.fanfare('day');
      }
      persistWorld();
    }
    prevTime = time;
    farm.setDay(dayCount);

    // Keep the solo record fresh without writing localStorage every frame.
    // Wall clock, not simulation dt: a slow or throttled tab still saves on
    // schedule instead of waiting for eighty rendered frames.
    if (Date.now() - lastWorldSaveAt >= 4000) persistWorld();

    // Malam Lampion: dusk on day 7 of every season. The window check is pure
    // arithmetic, so reloads and reconnects land on the same moment.
    const lampionNow = isLampionWindow(dayCount, time);
    if (lampionNow !== lampionActive) {
      lampionActive = lampionNow;
      if (lampionActive) {
        ui.say('Malam Lampion dimulai! Ikan Lentera naik ke permukaan sampai senja usai.');
        ui.push({
          id: Date.now(), tone: 'farm', who: 'Lembah',
          text: 'Malam Lampion dimulai! Ikan Lentera x3 sampai senja usai.', t: Date.now(),
        });
        audio.catchJingle(true);
      } else {
        ui.say('Lampion padam. Sampai musim depan.');
      }
      refreshOrders();
    }

    if (pendingDonation && clock > pendingDonation.until) pendingDonation = null;
    if (donationInFlight && clock - donationFlightAt > 10) donationInFlight = false;
    if (pendingOrder && (clock - pendingOrder.at > 15 || net.status !== 'online')) {
      pendingOrder = null;
      ui.say('pesanan belum terkonfirmasi');
      refreshOrders();
    }

    // A room change (reconnect, shared invite), day rollover or Lampion edge
    // swaps the order list. The key check is a few string joins per frame.
    const keyNow = `${net.room || 'solo'}:${dayCount}:${lampionActive ? 1 : 0}`;
    if (keyNow !== ordersKey) refreshOrders();

    const L = lightingAt(time, rain);
    // Temperature, not exposure. A season that changes how bright the world
    // is reads as a bug; a season that changes what colour the light is
    // reads as a season.
    L.ambient[0] *= season.warmth[0];
    L.ambient[1] *= season.warmth[1];
    L.ambient[2] *= season.warmth[2];

    // `G` for ganti karakter — the third key this has been on.
    //
    // `C` was already the one-key room invite ("c undang" in the HUD), so
    // binding the creator there meant pressing invite opened the character
    // screen. Moving to `K` collided with the world map that landed next.
    // Neither feature was edited either time; the collision alone was enough
    // to break them, which is the cheapest way to break somebody's work and
    // the hardest to notice.
    //
    // Free letters when this was written: f g i l n o u v x y z. `g` is the
    // only one with a mnemonic in Indonesian, and it is listed in the help
    // screen so the next person adding a binding can see it is taken.
    if (input.pressed('g') && !ui.chatOpen) {
      creator.show();
      audio.uiOpen();
      ui.creatorOpen = true;
      ui.syncShell();
    }

    const posX = player.x;
    const posY = player.y;
    if (indoors) player.updateIndoors(dt, input, indoors);
    else player.update(dt, input, map);

    const valleyNow = currentValley();
    const unlockedPlotsNow = unlockedPlotCount(valleyNow.points);
    farm.discountActive = hasLapakRamai(valleyNow.points);
    fishing.rollBonus = {
      dermagaTerang: hasDermagaTerang(valleyNow.points),
      lampion: lampionActive,
      pestaRaya: lampionActive && hasLembahPulih(valleyNow.points),
    };

    fishing.season = season;
    // Read the cast key before the state advances: the lake's sound layer
    // uses it to tell a gentle reply from an early "pelan..." tap.
    const pressedCast = input.pressed(' ');
    fishing.night = L.night;
    fishing.update(
      dt, input, player, map, time, rain, particles, audio,
      (c) => handleCatch(c, false),
      (x, y) => net.send({ t: 'cast', bx: x, by: y }),
    );
    audio.fishing.update(dt, fishing, pressedCast);
    const walked = Math.hypot(player.x - posX, player.y - posY) > 0.12;
    audio.updateFootsteps(dt, walked && player.action === 'walk' && !ui.chatOpen, footSurface());
    player.bobber = fishing.bobber;
    const lineFeel = fishing.lineFeel;
    player.fishingTension = lineFeel.tension;
    player.fishingRodAngle = lineFeel.rodAngle;
    player.fishingDragSlip = lineFeel.dragSlip;

    if (indoors) for (const n of peopleIn(indoors)) n.updateIn(dt, indoors);
    else for (const n of npcs) n.update(dt, map);

    // --- interaction. A villager standing next to you takes priority over
    // whatever plot happens to be underfoot.
    // Standing at the community board opens it, which is how anyone finds
    // out it exists in the first place.
    // --- doors. Handled before everything else: while indoors none of the
    // outdoor interactions exist, and while outdoors a doorway under your
    // feet is the most likely thing you meant to press E on.
    doorCooldown = Math.max(0, doorCooldown - dt);

    if (indoors) {
      const onDoor = Math.floor(player.y / 16) >= indoors.h - 1;
      if (onDoor && doorCooldown <= 0) {
        // Step out one tile clear of the threshold, not onto it.
        player.x = indoors.returnX;
        player.y = indoors.returnY + 16 + 12;
        player.facing = 'down';
        doorCooldown = 0.6;
        ui.showPlace('Keluar', '');
        audio.door();
        indoors = null;
        snapCamera = true;
      }
    } else {
      const ptx = Math.floor(player.x / 16);
      const pty = Math.floor(player.y / 16);
      const door = doorCooldown > 0
        ? undefined
        : map.doors.find((dr) => dr.tx === ptx && dr.ty === pty);
      if (door) {
        let room = rooms.get(door.id);
        if (!room) {
          room = buildInterior(
            door.id, door.style, doorSeed(door.id), door.size,
            door.tx * 16 + 8, door.ty * 16, door.label,
          );
          rooms.set(door.id, room);
        }
        indoors = room;
        player.x = room.spawnX;
        player.y = room.spawnY;
        player.facing = 'up';
        fishing.cancel(player);
        ui.showPlace(room.label, '');
        audio.door();
        snapCamera = true;
        doorCooldown = 0.6;
      }
    }

    // A readable marker beats everything else within reach: it is the
    // only interaction that is purely about the world rather than about
    // the loop.
    let marker: typeof map.props[number] | null = null;
    let markerD = 28;
    for (const p of map.props) {
      if (!p.lore) continue;
      const dd = Math.hypot(p.x - player.x, p.y - player.y);
      if (dd < markerD) { markerD = dd; marker = p; }
    }
    if (marker && input.pressed('e')) {
      const frag = LORE.find((f) => f.id === marker!.lore) ?? null;
      if (frag) {
        // Closing is handled by Ui's captured E/Escape listener, so the
        // reading panel does not depend on the world interaction loop.
        ui.openReading(frag);
        if (!loreRead.has(frag.id)) {
          loreRead.add(frag.id);
          saveRead(loreRead);
          ui.loreRead = loreRead.size;
          ui.say(`catatan ditemukan  ${loreRead.size}/${LORE.length}`);
          guideFire('baca_prasasti');
        }
        if (ui.reading) audio.lore(); else audio.uiClose();
      }
    }
    if (marker && !ui.reading) {
      farm.prompt = { text: '[E] baca', x: marker.x, y: marker.y - 26 };
    }

    const boardProp = map.props.find((p) => p.kind === 'board');
    const atBoard = boardProp
      && Math.hypot(player.x - boardProp.x, player.y - boardProp.y) < 30;

    const who = indoors
      ? nearestNpc(peopleIn(indoors), player.x, player.y, 26)
      : atBoard || marker ? null : nearestNpc(npcs, player.x, player.y, 26);
    // findPrompt is what normally clears the prompt each frame, and it only
    // runs when nothing else has claimed the E key. Standing next to
    // somebody mid-conversation claims it without setting anything, so the
    // prompt has to be cleared here or last frame's caption stays up.
    farm.prompt = null;
    const action = who || atBoard || marker
      ? null
      : farm.findPrompt(player, map, plots(), unlockedPlotsNow);

    if (atBoard && !marker) {
      farm.prompt = { text: '[E] papan komunitas', x: boardProp!.x, y: boardProp!.y - 34 };
      if (input.pressed('e')) {
        ui.togglePanel('board');
      }
    }
    // A conversation is running if anybody nearby still has a line up.
    const talkers = (indoors ? peopleIn(indoors) : npcs).filter((n) => n.sayT > 0);
    ui.talking = talkers.length > 0;
    ui.talkChoices = talkers.some((n) => n.hasChoices);
    ui.syncShell();

    if (who && who.sayT <= 0) {
      // Sit clear above the name tag (which ends at who.y - 25). At -30 the
      // bubble landed straight on top of both the NPC and player names.
      farm.prompt = { text: `[E] ngobrol sama ${who.name}`, x: who.x, y: who.y - 46 };
      if (input.pressed('e')) {
        who.faceToward(player.x, player.y);
        who.talk(talkCtx());
        saveMinds(allMinds());
        audio.talk(voicePitch(who));
        guideFire('sapa_warga');
      }
    }
    if (action && input.pressed('e')) {
      if (farm.apply(action)) {
        if (action.kind === 'plot') {
          net.send({ t: 'plot', i: action.i, op: action.op, crop: action.crop });
          if (net.status !== 'online') {
            applyPlotLocally(action.i, action.op, action.crop);
            persistWorld();
          }
          if (action.op === 'till') audio.till();
          else if (action.op === 'plant') audio.plant();
          else if (action.op === 'water') audio.water();
          else audio.harvest();
          if (action.op === 'water') guideFire('tanam_siram');
        } else if (action.kind === 'sell') {
          audio.sell();
          ui.say('laku!');
          guideFire('jual_keranjang');
        } else {
          audio.buy();
          if (action.kind === 'buy' && !action.shop) guideFire('beli_bibit');
        }
        refreshOrders();
        farm.saveLocal(player.caught);
        pushProfile();
      } else {
        audio.error();
        ui.say(action.kind === 'buy' ? 'koin kurang' : 'ga bisa');
      }
    }
    if (input.pressed('q')) {
      farm.cycleCrop();
      audio.uiMove();
    }
    if (input.pressed('r') && !fishing.busy && !ui.chatOpen) {
      const bait = cycleBait();
      ui.say(`${bait.label} · ${baitCount(bait.id)} lempar`);
      audio.uiMove();
    }
    if (
      input.pressed('f')
      && (!fishing.busy || fishing.state === 'reel')
      && !ui.chatOpen
    ) {
      const drag = cycleDrag();
      ui.say(`${drag.label} · ${Math.round(drag.hold * 100)}% tahan`);
      audio.uiMove();
    }
    if (input.pressed('t') && !fishing.busy && !ui.chatOpen) {
      const action = cycleRodAction();
      ui.say(`${action.label} · ${Math.round(action.loadMul * 100)}% beban`);
      audio.uiMove();
    }
    if (input.pressed('y') && !fishing.busy && !ui.chatOpen) {
      const size = cycleHookSize();
      ui.say(`${size.label} · setup kail aktif`);
      audio.uiMove();
    }

    if (input.pressed('v')) {
      const nextBoat = !player.boat;
      if (canStand(map, player.x, player.y, nextBoat)) {
        player.boat = nextBoat;
        net.send({ t: 'boat', active: player.boat });
        ui.say(player.boat ? 'naik perahu' : 'turun perahu');
        audio.boat(nextBoat);
      } else {
        ui.say(player.boat ? 'pinggirin dulu' : 'harus di air/dermaga');
        audio.error();
      }
    }

    // Announce arriving at a named spot. Checked against the player rather
    // than the bobber so it fires while walking, not while fishing.
    // Crossing a district line is the bigger event, so it wins the banner.
    // Indoors none of this applies — you are in a room, not a region.
    const dz = indoors
      ? { district: null, weight: 0 }
      : districtAt(player.x, player.y);
    const dzId = dz.weight > 0.55 ? dz.district?.id ?? '' : '';
    if (dzId !== lastDistrict) {
      lastDistrict = dzId;
      if (dzId && dz.district) ui.showPlace(dz.district.label, dz.district.blurb);
    }
    // The band changes with the district, cross-fading over a few bars.
    audio.setMood(dz.weight > 0.5 && dz.district ? dz.district.genre : 'pastoral');
    audio.setTimeOfDay(L.label);

    const here = indoors ? DEFAULT_SPOT : spotAt(map.spots, player.x, player.y);
    if (here.id !== lastSpot) {
      lastSpot = here.id;
      if (here.id !== 'kolam' && !dzId) ui.showPlace(here.label, here.blurb);
    }

    net.update(dt, player.x, player.y, player.facing, player.action);
    particles.air = { kind: season.air, rate: season.airRate };
    particles.biome = dz.weight > 0.5 && dz.district ? dz.district.genre : 'pastoral';
    particles.update(dt, camX, camY, L, rain);
    // Panels that Ui owns itself (chat, map, online players) get their panel
    // sounds by watching the state change instead of editing every handler.
    if (ui.chatOpen !== wasChatOpen) {
      wasChatOpen = ui.chatOpen;
      if (wasChatOpen) audio.uiOpen(); else audio.uiClose();
    }
    if (ui.showMap !== wasMapOpen) {
      wasMapOpen = ui.showMap;
      if (wasMapOpen) audio.uiOpen(); else audio.uiClose();
    }
    if (ui.showPlayers !== wasPlayersOpen) {
      wasPlayersOpen = ui.showPlayers;
      if (wasPlayersOpen) audio.uiOpen(); else audio.uiClose();
    }
    waterScanT -= dt;
    if (waterScanT <= 0) {
      waterNear = player.boat ? 1 : scanWater(player.x, player.y);
      waterScanT = 0.25;
    }
    ui.update(dt);
    const zone = dz.weight > 0.5 && dz.district ? dz.district.genre : 'pastoral';
    audio.update(dt, L.night, rain, {
      genre: zone,
      weight: zone === 'pastoral' ? 1 : Math.min(1, dz.weight),
      indoors: !!indoors,
      nearWater: indoors ? 0 : Math.max(waterNear, player.boat ? 1 : 0),
      flow: indoors || here.id === 'kolam' ? 0.05 : here.current,
      season: season.id,
    });

    // --- camera: the player sits below centre so there is sky to look at
    // Indoors the camera is bounded by the room, not the world — and a room
    // smaller than the viewport is centred rather than clamped to a corner.
    const bw = indoors ? indoors.w * 16 : WORLD_W;
    const bh = indoors ? indoors.h * 16 : WORLD_H;
    const targetX = bw <= view.w
      ? (bw - view.w) / 2
      : clamp(player.x - view.w / 2, 0, bw - view.w);
    const targetY = bh <= view.h
      ? (bh - view.h) / 2
      : clamp(player.y - view.h * 0.66, indoors ? 0 : -SKY_H, bh - view.h);
    if (snapCamera) {
      camX = targetX;
      camY = targetY;
      snapCamera = false;
    } else {
      const k = 1 - Math.pow(0.0015, dt);
      camX += (targetX - camX) * k;
      camY += (targetY - camY) * k;
    }
  }

  function applyPlotLocally(i: number, op: string, crop?: string): void {
    const p = localPlots[i];
    if (!p) return;
    const now = Date.now();
    if (op === 'till' && p.stage === -1) {
      p.stage = 0;
      p.t = now;
    } else if (op === 'plant' && p.stage === 0 && !p.crop) {
      p.crop = crop ?? 'tomat';
      p.stage = 1;
      p.watered = false;
      p.t = now;
      p.by = name;
    } else if (op === 'water' && p.crop) {
      p.watered = true;
      p.t = now;
    } else if (op === 'harvest' && p.crop && p.stage >= CROP_STAGES) {
      p.crop = null;
      p.stage = 0;
      p.watered = false;
      p.t = now;
      p.by = '';
    }
  }

  /** Everything a villager needs to know to say something specific rather
   *  than something generic. */
  function talkCtx() {
    const here = spotAt(map.spots, player.x, player.y);
    const last = farm.basket.length ? farm.basket[farm.basket.length - 1] : null;
    let recordCm = 0;
    let recordLabel = '';
    for (const [id, e] of Object.entries(farm.log)) {
      if (e.best > recordCm) {
        recordCm = e.best;
        recordLabel = speciesById(id)?.label ?? id;
      }
    }
    return {
      day: dayCount,
      time,
      phase: phaseLabel(time) as 'pagi' | 'siang' | 'senja' | 'malam',
      rain,
      place: here.id === 'kolam' ? '' : here.label,
      playerName: name,
      lastCatch: last ? { label: last.species.label, cm: last.cm } : null,
      recordCm,
      recordLabel,
      species: Object.keys(farm.log).length,
      coins: farm.coins,
      others: net.players.size,
    };
  }

  /** True when the character's feet are out over the lake — on the pier or
   *  standing at the waterline — which is when a reflection makes sense. */
  function overWater(x: number, y: number): boolean {
    const t = tileAt(map, Math.floor(x / 16), Math.floor(y / 16) + 1);
    return isWater(t);
  }

  /** Which footstep family the tile under the player's feet belongs to. */
  function footSurface(): Surface {
    if (indoors) return 'wood';
    if (player.boat) return 'water';
    const t = tileAt(map, Math.floor(player.x / 16), Math.floor((player.y - 2) / 16));
    if (t === Tile.Dock) return 'wood';
    if (t === Tile.Cobble || t === Tile.Concrete || t === Tile.Grate) return 'stone';
    if (t === Tile.Dirt || t === Tile.Plot || t === Tile.Sand) return 'dirt';
    return 'grass';
  }

  /** 0..1 water proximity, sampled on a small tile grid around the player. */
  function scanWater(x: number, y: number): number {
    const tx = Math.floor(x / 16);
    const ty = Math.floor(y / 16);
    let best = 6;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (!isWater(tileAt(map, tx + dx, ty + dy))) continue;
        best = Math.min(best, Math.max(Math.abs(dx), Math.abs(dy)));
      }
    }
    return Math.max(0, 1 - best / 5);
  }

  /** Stable 0.82..1.30 voice pitch per villager, from name and hue. */
  function voicePitch(n: { name: string; hue: number }): number {
    let h = 0;
    for (let i = 0; i < n.name.length; i++) h = (h * 31 + n.name.charCodeAt(i)) | 0;
    return 0.82 + ((Math.abs(h) + n.hue * 37) % 100) / 100 * 0.48;
  }

  /** The natural light of the hour, bent toward whichever district the
   *  camera is standing in. Blending rather than switching is what keeps
   *  the four genres feeling like one world. */
  function districtLighting(): ReturnType<typeof lightingAt> {
    const L = lightingAt(time, rain);
    L.ambient[0] *= season.warmth[0];
    L.ambient[1] *= season.warmth[1];
    L.ambient[2] *= season.warmth[2];
    const { district: dz, weight } = districtAt(player.x, player.y);
    if (!dz || weight <= 0.001) return L;

    const k = weight * dz.strength;
    const mix3 = (
      a: [number, number, number], b: [number, number, number], t: number,
    ): [number, number, number] => [
      a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
    ];

    // Self-lit districts refuse to go fully dark.
    const lift = dz.nightFloor * weight;
    const amb: [number, number, number] = [
      Math.max(L.ambient[0] * (1 - k) + L.ambient[0] * dz.tint[0] * k, lift),
      Math.max(L.ambient[1] * (1 - k) + L.ambient[1] * dz.tint[1] * k, lift),
      Math.max(L.ambient[2] * (1 - k) + L.ambient[2] * dz.tint[2] * k, lift),
    ];

    return {
      ...L,
      ambient: amb,
      haze: mix3(L.haze, dz.fog, k),
      skyHorizon: mix3(L.skyHorizon, dz.fog, k * 0.8),
      skyMid: mix3(L.skyMid, dz.fog, k * 0.5),
      rim: L.rim * (1 - k * 0.5),
    };
  }

  function render(): void {
    const L = districtLighting();
    const cx = Math.round(camX);
    const cy = Math.round(camY);

    rt.bind();
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (indoors) {
      // Indoors skips the sky, the weather and the whole outdoor scene.
      // The room is lit by its own lamps, so the clock barely reaches it.
      draw.ambient = indoorAmbient(L.night);
      draw.begin(cx, cy);
      beginActorLabels();
      drawRoom(draw, indoors, clock);

      const items: Renderable[] = furnitureRenderables(draw, indoors);
      for (const n of peopleIn(indoors)) {
        const near = Math.hypot(n.x - player.x, n.y - player.y) < 78;
        items.push({ y: n.y, draw: () => drawActor(draw, n, L, clock, 1, near) });
      }
      items.push({
        y: player.y,
        draw: () => drawActor(draw, player, L, clock, 1, false),
      });
      items.sort((a, b) => a.y - b.y);
      for (const it of items) it.draw();
      drawActorLabels(draw);

      drawRoomLight(draw, indoors, clock);
      drawRoomVignette(draw, indoors, cx, cy);
      farm.drawPrompt(draw);
    } else {
      skywater.draw(
        view.w, view.h, cx, cy, clock, HORIZON_Y, L, rain,
        // The lake takes the local fog colour, so the water off the neon quay
        // is a different lake from the water off the keep.
        L.haze[0] < 0.35
          ? [L.haze[0] * 1.3 + 0.04, L.haze[1] * 1.2 + 0.10, L.haze[2] * 1.15 + 0.18]
          : mixRGB(col01(C.Water), col01(C.WaterSh), 0.45),
      );

      draw.ambient = L.ambient;
      draw.setSun(L, LIGHT_AMOUNT);
      draw.setLamps(collectLamps(map, cx, cy, L.night));
      draw.begin(cx, cy);
      beginActorLabels();

      drawGround(draw, map, cx, cy, clock, L);
      drawPuddles(draw, map, cx, cy);
      // Far city towers are a backdrop, not street furniture: drawn before
      // the y-sorted props so they stay behind the near blocks and actors.
      drawFarTowers(draw, map, cx, cy);
      drawReflections(draw, map, cx, cy, clock);

      // Reflections of anyone standing out over the water, drawn before the
      // characters so a reflection never covers the person casting it.
      for (const rp of net.players.values()) {
        if (overWater(rp.x, rp.y)) drawActorReflection(draw, rp, clock);
      }
      if (overWater(player.x, player.y)) drawActorReflection(draw, player, clock);

      const items: Renderable[] = [];
      for (const p of map.props) {
        // Far towers and puddles belong to the backdrop pass above, not to
        // the y-sort.
        if (p.kind === 'farblock' || p.kind === 'puddle') continue;
        // Cheap cull: props are sorted by y, but the x test is what saves the
        // draw calls on a wide map.
        if (p.x < cx - 60 || p.x > cx + view.w + 60) continue;
        if (p.y < cy - 80 || p.y > cy + view.h + 80) continue;
        items.push(propRenderable(draw, p, clock, L));
      }
      for (const r of farm.renderables(draw, map, plots(), clock)) items.push(r);

      for (const n of npcs) {
        if (n.x < cx - 60 || n.x > cx + view.w + 60) continue;
        if (n.y < cy - 80 || n.y > cy + view.h + 80) continue;
        // Name tags only when you are close enough to talk to them. Ten
        // permanent labels across a village is a debug view, not a game.
        const near = Math.hypot(n.x - player.x, n.y - player.y) < 78;
        items.push({ y: n.y, draw: () => drawActor(draw, n, L, clock, 1, near) });
      }
      for (const rp of net.players.values()) {
        items.push({
          y: rp.y,
          draw: () => {
            drawActor(draw, rp, L, clock, rp.fade);
            drawFishingLine(draw, rp, clock);
          },
        });
      }
      items.push({
        y: player.y,
        draw: () => {
          drawActor(draw, player, L, clock, 1, false);
          drawFishingLine(draw, player, clock);
        },
      });

      items.sort((a, b) => a.y - b.y);
      for (const it of items) it.draw();
      drawActorLabels(draw);

      fishing.drawWorld(draw, clock);
      drawLampLight(draw, map, clock, L);
      drawNeonWash(draw, map, cx, cy, clock);
      particles.draw(draw, L);
      farm.drawPrompt(draw);
    }

    // --- HUD, at full brightness and pinned to the screen
    draw.ambient = [1, 1, 1];
    draw.setUnlit();
    draw.camera(0, 0);
    // Conversation panels sit above the HUD but below the modal panels.
    for (const n of indoors ? peopleIn(indoors) : npcs) {
      n.drawPanel(draw, player.x, player.y);
    }
    fishing.drawHud(draw);
    ui.reeling = fishing.state === 'reel';
    ui.fishingBusy = fishing.busy;
    syncCastButton(
      fishing.state,
      fishing.state === 'bite' || (fishing.state === 'nibble' && fishing.reel.godaArmed),
    );
    const gStep = guideStep(guide);
    ui.draw(draw, {
      season: season.label,
      seasonDay: dayOfSeason(dayCount),
      coins: farm.coins,
      room: net.room,
      time,
      phase: phaseLabel(time),
      status: net.status,
      playerCount: net.players.size + 1,
      caught: player.caught,
      farm,
      spots: map.spots,
      L,
      board: net.board,
      myName: name,
      orders: dailyOrders,
      ordersDone: dailyOrders.filter((o) => o.done).length,
      ordersTotal: dailyOrders.length,
      ordersReady: dailyOrders.filter((o) => o.ready).length,
      guide: gStep
        ? { index: guideIndex(guide), total: GUIDE_STEPS.length, text: gStep.label }
        : undefined,
      title: currentTitle(farm.log),
      valley: currentValley(),
      lampion: lampionActive,
      cardBook,
    });

    // Last, so it covers the HUD. Drawn before it, the clock and the coin
    // purse and the control hints all showed through a full-screen overlay,
    // which reads as a UI bug rather than as a screen.
    creator.draw(draw);
    draw.flush();

    // --- present
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    post.draw(
      rt.tex, view.w, view.h,
      0.55 + L.night * 0.35,
      0.55,
      [1, 1, 1],
      L.night,
      fishing.flash * (reduceMotion ? 0.06 : 0.35),
    );
  }

  /** Grabs the frame straight off the GPU. `preserveDrawingBuffer` is off
   *  for performance, so toDataURL on the canvas would come back blank —
   *  reading the pixels in-frame is the only reliable way to capture. */
  function readFrame(): string {
    const w = canvas.width;
    const h = canvas.height;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d')!;
    const img = ctx.createImageData(w, h);
    // GL origin is bottom-left; flip into image order.
    for (let y = 0; y < h; y++) {
      const src = (h - 1 - y) * w * 4;
      img.data.set(px.subarray(src, src + w * 4), y * w * 4);
    }
    ctx.putImageData(img, 0, 0);
    return out.toDataURL('image/png');
  }

  requestAnimationFrame(frame);
}

/** Stable seed per door, so a room keeps its layout across sessions. */
function doorSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h | 0);
}

function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}

function clampInt(v: number, a: number, b: number): number {
  const n = Number.isFinite(v) ? Math.round(v) : a;
  return n < a ? a : n > b ? b : n;
}

function mixRGB(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Hand-drawn portraits load before the atlas is baked, because the atlas
 *  is a single texture built once. Nothing is fetched unless the manifest
 *  exists, so a project with no drawings in it pays nothing for this. */
async function start(): Promise<void> {
  let handDrawn: ReadonlyMap<string, PixelCanvas> = new Map();
  try {
    const res = await loadHandDrawn(
      (id) => LOOKS.findIndex((l) => l.id === id),
    );
    handDrawn = res.frames;
    for (const p of res.problems) console.warn(`[senja] gambar: ${p}`);
    if (res.frames.size > 0) {
      console.info(`[senja] pakai ${res.frames.size} potret gambar tangan`);
    }
  } catch (err) {
    // Art is an enhancement. Failing to load it must never stop the game.
    console.warn('[senja] gagal muat gambar tangan:', err);
  }
  boot(handDrawn);
}

start().catch((err) => {
  const veil = document.getElementById('veil');
  if (veil) {
    veil.innerHTML = `<div style="max-width:min(90vw,560px);font-size:13px;line-height:1.6;opacity:.85">
      <b>gagal jalan</b><br>${String((err as Error)?.message ?? err)}</div>`;
  }
  throw err;
});
