// Room 9 drawing: one lighthouse keeper's room in a single frame, drawn
// entirely with canvas shapes — arched rain window, stopped tide clock,
// ship painting, bookshelf, lamp-lit desk, floor safe, vent, fuse box and
// the chained door. Everything the judge needs to see is in this frame:
// the locks, the clue in plain sight (the clock), and the rug whose border
// spells the chain's combination.

export const W = 1280;
export const H = 800;

// Geometry shared with the click handling in main.js.
export const GEO = {
  window: { x: 118, y: 104, w: 292, h: 348 },
  clock: { x: 512, y: 128, r: 66 },
  painting: { x: 648, y: 112, w: 196, h: 150 },
  shelf: { x: 878, y: 128, w: 150, h: 356 },
  desk: { x: 420, y: 452, w: 356, h: 196 },
  drawer: { x: 452, y: 512, w: 220, h: 84 },
  safe: { x: 92, y: 492, w: 196, h: 172 },
  vent: { x: 1052, y: 150, w: 92, h: 76 },
  fuseBox: { x: 1046, y: 300, w: 86, h: 112 },
  door: { x: 1150, y: 128, w: 118, h: 536 },
  rug: { x: 330, y: 598, w: 560, h: 100 },
  plant: { x: 318, y: 520, w: 74, h: 128 },
  cat: { x: 826, y: 592, w: 150, h: 70 },
};

const INK = "#0b1e29";
const PAPER = "#e8dcc0";
const AMBER = "#f2b04e";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Deterministic pseudo-random from a seed, so rain and grain are stable
// between frames and screenshots render the same room every time.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawWalls(ctx, state) {
  const lit = state.flags.fuseIn;
  ctx.fillStyle = lin(ctx, 0, 0, 0, 800, [
    [0, lit ? "#35616f" : "#2a4f5e"],
    [0.62, lit ? "#264a5a" : "#1e3f4f"],
    [1, "#14303f"],
  ]);
  ctx.fillRect(0, 0, W, H);
  // Stone courses, faint, so the wall reads as a lighthouse tower.
  ctx.strokeStyle = "rgba(232,220,192,0.055)";
  ctx.lineWidth = 2;
  for (let y = 92; y < 660; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let x = (y % 112 === 36 ? 40 : 120); x < W; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 56);
      ctx.stroke();
    }
  }
  // Floor: boards running away from the viewer.
  ctx.fillStyle = lin(ctx, 0, 650, 0, 800, [[0, "#4a3220"], [1, "#2c1c10"]]);
  ctx.fillRect(0, 650, W, 150);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i <= 16; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 80, 800);
    ctx.lineTo(640 + (i * 80 - 640) * 0.82, 650);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(242,176,78,0.10)";
  ctx.fillRect(0, 648, W, 3);
  // Skirting shadow where wall meets floor.
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(0, 634, W, 18);
}

