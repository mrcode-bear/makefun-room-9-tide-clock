// Room 9 entry point: boots the canvas, routes mouse and keyboard to the
// room's hotspots and panels, and runs the render loop. The rules live in
// state.js; this file only turns clicks into intentions and intentions
// into state changes, with a spoken answer for every click.

import {
  freshState, stageShot, say, give, has, useHint, ITEMS,
  SAFE_CODE, DIAL_ANSWER, DIAL_SYMBOLS, formatClock, elapsedSeconds,
} from "./state.js";
import { drawRoom, GEO, W, H } from "./room.js";
import { drawPanel, panelButtons } from "./panels.js";
import { drawHud, hudButtons } from "./hud.js";
import { sfx, toggleMute } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
document.body.classList.add("playing");

let state = freshState();
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) state = stageShot(state, shot);
// A frozen clock for screenshots, so the room renders identically.
const frozenT = shot ? 12.5 : null;

let hoverId = null;
let hoverButton = null;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function inside(point, box) {
  const w = box.w ?? box.r * 2;
  const h = box.h ?? box.r * 2;
  return point.x >= box.x && point.x <= box.x + w && point.y >= box.y && point.y <= box.y + h;
}

// Hotspots in click priority order: small, specific things first.
const HOTSPOTS = [
  "drawer", "safe", "vent", "fuseBox", "door", "clock",
  "painting", "shelf", "window", "plant", "cat", "rug", "desk",
];

function hotspotAt(point) {
  for (const id of HOTSPOTS) {
    if (inside(point, GEO[id])) return id;
  }
  return null;
}

function buttonAt(point) {
  const all = [...panelButtons(state), ...hudButtons(state)];
  return all.find((button) => inside(point, button)) ?? null;
}

function deny(text) {
  say(state, text);
  state.shake = performance.now();
  sfx.denied();
}

// --- The chain of locks, one intention at a time ---------------------------

function touchRug() {
  if (!state.flags.rugKeyTaken) {
    state.flags.rugKeyTaken = true;
    give(state, "brassKey");
    say(state, "Under the rug's corner: a brass key, still warm. The keeper hid it where feet would guard it.");
    sfx.pickup();
  } else {
    say(state, "Moon, wave, star, moon, wave, star — the rug's border repeats itself all the way round.");
    sfx.poke();
  }
}

function touchDrawer() {
  if (state.flags.drawerOpen) {
    state.panel = "note";
    say(state, "The keeper's note, again. It reads better the second time.");
    sfx.poke();
    return;
  }
  if (!has(state, "brassKey")) {
    deny("The desk drawer is locked. Its keyhole is brass, small, and smug about it.");
    return;
  }
  state.flags.drawerOpen = true;
  give(state, "screwdriver");
  give(state, "note");
  state.selected = null;
  say(state, "Lock 1 turns. Inside: a screwdriver, and a note in the keeper's hand.");
  sfx.keyTurn();
  setTimeout(() => sfx.drawer(), 220);
  setTimeout(() => { if (!state.panel) state.panel = "note"; }, 650);
}

function touchVent() {
  if (!state.flags.ventOpen) {
    if (!has(state, "screwdriver")) {
      deny("A vent cover, four flat-head screws. Fingernails will not do it.");
      return;
    }
    state.flags.ventOpen = true;
    state.selected = null;
    say(state, "Four screws, one cover, and behind it a spare fuse in a paper sleeve.");
    sfx.screw();
    return;
  }
  if (!has(state, "fuse") && !state.flags.fuseIn) {
    give(state, "fuse");
    say(state, "Spare fuse acquired. Glass, copper, and hope.");
    sfx.pickup();
  } else {
    say(state, "The vent sighs sea air. Nothing else is hiding in there.");
    sfx.poke();
  }
}

function touchFuseBox() {
  if (state.flags.fuseIn) {
    say(state, "The fuse hums. Somewhere, a keypad is awake and waiting.");
    sfx.poke();
    return;
  }
  if (!has(state, "fuse")) {
    deny("The fuse box is empty and dark. Whatever died at 9:47 died here first.");
    return;
  }
  state.flags.fuseIn = true;
  state.inventory = state.inventory.filter((item) => item !== "fuse");
  state.selected = null;
  say(state, "The fuse seats with a click. The lamp steadies — and the safe's keypad lights green.");
  sfx.fuseIn();
}

