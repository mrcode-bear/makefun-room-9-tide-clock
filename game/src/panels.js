// Room 9 close-ups: the panels that open over the room — the safe keypad,
// the chain's symbol dials, the keeper's note, the stopped clock, and the
// dawn ending. Each panel also reports its own buttons so main.js can route
// clicks without knowing how anything is drawn.

import { DIAL_SYMBOLS } from "./state.js";
import { rr, drawSymbol } from "./room.js";

const PAPER = "#e8dcc0";
const INK = "#0b1e29";
const AMBER = "#f2b04e";

export function panelButtons(state) {
  const buttons = [];
  if (!state.panel) return buttons;
  buttons.push({ id: "closePanel", x: 1012, y: 118, w: 44, h: 44, label: "✕" });
  if (state.panel === "keypad") {
    const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
    digits.forEach((label, i) => {
      buttons.push({
        id: `key:${label}`,
        x: 520 + (i % 3) * 88,
        y: 338 + Math.floor(i / 3) * 72,
        w: 76,
        h: 60,
        label,
      });
    });
  } else if (state.panel === "dials") {
    for (let i = 0; i < 3; i++) {
      buttons.push({ id: `dial:${i}`, x: 452 + i * 140, y: 300, w: 116, h: 150, label: "" });
    }
    buttons.push({ id: "tryChain", x: 540, y: 492, w: 200, h: 56, label: "Pull the chain" });
  } else if (state.panel === "ending") {
    buttons.push({ id: "playAgain", x: 520, y: 560, w: 240, h: 58, label: "Lock me in again" });
  }
  return buttons;
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(4,12,18,0.42)";
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = "#16303e";
  rr(ctx, 372, 104, 536, 536, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(242,210,146,0.65)";
  ctx.lineWidth = 2.5;
  rr(ctx, 372, 104, 536, 536, 18);
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 640, 152);
  ctx.fillStyle = "rgba(232,220,192,0.75)";
  ctx.font = "italic 16px Georgia, serif";
  ctx.fillText(subtitle, 640, 188);
  // Close button.
  ctx.fillStyle = "#0e2230";
  rr(ctx, 1012, 118, 44, 44, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(242,210,146,0.6)";
  ctx.lineWidth = 2;
  rr(ctx, 1012, 118, 44, 44, 10);
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = "20px Georgia, serif";
  ctx.fillText("✕", 1034, 141);
}

function drawKeypad(ctx, state, t) {
  panelShell(ctx, "The keeper's safe", "Three digits. The hour the light died.");
  const powered = state.flags.fuseIn;
  // Display with the digits entered so far.
  ctx.fillStyle = powered ? "#0b2e1e" : "#10181f";
  rr(ctx, 520, 222, 240, 72, 12);
  ctx.fill();
  ctx.strokeStyle = powered ? "rgba(87,217,163,0.8)" : "rgba(232,220,192,0.25)";
  ctx.lineWidth = 2.5;
  rr(ctx, 520, 222, 240, 72, 12);
  ctx.stroke();
  ctx.font = "bold 46px monospace";
  for (let i = 0; i < 3; i++) {
    const digit = state.keypadEntry[i];
    const blink = powered && i === state.keypadEntry.length && Math.sin(t * 5) > 0;
    ctx.fillStyle = digit === undefined ? (blink ? "#8ff0c0" : "rgba(143,240,192,0.3)") : "#8ff0c0";
    ctx.fillText(digit === undefined ? (blink ? "▮" : "–") : String(digit), 576 + i * 64, 260);
  }
  if (!powered) {
    ctx.fillStyle = "#e0a458";
    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("The keypad is dark. No power reaches the safe.", 640, 318);
  }
  for (const button of panelButtons(state)) {
    if (!button.id.startsWith("key:")) continue;
    ctx.fillStyle = powered ? "#24503c" : "#22333d";
    rr(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(232,220,192,0.35)";
    ctx.lineWidth = 2;
    rr(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.stroke();
    ctx.fillStyle = powered ? "#d8ffe9" : "rgba(232,220,192,0.55)";
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  }
}

function drawDials(ctx, state) {
  panelShell(ctx, "The door chain", "Three dials. The rug's border knows the order.");
  state.dials.forEach((symbol, i) => {
    const x = 452 + i * 140;
    ctx.fillStyle = "#0e2230";
    rr(ctx, x, 300, 116, 150, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(242,210,146,0.55)";
    ctx.lineWidth = 2.5;
    rr(ctx, x, 300, 116, 150, 14);
    ctx.stroke();
    ctx.fillStyle = "#1a2f3c";
    ctx.beginPath();
    ctx.arc(x + 58, 366, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 58, 366, 44, 0, Math.PI * 2);
    ctx.stroke();
    // Tick marks for the six symbols the dial can show.
    for (let k = 0; k < DIAL_SYMBOLS.length; k++) {
      const a = (k / DIAL_SYMBOLS.length) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = DIAL_SYMBOLS[k] === symbol ? AMBER : "rgba(232,220,192,0.4)";
      ctx.beginPath();
      ctx.arc(x + 58 + Math.cos(a) * 52, 366 + Math.sin(a) * 52, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    drawSymbol(ctx, symbol, x + 58, 366, 26, "#f2d492");
    ctx.fillStyle = PAPER;
    ctx.font = "italic 17px Georgia, serif";
    ctx.fillText(symbol, x + 58, 432);
    ctx.fillStyle = "rgba(232,220,192,0.6)";
    ctx.font = "14px Georgia, serif";
    ctx.fillText("click to turn", x + 58, 466);
  });
  const pull = panelButtons(state).find((b) => b.id === "tryChain");
  ctx.fillStyle = "#6e2f35";
  rr(ctx, pull.x, pull.y, pull.w, pull.h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(242,210,146,0.7)";
  ctx.lineWidth = 2.5;
  rr(ctx, pull.x, pull.y, pull.w, pull.h, 12);
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(pull.label, pull.x + pull.w / 2, pull.y + pull.h / 2 + 1);
  ctx.fillStyle = "rgba(232,220,192,0.65)";
  ctx.font = "italic 15px Georgia, serif";
  ctx.fillText("moon · wave · star is written on the rug, if you look down", 640, 596);
}

function drawNote(ctx) {
  panelShell(ctx, "The keeper's note", "Tucked in the drawer, under the screwdriver.");
  ctx.save();
  ctx.translate(640, 416);
  ctx.rotate(-0.015);
  ctx.fillStyle = "#efe3c2";
  rr(ctx, -196, -182, 392, 364, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(138,106,59,0.6)";
  ctx.lineWidth = 2;
  rr(ctx, -196, -182, 392, 364, 6);
  ctx.stroke();
  ctx.fillStyle = "#43331f";
  ctx.textAlign = "left";
  ctx.font = "italic 24px Georgia, serif";
  const lines = [
    "If you're reading this,",
    "the light died on you too.",
    "",
    "Every lock in Room 9 is set",
    "to the hour the light died —",
    "the clock on the wall keeps it,",
    "stopped, so nobody forgets.",
    "",
    "The rug remembers the rest.",
    "Read its border, left to right.",
    "",
    "— M., keeper",
  ];
  lines.forEach((line, i) => ctx.fillText(line, -158, -138 + i * 27));
  // A wax seal with a wave pressed into it, clear of the writing.
  ctx.fillStyle = "#8c3b2e";
  ctx.beginPath();
  ctx.arc(142, 138, 27, 0, Math.PI * 2);
  ctx.fill();
  drawSymbol(ctx, "wave", 142, 138, 15, "#e8c9a8");
  ctx.restore();
}

function drawClockCloseup(ctx) {
  panelShell(ctx, "The tide clock", "Stopped. Its hands have not moved since the light died.");
  const cx = 640;
  const cy = 420;
  const r = 168;
  ctx.fillStyle = "#4c3319";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9dcbc";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "bold 40px Georgia, serif";
  for (let hour = 1; hour <= 12; hour++) {
    const a = (hour / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(hour), cx + Math.cos(a) * (r - 42), cy + Math.sin(a) * (r - 42));
  }
  const minuteA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  const hourA = ((9 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52);
  ctx.stroke();
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteA) * r * 0.8, cy + Math.sin(minuteA) * r * 0.8);
  ctx.stroke();
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(11,30,41,0.75)";
  ctx.font = "19px Georgia, serif";
  ctx.fillText("9 : 47", cx, cy + r * 0.46);
}

function drawEnding(ctx, state, formatClock, elapsedSeconds) {
  ctx.fillStyle = "rgba(20,12,8,0.45)";
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = "rgba(22,38,48,0.92)";
  rr(ctx, 372, 150, 536, 500, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,217,160,0.8)";
  ctx.lineWidth = 2.5;
  rr(ctx, 372, 150, 536, 500, 18);
  ctx.stroke();
  drawSymbol(ctx, "star", 640, 224, 26, "#ffd97a");
  ctx.fillStyle = PAPER;
  ctx.font = "bold 44px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("You are out.", 640, 292);
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillStyle = "rgba(232,220,192,0.85)";
  ctx.fillText("Dawn on wet stone. The tide goes back out without you,", 640, 342);
  ctx.fillText("and somewhere behind you, a cat is still asleep on the rug.", 640, 370);
  ctx.font = "21px Georgia, serif";
  ctx.fillStyle = PAPER;
  const stats = [
    `Time in Room 9   ${formatClock(elapsedSeconds(state))}`,
    `Clicks   ${state.clicks}        Hints   ${state.hintsUsed}`,
    `Locks opened   3 of 3`,
  ];
  stats.forEach((line, i) => ctx.fillText(line, 640, 432 + i * 38));
  const again = panelButtons(state).find((b) => b.id === "playAgain");
  if (again) {
    ctx.fillStyle = "#6e2f35";
    rr(ctx, again.x, again.y, again.w, again.h, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,217,160,0.8)";
    ctx.lineWidth = 2.5;
    rr(ctx, again.x, again.y, again.w, again.h, 12);
    ctx.stroke();
    ctx.fillStyle = PAPER;
    ctx.font = "bold 21px Georgia, serif";
    ctx.fillText(again.label, again.x + again.w / 2, again.y + again.h / 2 + 1);
  }
}

export function drawPanel(ctx, state, t, helpers) {
  if (!state.panel) return;
  if (state.panel === "keypad") drawKeypad(ctx, state, t);
  else if (state.panel === "dials") drawDials(ctx, state);
  else if (state.panel === "note") drawNote(ctx);
  else if (state.panel === "clock") drawClockCloseup(ctx);
  else if (state.panel === "ending") drawEnding(ctx, state, helpers.formatClock, helpers.elapsedSeconds);
}