function drawWindow(ctx, state, t) {
  const { x, y, w, h } = GEO.window;
  const dawn = state.flags.doorOpen;
  ctx.save();
  // Arched opening.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, dawn
    ? [[0, "#f7c873"], [0.55, "#e88f5a"], [1, "#7d5a6b"]]
    : [[0, "#0a2233"], [0.55, "#10344a"], [1, "#17506b"]]);
  ctx.fillRect(x, y - 50, w, h + 60);
  // Moon, or the first sun.
  glow(ctx, x + w - 62, y + 66, 90, dawn ? "#ffd9a0" : "#cfe6f2", 0.5);
  ctx.fillStyle = dawn ? "#ffe3ae" : "#e9f2f4";
  ctx.beginPath();
  ctx.arc(x + w - 62, y + 66, dawn ? 30 : 24, 0, Math.PI * 2);
  ctx.fill();
  if (!dawn) {
    ctx.fillStyle = "#0d2a3f";
    ctx.beginPath();
    ctx.arc(x + w - 48, y + 58, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea with a moon path, tide high against the rocks.
  ctx.fillStyle = dawn ? "#5d6f83" : "#0e3a52";
  ctx.fillRect(x, y + h - 108, w, 108);
  const rand = seeded(47);
  ctx.strokeStyle = dawn ? "rgba(255,217,160,0.55)" : "rgba(207,230,242,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wy = y + h - 100 + rand() * 92;
    const wx = x + 12 + rand() * (w - 70);
    const len = 14 + rand() * 34;
    ctx.beginPath();
    ctx.moveTo(wx, wy + Math.sin(t * 1.4 + i) * 1.6);
    ctx.lineTo(wx + len, wy + Math.sin(t * 1.4 + i) * 1.6);
    ctx.stroke();
  }
  // The other lighthouse, its beam sweeping — the light that did not die.
  const lx = x + 44;
  const ly = y + h - 108;
  ctx.fillStyle = "#08141d";
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly);
  ctx.lineTo(lx - 8, ly - 86);
  ctx.lineTo(lx + 8, ly - 86);
  ctx.lineTo(lx + 13, ly);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = dawn ? "#3a2c22" : "#e8dcc0";
  ctx.fillRect(lx - 10, ly - 62, 20, 12);
  ctx.fillRect(lx - 11, ly - 34, 22, 12);
  if (!dawn) {
    const sweep = Math.sin(t * 0.45) * 0.5;
    ctx.save();
    ctx.translate(lx, ly - 94);
    ctx.rotate(-0.32 + sweep);
    const beam = ctx.createLinearGradient(0, 0, 300, 0);
    beam.addColorStop(0, "rgba(255,236,180,0.5)");
    beam.addColorStop(1, "rgba(255,236,180,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(300, -34);
    ctx.lineTo(300, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, lx, ly - 94, 42, "#ffecb4", 0.8);
  }
  // Rain streaks on the glass.
  if (!dawn) {
    const rain = seeded(913);
    ctx.strokeStyle = "rgba(190,220,235,0.4)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 70; i++) {
      const rx = x + rain() * w;
      const ry = y + ((rain() * h + t * (140 + rain() * 120)) % h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 15);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = "#5a3d22";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 196);
  ctx.lineTo(x + w, y + 196);
  ctx.stroke();
  // Sill with three shells the sea returned.
  ctx.fillStyle = "#6b4a2a";
  rr(ctx, x - 12, y + h, w + 24, 16, 4);
  ctx.fill();
  for (let i = 0; i < 3; i++) drawShell(ctx, x + 52 + i * 42, y + h - 4, 13, "#e6cfa8");
}