function touchSafe() {
  if (state.flags.safeOpen) {
    if (!has(state, "ironKey")) {
      give(state, "ironKey");
      say(state, "The iron door key, heavy as an argument. The padlock's other half.");
      sfx.pickup();
    } else {
      say(state, "Empty, apart from tide tables and a photograph face-down. Some things stay locked.");
      sfx.poke();
    }
    return;
  }
  state.panel = "keypad";
  state.keypadEntry = [];
  say(state, state.flags.fuseIn
    ? "The keypad glows. Three digits: the hour the light died."
    : "The safe's keypad is dark. It needs power before it needs a code.");
  sfx.poke();
}

function touchDoor() {
  if (state.flags.doorOpen) {
    state.panel = "ending";
    return;
  }
  if (!state.flags.chainOpen) {
    state.panel = "dials";
    say(state, "A chain, three symbol dials, and a padlock. The dials come first.");
    sfx.poke();
    return;
  }
  if (!has(state, "ironKey")) {
    deny("Chain's off, but the padlock still holds. It wants a heavy iron key.");
    return;
  }
  state.flags.doorOpen = true;
  state.finishedAt = performance.now();
  state.selected = null;
  say(state, "The padlock opens. Dawn, wet stone, and the whole sea going back out without you.");
  sfx.keyTurn();
  setTimeout(() => sfx.doorOpen(), 350);
  setTimeout(() => { state.panel = "ending"; }, 1400);
}

function touchClock() {
  state.panel = "clock";
  say(state, "The tide clock stopped at 9:47 and never started again.");
  sfx.poke();
}

const FLAVOUR = {
  window: "Rain, a high tide, and the other lighthouse sweeping its beam. Yours is the dark one.",
  painting: "A three-masted ship, painted from memory. The keeper missed the sea even while living in it.",
  shelf: "Tide tables, logbooks, and a jar of sea glass. One gap: the book being read when the light died.",
  plant: "A stubborn fern. It has survived three keepers and one flood.",
  cat: "The keeper's cat, asleep on the rug's border. It knows the combination and is not telling.",
  desk: "Logbook, cold tea, oil lamp. Someone left in a hurry, or was taken by the tide of events.",
};

function touchHotspot(id) {
  if (id === "rug") touchRug();
  else if (id === "drawer" || id === "desk") {
    if (id === "desk" && state.flags.drawerOpen) { say(state, FLAVOUR.desk); sfx.poke(); }
    else touchDrawer();
  }
  else if (id === "vent") touchVent();
  else if (id === "fuseBox") touchFuseBox();
  else if (id === "safe") touchSafe();
  else if (id === "door") touchDoor();
  else if (id === "clock") touchClock();
  else {
    say(state, FLAVOUR[id] ?? "Nothing there but lamplight.");
    sfx.poke();
  }
}

// --- Panel and HUD buttons --------------------------------------------------

function pressKeypad(label) {
  if (!state.flags.fuseIn) {
    deny("The keypad is dark. No power, no beeps, no safe.");
    return;
  }
  if (label === "C") {
    state.keypadEntry = [];
    sfx.beep(1);
    return;
  }
  if (label === "⌫") {
    state.keypadEntry.pop();
    sfx.beep(2);
    return;
  }
  const digit = Number(label);
  if (state.keypadEntry.length >= 3) return;
  state.keypadEntry.push(digit);
  sfx.beep(digit);
  if (state.keypadEntry.length === 3) {
    if (state.keypadEntry.every((d, i) => d === SAFE_CODE[i])) {
      state.flags.safeOpen = true;
      state.panel = null;
      state.keypadEntry = [];
      say(state, "9-4-7. Lock 2 gives with a deep clunk — and inside, an iron key on a hook. Click the safe.");
      sfx.safeOpen();
    } else {
      deny("Three dull buzzes. Not the hour the light died, then.");
      setTimeout(() => { state.keypadEntry = []; }, 450);
    }
  }
}

