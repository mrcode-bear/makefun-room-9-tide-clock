// Room 9 state: the keeper's room, its three locks, and the one chain of
// clues that opens them. Every rule of the game lives here; drawing lives
// in room.js / panels.js / hud.js and never decides anything.
//
// The chain, in the order a player can work it out:
//   1. A brass key glints under the rug's lifted corner.
//   2. The brass key opens the desk drawer (LOCK 1): a screwdriver and the
//      keeper's note — "every lock is set to the hour the light died".
//   3. The screwdriver opens the wall vent: a spare fuse.
//   4. The fuse wakes the fuse box, so the safe's keypad lights up.
//   5. The tide clock stopped at 9:47, the hour the light died, so the
//      safe keypad (LOCK 2) takes 9-4-7 and gives up the iron door key.
//   6. The door chain's three symbol dials (LOCK 3) follow the rug's
//      border, read left to right: moon, wave, star.
//   7. The iron key turns the padlock. Dawn. Out.

export const SAFE_CODE = [9, 4, 7];
export const DIAL_ANSWER = ["moon", "wave", "star"];
export const DIAL_SYMBOLS = ["moon", "wave", "star", "shell", "bell", "key"];

export const ITEMS = {
  brassKey: { name: "Brass key", blurb: "Warm from the rug. It smells of lamp oil." },
  screwdriver: { name: "Screwdriver", blurb: "Flat head, chewed handle. The keeper's favourite." },
  note: { name: "Keeper's note", blurb: "“Every lock is set to the hour the light died.”" },
  fuse: { name: "Spare fuse", blurb: "Glass, copper, and hope. Rated for one lighthouse." },
  ironKey: { name: "Iron door key", blurb: "Heavy enough to argue with the tide." },
};

export function freshState() {
  return {
    startedAt: performance.now(),
    finishedAt: null,
    clicks: 0,
    hintsUsed: 0,
    message: "The light died at 9:47. The tide is coming in, and Room 9 is locked from the inside.",
    messageAt: performance.now(),
    inventory: [],
    selected: null,
    panel: null, // "keypad" | "dials" | "note" | "clock" | "ending"
    keypadEntry: [],
    dials: ["shell", "bell", "key"],
    flags: {
      rugKeyTaken: false,
      drawerOpen: false,
      ventOpen: false,
      fuseIn: false,
      safeOpen: false,
      chainOpen: false,
      doorOpen: false,
    },
    lastActionAt: performance.now(),
    shake: 0,
    flash: null, // { kind: "good" | "bad", at }
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
  state.lastActionAt = performance.now();
}

export function give(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function has(state, itemId) {
  return state.inventory.includes(itemId);
}

export function locksOpen(state) {
  const f = state.flags;
  return (f.drawerOpen ? 1 : 0) + (f.safeOpen ? 1 : 0) + (f.chainOpen ? 1 : 0);
}

export function elapsedSeconds(state) {
  const end = state.finishedAt ?? performance.now();
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// One hint at a time, always the next link in the chain, so a stalled
// player is nudged rather than handed the whole solution.
export function nextHint(state) {
  const f = state.flags;
  if (!f.rugKeyTaken) return "Something under the rug's lifted corner is catching the lamplight.";
  if (!f.drawerOpen) return "The brass key looks desk-drawer sized. Try the drawer under the lamp.";
  if (!f.ventOpen) return "Four flat-head screws hold the vent cover. You are carrying exactly that shape.";
  if (!f.fuseIn) return "The fuse box beside the door is dark and empty. It wants the spare fuse.";
  if (!f.safeOpen) return "The note says every lock keeps the hour the light died. The tide clock stopped at 9:47 — the keypad wants three digits.";
  if (!f.chainOpen) return "Read the rug's border left to right: moon, wave, star. Turn the chain dials to match.";
  if (!f.doorOpen) return "Chain's off. The iron key and the padlock have been waiting for each other.";
  return "You are out. The tide can have the room.";
}

export function useHint(state) {
  state.hintsUsed += 1;
  say(state, `Hint: ${nextHint(state)}`);
}

// Staged scenes for the entry screenshots (?shot=...). These set real game
// state and let the real renderer draw it; nothing is composited.
export function stageShot(state, shot) {
  const now = performance.now();
  state.startedAt = now - 161000;
  if (shot === "cover") {
    state.flags.rugKeyTaken = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.fuseIn = true;
    give(state, "brassKey");
    give(state, "screwdriver");
    give(state, "note");
    // Cover scene: the whole room in one frame — clock clue, glowing safe
    // keypad, chained door with its dials, rug border, inventory below.
    state.panel = null;
    say(state, "Power's back and the safe keypad is awake. Three digits: the hour the light died.");
  } else if (shot === "note") {
    state.flags.rugKeyTaken = true;
    state.flags.drawerOpen = true;
    give(state, "brassKey");
    give(state, "screwdriver");
    give(state, "note");
    state.panel = "note";
    say(state, "Inside the drawer: a screwdriver, and the keeper's handwriting.");
  } else if (shot === "dials") {
    state.flags.rugKeyTaken = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.fuseIn = true;
    state.flags.safeOpen = true;
    give(state, "brassKey");
    give(state, "screwdriver");
    give(state, "note");
    give(state, "ironKey");
    state.dials = ["moon", "wave", "shell"];
    state.panel = "dials";
    say(state, "The chain wants the rug's border: moon, wave… and one more turn.");
  } else if (shot === "escape") {
    state.flags.rugKeyTaken = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.fuseIn = true;
    state.flags.safeOpen = true;
    state.flags.chainOpen = true;
    state.flags.doorOpen = true;
    give(state, "brassKey");
    give(state, "screwdriver");
    give(state, "note");
    give(state, "ironKey");
    state.dials = [...DIAL_ANSWER];
    state.clicks = 23;
    state.finishedAt = state.startedAt + 161000;
    state.panel = "ending";
    say(state, "Dawn, wet stone, and the whole sea going back out without you.");
  }
  state.messageAt = now;
  state.lastActionAt = now;
  return state;
}