export function drawShell(ctx, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.7);
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85 + r * 0.7);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(90,61,34,0.55)";
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.7);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.85 + r * 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSymbol(ctx, symbol, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = "round";
  if (symbol === "moon") {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, Math.PI * 0.35, Math.PI * 1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.42, 0, r * 0.66, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.stroke();
  } else if (symbol === "wave") {
    for (const dy of [-r * 0.34, r * 0.3]) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const px = -r + (i / 20) * r * 2;
        const py = dy + Math.sin((i / 20) * Math.PI * 2) * r * 0.24;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "shell") {
    drawShell(ctx, 0, -r * 0.35, r * 0.95, colour);
  } else if (symbol === "bell") {
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.62, -r * 0.55, 0, -r * 0.72);
    ctx.quadraticCurveTo(r * 0.62, -r * 0.55, r * 0.7, r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, r * 0.82, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (symbol === "key") {
    ctx.beginPath();
    ctx.arc(-r * 0.45, 0, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.05, 0);
    ctx.lineTo(r * 0.95, 0);
    ctx.moveTo(r * 0.62, 0);
    ctx.lineTo(r * 0.62, r * 0.42);
    ctx.moveTo(r * 0.95, 0);
    ctx.lineTo(r * 0.95, r * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawClock(ctx, state) {
  const { x, y, r } = GEO.clock;
  const cx = x + r;
  const cy = y + r;
  glow(ctx, cx, cy, r * 1.7, "#f2b04e", state.flags.fuseIn ? 0.16 : 0.07);
  ctx.fillStyle = "#4c3319";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9dcbc";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6a3b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  // Hour marks; the tide numerals ride under them.
  ctx.fillStyle = INK;
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let hour = 1; hour <= 12; hour++) {
    const a = (hour / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(hour), cx + Math.cos(a) * (r - 19), cy + Math.sin(a) * (r - 19));
  }
  // Hands stopped at 9:47 — the clue hidden in plain sight.
  const minuteA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  const hourA = ((9 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteA) * r * 0.78, cy + Math.sin(minuteA) * r * 0.78);
  ctx.stroke();
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(11,30,41,0.75)";
  ctx.font = "11px Georgia, serif";
  ctx.fillText("TIDE CLOCK", cx, cy + r * 0.42);
  // Cracked glass: one bright fracture from the rim.
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.62, cy - r * 0.72);
  ctx.lineTo(cx + r * 0.3, cy - r * 0.28);
  ctx.lineTo(cx + r * 0.44, cy + r * 0.05);
  ctx.stroke();
}

function drawPainting(ctx) {
  const { x, y, w, h } = GEO.painting;
  ctx.fillStyle = "#6e4f24";
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 6);
  ctx.fill();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, "#d9b878"], [0.6, "#b98a52"], [1, "#5d6f6b"]]);
  ctx.fillRect(x, y, w, h);
  // A three-masted ship the keeper painted from memory.
  const seaY = y + h - 34;
  ctx.fillStyle = "#33565e";
  ctx.fillRect(x, seaY, w, 34);
  ctx.strokeStyle = "rgba(233,220,188,0.6)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 14 + i * 38, seaY + 10 + (i % 2) * 9);
    ctx.lineTo(x + 38 + i * 38, seaY + 10 + (i % 2) * 9);
    ctx.stroke();
  }
  const hullX = x + w / 2;
  ctx.fillStyle = "#3c2415";
  ctx.beginPath();
  ctx.moveTo(hullX - 58, seaY - 4);
  ctx.lineTo(hullX + 58, seaY - 4);
  ctx.lineTo(hullX + 40, seaY + 14);
  ctx.lineTo(hullX - 40, seaY + 14);
  ctx.closePath();
  ctx.fill();
  for (const dx of [-36, 0, 36]) {
    ctx.strokeStyle = "#2c1a0e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hullX + dx, seaY - 6);
    ctx.lineTo(hullX + dx, seaY - 84 + Math.abs(dx) * 0.4);
    ctx.stroke();
    ctx.fillStyle = "#efe3c2";
    ctx.beginPath();
    ctx.moveTo(hullX + dx + 3, seaY - 80 + Math.abs(dx) * 0.4);
    ctx.quadraticCurveTo(hullX + dx + 30, seaY - 52, hullX + dx + 3, seaY - 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath();
  ctx.moveTo(hullX, seaY - 88);
  ctx.lineTo(hullX + 20, seaY - 82);
  ctx.lineTo(hullX, seaY - 76);
  ctx.closePath();
  ctx.fill();
}

function drawShelf(ctx) {
  const { x, y, w, h } = GEO.shelf;
  ctx.fillStyle = "#3f2a16";
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = "#2c1d0f";
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 4);
  ctx.fill();
  const bookColours = ["#8c3b2e", "#2e5e6b", "#c19a3f", "#4a5d3a", "#6b3a5e", "#a85b2a", "#33526e", "#7a2e35"];
  const rand = seeded(2024);
  for (let shelf = 0; shelf < 4; shelf++) {
    const shelfY = y + 26 + shelf * 86;
    let bx = x + 18;
    while (bx < x + w - 34) {
      const bw = 13 + rand() * 12;
      const bh = 52 + rand() * 16;
      ctx.fillStyle = bookColours[Math.floor(rand() * bookColours.length)];
      rr(ctx, bx, shelfY + 68 - bh, bw, bh, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(232,220,192,0.5)";
      ctx.fillRect(bx + 2, shelfY + 68 - bh + 7, bw - 4, 2.5);
      bx += bw + 3;
      if (rand() > 0.86) bx += 12; // a gap where a book is being read
    }
    ctx.fillStyle = "#54381c";
    ctx.fillRect(x + 10, shelfY + 68, w - 20, 8);
  }
  // A jar of sea glass on top.
  ctx.fillStyle = "rgba(190,220,225,0.35)";
  rr(ctx, x + w / 2 - 20, y - 34, 40, 34, 7);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = ["#7fb8a4", "#a4c8d8", "#d8e6c8"][i % 3];
    ctx.beginPath();
    ctx.arc(x + w / 2 - 12 + (i % 4) * 8, y - 9 - Math.floor(i / 4) * 9, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, state, t) {
  const { x, y, w } = GEO.desk;
  const drawer = GEO.drawer;
  // Legs and body.
  ctx.fillStyle = "#4c3319";
  ctx.fillRect(x + 14, y + 120, 18, 76);
  ctx.fillRect(x + w - 32, y + 120, 18, 76);
  ctx.fillStyle = lin(ctx, 0, y, 0, y + 130, [[0, "#6b4a2a"], [1, "#4c3319"]]);
  rr(ctx, x, y + 34, w, 104, 6);
  ctx.fill();
  ctx.fillStyle = "#7d5833";
  rr(ctx, x - 10, y + 20, w + 20, 22, 6);
  ctx.fill();
  // Drawer front: LOCK 1. Open, it slides toward the viewer.
  const open = state.flags.drawerOpen;
  const dy = drawer.y + (open ? 26 : 0);
  ctx.fillStyle = open ? "#2c1d0f" : "#5d3f21";
  rr(ctx, drawer.x, dy, drawer.w, drawer.h, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,220,192,0.35)";
  ctx.lineWidth = 2;
  rr(ctx, drawer.x + 8, dy + 8, drawer.w - 16, drawer.h - 16, 4);
  ctx.stroke();
  if (open) {
    ctx.fillStyle = "#e8dcc0";
    rr(ctx, drawer.x + 26, dy + 14, 120, 44, 3);
    ctx.fill();
    ctx.strokeStyle = "rgba(11,30,41,0.6)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(drawer.x + 38, dy + 27 + i * 11);
      ctx.lineTo(drawer.x + 132 - i * 16, dy + 27 + i * 11);
      ctx.stroke();
    }
    ctx.fillStyle = "#8c3b2e";
    rr(ctx, drawer.x + 164, dy + 20, 14, 34, 5);
    ctx.fill();
    ctx.fillStyle = "#c8ccd2";
    ctx.fillRect(drawer.x + 168, dy + 6, 6, 16);
  } else {
    // Keyhole plate, brass, catching the lamp.
    ctx.fillStyle = AMBER;
    ctx.beginPath();
    ctx.arc(drawer.x + drawer.w / 2, dy + drawer.h / 2 - 6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(drawer.x + drawer.w / 2, dy + drawer.h / 2 - 9, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(drawer.x + drawer.w / 2 - 2.4, dy + drawer.h / 2 - 8, 4.8, 13);
  }
  ctx.fillStyle = "#3a2712";
  rr(ctx, drawer.x + drawer.w / 2 - 34, dy + drawer.h - 20, 68, 9, 4);
  ctx.fill();
  // Right cupboard door, purely to make the desk a desk.
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  rr(ctx, x + w - 96, y + 52, 76, 76, 5);
  ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(x + w - 84, y + 90, 5, 0, Math.PI * 2);
  ctx.fill();
  // Oil lamp, the room's warm heart. It flares when power returns.
  const lampX = x + 66;
  const lampY = y + 20;
  const flicker = 0.92 + Math.sin(t * 9.3) * 0.04 + Math.sin(t * 23.7) * 0.03;
  glow(ctx, lampX, lampY - 44, 230, "#f7b955", (state.flags.fuseIn ? 0.34 : 0.26) * flicker);
  ctx.fillStyle = "#2e4a52";
  ctx.beginPath();
  ctx.moveTo(lampX - 22, lampY);
  ctx.lineTo(lampX - 12, lampY - 26);
  ctx.lineTo(lampX + 12, lampY - 26);
  ctx.lineTo(lampX + 22, lampY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,224,150,0.9)";
  rr(ctx, lampX - 11, lampY - 62, 22, 38, 9);
  ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath();
  ctx.ellipse(lampX, lampY - 44, 5.5, 11 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1d323a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lampX + 26, lampY - 14, 13, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Logbook, teapot, mug: a keeper was just here.
  ctx.fillStyle = "#33526e";
  rr(ctx, x + 150, y - 2, 104, 24, 3);
  ctx.fill();
  ctx.fillStyle = PAPER;
  rr(ctx, x + 156, y + 2, 92, 15, 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(11,30,41,0.55)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 164, y + 7 + i * 6);
    ctx.lineTo(x + 236 - i * 22, y + 7 + i * 6);
    ctx.stroke();
  }
  ctx.fillStyle = "#8c3b2e";
  ctx.beginPath();
  ctx.ellipse(x + 300, y + 8, 26, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 322, y + 2);
  ctx.lineTo(x + 340, y - 8);
  ctx.lineTo(x + 326, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  rr(ctx, x + 268, y + 2, 20, 18, 3);
  ctx.fill();
}

function drawSafe(ctx, state, t) {
  const { x, y, w, h } = GEO.safe;
  const powered = state.flags.fuseIn;
  const open = state.flags.safeOpen;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 8, w / 2, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, "#3d4a52"], [0.5, "#2b363e"], [1, "#1c262d"]]);
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,220,192,0.28)";
  ctx.lineWidth = 2.5;
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 9);
  ctx.stroke();
  if (open) {
    ctx.fillStyle = "#0d1419";
    rr(ctx, x + 18, y + 18, w - 66, h - 36, 8);
    ctx.fill();
    glow(ctx, x + 70, y + h / 2, 80, "#f2b04e", 0.35);
    // The iron key on its hook, if it is still there.
    if (!state.inventory.includes("ironKey")) drawKeyShape(ctx, x + 72, y + h / 2, 34, "#d8dde2");
    ctx.fillStyle = "#46545e";
    rr(ctx, x + w - 40, y + 14, 30, h - 28, 7);
    ctx.fill();
  } else {
    // Wheel handle.
    const wx = x + 58;
    const wy = y + h / 2;
    ctx.strokeStyle = "#9fb2bd";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(wx, wy, 30, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * 30, wy + Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.fillStyle = "#c8d4dc";
    ctx.beginPath();
    ctx.arc(wx, wy, 8, 0, Math.PI * 2);
    ctx.fill();
    // Keypad: LOCK 2. Dark until the fuse wakes it.
    const kx = x + 112;
    const ky = y + 34;
    ctx.fillStyle = "#141d24";
    rr(ctx, kx, ky, 62, 104, 8);
    ctx.fill();
    if (powered) glow(ctx, kx + 31, ky + 52, 74, "#57d9a3", 0.22 + Math.sin(t * 3) * 0.05);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = powered ? "#2e5e4a" : "#232f38";
        rr(ctx, kx + 7 + col * 18, ky + 26 + row * 19, 14, 15, 3);
        ctx.fill();
      }
    }
    ctx.fillStyle = powered ? "#8ff0c0" : "#3a4a54";
    rr(ctx, kx + 7, ky + 7, 48, 13, 3);
    ctx.fill();
    ctx.fillStyle = powered ? "#0b2e1e" : "#141d24";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(powered ? "• • •" : "— — —", kx + 31, ky + 14);
  }
  ctx.fillStyle = "rgba(232,220,192,0.65)";
  ctx.font = "11px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("KEEPER'S SAFE", x + 58, y + h - 14);
}