function turnDial(index) {
  const at = DIAL_SYMBOLS.indexOf(state.dials[index]);
  state.dials[index] = DIAL_SYMBOLS[(at + 1) % DIAL_SYMBOLS.length];
  say(state, `Dial ${index + 1}: ${state.dials[index]}.`);
  sfx.dialTurn();
}

function pullChain() {
  if (state.dials.every((symbol, i) => symbol === DIAL_ANSWER[i])) {
    state.flags.chainOpen = true;
    state.panel = null;
    say(state, "Moon, wave, star. Lock 3 falls in a bright heap of chain. Only the padlock remains.");
    sfx.chainFall();
  } else {
    deny("The chain rattles and holds. The rug's border disagrees with that order.");
  }
}

function pressButton(button) {
  const { id } = button;
  if (id === "closePanel") { state.panel = null; sfx.poke(); }
  else if (id === "hint") { useHint(state); sfx.hint(); }
  else if (id === "mute") { say(state, toggleMute() ? "Sound off. Just the rain in your head." : "Sound on. Rain, clicks, and consequences."); }
  else if (id.startsWith("key:")) pressKeypad(id.slice(4));
  else if (id.startsWith("dial:")) turnDial(Number(id.slice(5)));
  else if (id === "tryChain") pullChain();
  else if (id === "playAgain") { state = freshState(); say(state, "Locked in again. The light died at 9:47 — you know the rest."); }
  else if (id.startsWith("item:")) {
    const itemId = id.slice(5);
    if (itemId === "note") { state.panel = "note"; sfx.poke(); return; }
    state.selected = state.selected === itemId ? null : itemId;
    say(state, `${ITEMS[itemId].name}. ${ITEMS[itemId].blurb}`);
    sfx.poke();
  }
}

// Selected item + target: route to the same intentions as a plain click,
// so using an item and clicking its lock are one and the same gesture.
function useSelectedOn(hotspotId) {
  const item = state.selected;
  if (!item) return false;
  const pairs = {
    brassKey: ["drawer", "desk"],
    screwdriver: ["vent"],
    fuse: ["fuseBox"],
    ironKey: ["door"],
  };
  if ((pairs[item] ?? []).includes(hotspotId)) {
    touchHotspot(hotspotId);
    return true;
  }
  say(state, `The ${ITEMS[item].name.toLowerCase()} does not belong there.`);
  sfx.poke();
  return true;
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  hoverButton = buttonAt(point);
  hoverId = state.panel ? null : hotspotAt(point);
  canvas.style.cursor = hoverButton || hoverId ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  state.clicks += 1;
  state.lastActionAt = performance.now();
  const button = buttonAt(point);
  if (button) { pressButton(button); return; }
  if (state.panel) return; // clicks outside a panel do nothing, kindly
  const hotspot = hotspotAt(point);
  if (!hotspot) {
    say(state, "Stone, lamplight, and the sound of the tide. Try something that looks like it opens.");
    sfx.poke();
    return;
  }
  if (!useSelectedOn(hotspot)) touchHotspot(hotspot);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { state.panel = null; state.selected = null; return; }
  if (event.key.toLowerCase() === "h") { useHint(state); sfx.hint(); return; }
  if (state.panel === "keypad" && /^[0-9]$/.test(event.key)) pressKeypad(event.key);
  if (state.panel === "keypad" && event.key === "Backspace") pressKeypad("⌫");
});

// --- Render loop --------------------------------------------------------------

function frame(now) {
  const t = frozenT ?? now / 1000;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  const shakeAge = now - state.shake;
  if (state.shake && shakeAge < 320) {
    ctx.translate(Math.sin(shakeAge / 18) * 5 * (1 - shakeAge / 320), 0);
  }
  drawRoom(ctx, state, t, state.panel ? null : hoverId);
  ctx.restore();
  drawHud(ctx, state, t);
  drawPanel(ctx, state, t, { formatClock, elapsedSeconds });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A read-only peek for play-testing in a browser console.
window.room9 = () => state;
