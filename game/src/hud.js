// Room 9 HUD: the title bar with the tide timer and lock count, the
// message line that answers every click, and the inventory shelf along
// the bottom showing what you have found. Buttons report their geometry
// the same way panels do, so main.js routes all clicks in one place.

import { ITEMS, locksOpen, elapsedSeconds, formatClock } from "./state.js";
import { rr, drawKeyShape, drawFuseShape } from "./room.js";
import { isMuted } from "./audio.js";

const PAPER = "#e8dcc0";
const AMBER = "#f2b04e";

export const INVENTORY_Y = 704;
export const SLOT = 76;

export function hudButtons(state) {
  const buttons = [
    { id: "hint", x: 1018, y: 14, w: 112, h: 40, label: "Hint (H)" },
    { id: "mute", x: 1142, y: 14, w: 112, h: 40, label: isMuted() ? "Sound: off" : "Sound: on" },
  ];
  state.inventory.forEach((itemId, i) => {
    buttons.push({
      id: `item:${itemId}`,
      x: 238 + i * (SLOT + 12),
      y: INVENTORY_Y + 10,
      w: SLOT,
      h: SLOT,
      label: ITEMS[itemId].name,
    });
  });
  return buttons;
}

function drawItemIcon(ctx, itemId, cx, cy) {
  if (itemId === "brassKey") drawKeyShape(ctx, cx, cy, 27, "#f2c14e");
  else if (itemId === "ironKey") drawKeyShape(ctx, cx, cy, 30, "#d8dde2");
  else if (itemId === "fuse") drawFuseShape(ctx, cx, cy, 24);
  else if (itemId === "screwdriver") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.7);
    ctx.fillStyle = "#8c3b2e";
    rr(ctx, -30, -8, 34, 16, 7);
    ctx.fill();
    ctx.fillStyle = "#c8ccd2";
    ctx.fillRect(4, -3, 30, 6);
    ctx.fillStyle = "#9fb2bd";
    ctx.beginPath();
    ctx.moveTo(34, -4);
    ctx.lineTo(42, 0);
    ctx.lineTo(34, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (itemId === "note") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.06);
    ctx.fillStyle = "#efe3c2";
    rr(ctx, -22, -28, 44, 56, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(67,51,31,0.7)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-14, -16 + i * 11);
      ctx.lineTo(14 - (i % 2) * 7, -16 + i * 11);
      ctx.stroke();
    }
    ctx.fillStyle = "#8c3b2e";
    ctx.beginPath();
    ctx.arc(11, 17, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawHud(ctx, state, t) {
  // Title bar.
  ctx.fillStyle = "rgba(7,19,27,0.82)";
  ctx.fillRect(0, 0, 1280, 66);
  ctx.fillStyle = "rgba(242,210,146,0.5)";
  ctx.fillRect(0, 66, 1280, 2);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = PAPER;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("ROOM 9", 26, 34);
  ctx.font = "italic 17px Georgia, serif";
  ctx.fillStyle = "rgba(232,220,192,0.8)";
  ctx.fillText("— the tide clock", 148, 36);
  // Tide timer and lock count, centre.
  ctx.textAlign = "center";
  ctx.fillStyle = PAPER;
  ctx.font = "bold 24px monospace";
  ctx.fillText(formatClock(elapsedSeconds(state)), 560, 34);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "rgba(232,220,192,0.75)";
  ctx.fillText("tide rising", 560, 56);
  const opened = locksOpen(state);
  for (let i = 0; i < 3; i++) {
    const lx = 668 + i * 52;
    ctx.strokeStyle = i < opened ? "#57d9a3" : "rgba(232,220,192,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(lx, 28, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = i < opened ? "#57d9a3" : AMBER;
    rr(ctx, lx - 13, 28, 26, 24, 5);
    ctx.fill();
    ctx.fillStyle = "#0b1e29";
    ctx.beginPath();
    ctx.arc(lx, 39, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "rgba(232,220,192,0.75)";
  ctx.fillText(`locks ${opened} of 3`, 720, 60);
  // Hint and sound buttons.
  for (const button of hudButtons(state)) {
    if (button.id !== "hint" && button.id !== "mute") continue;
    const stalled = button.id === "hint"
      && !state.flags.doorOpen
      && performance.now() - state.lastActionAt > 45000;
    ctx.fillStyle = stalled && Math.sin(t * 4) > 0 ? "#6e2f35" : "#16303e";
    rr(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(242,210,146,0.6)";
    ctx.lineWidth = 2;
    rr(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.stroke();
    ctx.fillStyle = PAPER;
    ctx.font = "16px Georgia, serif";
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  }
  // Message line: every click gets an answer, fading in.
  const age = performance.now() - state.messageAt;
  ctx.fillStyle = "rgba(7,19,27,0.86)";
  rr(ctx, 190, 648, 900, 44, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(242,210,146,0.35)";
  ctx.lineWidth = 1.6;
  rr(ctx, 190, 648, 900, 44, 12);
  ctx.stroke();
  ctx.globalAlpha = Math.min(1, age / 220);
  ctx.fillStyle = PAPER;
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText(state.message, 640, 671);
  ctx.globalAlpha = 1;
  // Inventory shelf.
  ctx.fillStyle = "rgba(7,19,27,0.88)";
  ctx.fillRect(0, INVENTORY_Y, 1280, 96);
  ctx.fillStyle = "rgba(242,210,146,0.5)";
  ctx.fillRect(0, INVENTORY_Y, 1280, 2);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(232,220,192,0.85)";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("INVENTORY", 26, INVENTORY_Y + 34);
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillStyle = "rgba(232,220,192,0.6)";
  ctx.fillText(state.inventory.length ? "click an item, then its lock" : "nothing yet — look around", 26, INVENTORY_Y + 58);
  if (!state.inventory.length) {
    ctx.strokeStyle = "rgba(232,220,192,0.25)";
    ctx.setLineDash([6, 6]);
    rr(ctx, 238, INVENTORY_Y + 10, SLOT, SLOT, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const button of hudButtons(state)) {
    if (!button.id.startsWith("item:")) continue;
    const itemId = button.id.slice(5);
    const selected = state.selected === itemId;
    ctx.fillStyle = selected ? "#3d3423" : "#16303e";
    rr(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? AMBER : "rgba(242,210,146,0.45)";
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.stroke();
    drawItemIcon(ctx, itemId, button.x + SLOT / 2, button.y + 30);
    ctx.fillStyle = PAPER;
    ctx.font = "12.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(ITEMS[itemId].name, button.x + SLOT / 2, button.y + SLOT - 11);
  }
  // Controls reminder, bottom right.
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(232,220,192,0.55)";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("click objects · H hint · Esc close", 1254, INVENTORY_Y + 52);
}