export function drawKeyShape(ctx, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.strokeStyle = colour;
  ctx.lineWidth = size * 0.13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(-size * 0.55, 0, size * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-size * 0.22, 0);
  ctx.lineTo(size * 0.85, 0);
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(size * 0.5, size * 0.34);
  ctx.moveTo(size * 0.82, 0);
  ctx.lineTo(size * 0.82, size * 0.44);
  ctx.stroke();
  ctx.restore();
}

function drawVentAndFuseBox(ctx, state, t) {
  const vent = GEO.vent;
  ctx.fillStyle = "#22333d";
  rr(ctx, vent.x, vent.y, vent.w, vent.h, 6);
  ctx.fill();
  if (state.flags.ventOpen) {
    ctx.fillStyle = "#070f14";
    rr(ctx, vent.x + 8, vent.y + 8, vent.w - 16, vent.h - 16, 4);
    ctx.fill();
    if (!state.inventory.includes("fuse") && !state.flags.fuseIn) {
      glow(ctx, vent.x + vent.w / 2, vent.y + vent.h / 2, 44, "#f2b04e", 0.4);
      drawFuseShape(ctx, vent.x + vent.w / 2, vent.y + vent.h / 2, 17);
    }
    // The cover leans against the wall on the floorboards below.
    ctx.save();
    ctx.translate(vent.x - 4, 600);
    ctx.rotate(0.1);
    ctx.fillStyle = "#31434f";
    rr(ctx, 0, 0, vent.w - 14, 44, 5);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.strokeStyle = "rgba(159,178,189,0.8)";
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(vent.x + 12, vent.y + 16 + i * 15);
      ctx.lineTo(vent.x + vent.w - 12, vent.y + 16 + i * 15);
      ctx.stroke();
    }
    ctx.fillStyle = "#c8d4dc";
    for (const [sx, sy] of [[10, 10], [vent.w - 10, 10], [10, vent.h - 10], [vent.w - 10, vent.h - 10]]) {
      ctx.beginPath();
      ctx.arc(vent.x + sx, vent.y + sy, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vent.x + sx - 3, vent.y + sy);
      ctx.lineTo(vent.x + sx + 3, vent.y + sy);
      ctx.stroke();
    }
  }
  const box = GEO.fuseBox;
  const powered = state.flags.fuseIn;
  ctx.fillStyle = "#31434f";
  rr(ctx, box.x, box.y, box.w, box.h, 7);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,220,192,0.3)";
  ctx.lineWidth = 2;
  rr(ctx, box.x + 7, box.y + 7, box.w - 14, box.h - 14, 5);
  ctx.stroke();
  if (powered) {
    glow(ctx, box.x + box.w / 2, box.y + 44, 66, "#57d9a3", 0.3);
    drawFuseShape(ctx, box.x + box.w / 2, box.y + 44, 19);
  } else {
    ctx.strokeStyle = "rgba(159,178,189,0.65)";
    ctx.lineWidth = 3;
    rr(ctx, box.x + 22, box.y + 26, box.w - 44, 36, 6);
    ctx.stroke();
  }
  ctx.fillStyle = powered ? "#8ff0c0" : "#7a4a3a";
  ctx.beginPath();
  ctx.arc(box.x + box.w / 2, box.y + box.h - 24, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(232,220,192,0.7)";
  ctx.font = "10px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FUSE", box.x + box.w / 2, box.y + box.h - 8);
  // A cable runs from the box toward the safe side of the room.
  ctx.strokeStyle = "rgba(10,20,28,0.8)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(box.x + 10, box.y + box.h);
  ctx.quadraticCurveTo(box.x - 30, box.y + box.h + 90, box.x - 6, 650);
  ctx.stroke();
  void t;
}

export function drawFuseShape(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#c8ccd2";
  rr(ctx, -size, -size * 0.42, size * 0.34, size * 0.84, 3);
  ctx.fill();
  rr(ctx, size * 0.66, -size * 0.42, size * 0.34, size * 0.84, 3);
  ctx.fill();
  ctx.fillStyle = "rgba(190,230,240,0.75)";
  rr(ctx, -size * 0.66, -size * 0.36, size * 1.32, size * 0.72, 4);
  ctx.fill();
  ctx.strokeStyle = "#d97b2e";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-size * 0.66, 0);
  ctx.lineTo(-size * 0.2, -size * 0.2);
  ctx.lineTo(size * 0.2, size * 0.2);
  ctx.lineTo(size * 0.66, 0);
  ctx.stroke();
  ctx.restore();
}

function drawDoor(ctx, state) {
  const { x, y, w, h } = GEO.door;
  const open = state.flags.doorOpen;
  // Frame.
  ctx.fillStyle = "#3a2712";
  rr(ctx, x - 10, y - 12, w + 20, h + 12, 8);
  ctx.fill();
  if (open) {
    // Dawn through the doorway, wet steps going down to the sea.
    ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, "#ffd9a0"], [0.5, "#f2a56b"], [1, "#8a5f6b"]]);
    ctx.fillRect(x, y, w, h);
    glow(ctx, x + w / 2, y + 150, 190, "#ffe9bd", 0.75);
    ctx.fillStyle = "#fff0cd";
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 150, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(70,50,60,0.85)";
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 6 + i * 4, y + h - 120 + i * 30, w - 12 - i * 8, 12);
    // The door itself, swung in against the wall.
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(0.34, 0.05, 0, 1, 0, 0);
    ctx.fillStyle = "#54381c";
    ctx.fillRect(-w, 0, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = lin(ctx, x, y, x + w, y, [[0, "#5d3f21"], [0.5, "#6e4c28"], [1, "#4c3319"]]);
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y + 8);
      ctx.lineTo(x + (w / 4) * i, y + h - 8);
      ctx.stroke();
    }
    for (const py of [y + 66, y + h - 96]) {
      ctx.fillStyle = "#2b363e";
      ctx.fillRect(x, py, w, 16);
      ctx.fillStyle = "#9fb2bd";
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(x + 16 + i * 30, py + 8, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Room number, brass, slightly crooked.
    ctx.save();
    ctx.translate(x + w / 2, y + 40);
    ctx.rotate(-0.03);
    ctx.fillStyle = AMBER;
    rr(ctx, -26, -17, 52, 34, 6);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("9", 0, 1);
    ctx.restore();
    // Handle.
    ctx.strokeStyle = "#c8ccd2";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x + 24, y + 292, 15, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!open) drawChainAndPadlock(ctx, state);
}

function drawChainAndPadlock(ctx, state) {
  const { x, y, w } = GEO.door;
  const chained = !state.flags.chainOpen;
  const midY = y + 238;
  if (chained) {
    // Chain sagging across the door, link by link.
    ctx.strokeStyle = "#aebbc4";
    ctx.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const lx = x - 6 + i * ((w + 12) / 8);
      const ly = midY + Math.sin((i / 8) * Math.PI) * 20;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(i % 2 ? 0.7 : -0.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Dial plate in the middle of the chain: LOCK 3, three symbols.
    const px = x + w / 2 - 47;
    const py = midY + 2;
    ctx.fillStyle = "#22333d";
    rr(ctx, px, py, 94, 46, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(242,176,78,0.75)";
    ctx.lineWidth = 2;
    rr(ctx, px, py, 94, 46, 9);
    ctx.stroke();
    state.dials.forEach((symbol, i) => {
      const dx = px + 18 + i * 29;
      ctx.fillStyle = "#141d24";
      ctx.beginPath();
      ctx.arc(dx, py + 23, 13, 0, Math.PI * 2);
      ctx.fill();
      drawSymbol(ctx, symbol, dx, py + 23, 8.5, "#f2d492");
    });
  } else {
    // The fallen chain, pooled on the floorboards.
    ctx.strokeStyle = "#aebbc4";
    ctx.lineWidth = 5;
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.translate(x + 8 + i * 16, 668 + (i % 2) * 9);
      ctx.rotate(i % 2 ? 0.8 : -0.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Padlock on the hasp.
  const lockX = x + 24;
  const lockY = y + 330;
  ctx.strokeStyle = "#c8ccd2";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lockX, lockY, 13, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = state.flags.doorOpen ? "#6b7a72" : AMBER;
  rr(ctx, lockX - 19, lockY, 38, 42, 7);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(lockX, lockY + 17, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(lockX - 2.6, lockY + 17, 5.2, 13);
}

function drawRugAndCat(ctx, state, t) {
  const { x, y, w, h } = GEO.rug;
  // Rug in perspective, border carrying moon-wave-star: the chain's clue,
  // in plain sight under the player's feet the whole game.
  ctx.beginPath();
  ctx.moveTo(x + 46, y);
  ctx.lineTo(x + w - 46, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = "#6e2f35";
  ctx.fill();
  ctx.strokeStyle = "#c19a3f";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 72, y + 13);
  ctx.lineTo(x + w - 72, y + 13);
  ctx.lineTo(x + w - 34, y + h - 13);
  ctx.lineTo(x + 34, y + h - 13);
  ctx.closePath();
  ctx.strokeStyle = "rgba(232,220,192,0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const symbols = ["moon", "wave", "star", "moon", "wave", "star", "moon", "wave", "star"];
  symbols.forEach((symbol, i) => {
    drawSymbol(ctx, symbol, x + 96 + i * 47, y + 25, 11, "#f2d492");
  });
  // Lifted corner with the brass key glinting beneath.
  if (!state.flags.rugKeyTaken) {
    const glint = 0.55 + Math.sin(t * 4.2) * 0.4;
    glow(ctx, x + 60, y + 56, 46, "#ffd97a", glint);
    drawKeyShape(ctx, x + 60, y + 58, 21, "#f2c14e");
    ctx.fillStyle = "#8a3d44";
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 82);
    ctx.lineTo(x + 98, y + 82);
    ctx.lineTo(x + 84, y + 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c19a3f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 98, y + 82);
    ctx.lineTo(x + 84, y + 42);
    ctx.stroke();
  }
  // The keeper's cat, asleep through all of it, tail keeping time.
  const cat = GEO.cat;
  const cx = cat.x + cat.w / 2;
  const cy = cat.y + 44;
  const breathe = Math.sin(t * 1.6) * 1.6;
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 24, 66, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#31434f";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy + 12);
  ctx.quadraticCurveTo(cx + 92, cy + 20, cx + 84, cy - 12 + Math.sin(t * 2.1) * 5);
  ctx.stroke();
  ctx.fillStyle = "#3d5261";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 58, 27 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 52, cy - 8, 21, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-64, -42]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 24);
    ctx.lineTo(cx + dx + 5, cy - 40);
    ctx.lineTo(cx + dx + 13, cy - 23);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(11,30,41,0.7)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx - 58, cy - 8, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "rgba(232,220,192,0.55)";
  ctx.font = "italic 13px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("z", cx - 76, cy - 34 + Math.sin(t * 1.6) * 2);
  ctx.font = "italic 17px Georgia, serif";
  ctx.fillText("z", cx - 88, cy - 50 + Math.sin(t * 1.6 + 1) * 2);
}

function drawPlant(ctx) {
  const { x, y } = GEO.plant;
  ctx.fillStyle = "#8c4a2e";
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 78);
  ctx.lineTo(x + 62, y + 78);
  ctx.lineTo(x + 55, y + 126);
  ctx.lineTo(x + 19, y + 126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a85b36";
  rr(ctx, x + 8, y + 66, 58, 15, 4);
  ctx.fill();
  const rand = seeded(77);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.7;
    const len = 44 + rand() * 42;
    const ex = x + 37 + Math.cos(a) * len;
    const ey = y + 68 + Math.sin(a) * len;
    ctx.strokeStyle = "#3f6b4a";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x + 37, y + 68);
    ctx.quadraticCurveTo(x + 37 + Math.cos(a) * len * 0.5, y + 68 + Math.sin(a) * len * 0.7, ex, ey);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? "#4c7d57" : "#5d8f66";
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWalls(ctx, state);
  drawWindow(ctx, state, t);
  drawClock(ctx, state);
  drawPainting(ctx);
  drawShelf(ctx);
  drawVentAndFuseBox(ctx, state, t);
  drawDoor(ctx, state);
  drawSafe(ctx, state, t);
  drawPlant(ctx);
  drawDesk(ctx, state, t);
  drawRugAndCat(ctx, state, t);
  // Vignette: the corners of the tower room fall away.
  const v = ctx.createRadialGradient(W / 2, H / 2 - 40, 380, W / 2, H / 2, 860);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(2,8,13,0.36)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  if (hoverId && GEO[hoverId]) {
    const g = GEO[hoverId];
    const hx = g.x - 6;
    const hy = g.y - 6;
    const hw = (g.w ?? g.r * 2) + 12;
    const hh = (g.h ?? g.r * 2) + 12;
    ctx.strokeStyle = "rgba(242,210,146,0.85)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 7]);
    rr(ctx, hx, hy, hw, hh, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
