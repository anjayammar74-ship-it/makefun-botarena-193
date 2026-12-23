// BotArena bidding strategy — short note on how it chooses a bid.
//
// Cost is 3 points per capacity unit, so an order of size s costs 3*s and
// the room above cost is ceiling - 3*s. If there is no room, or the size
// exceeds the capacity left, the only legal move is pass.
//
// Capacity (24 units) is the scarce resource across 30 orders, so orders
// are ranked by margin density: room per capacity unit. Only rich orders
// (small size, high ceiling) clear the density bar; on those the bot bids
// a little above the midpoint of the room, keeping most of the margin
// while still undercutting a ceiling bidder, and from seat 2 it bids one
// point lower, because seat 1 wins equal bids. On a poor order it
// passes, letting the opponent spend capacity there while saving its own
// for richer orders still to come. The density bar falls as the duel
// runs out (unused capacity is worth nothing) and rises when capacity is
// scarce relative to the orders left. Late, with capacity to spare, it
// bids near cost to convert leftover units into any positive margin.
//
// Everything is a pure function of the five numbers on the line: no
// randomness, no clock, so two runs write identical bytes.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

// Tuned by self-play simulation against ceiling, cost+1 and midpoint bots
// (see README for the recorded baseline numbers).
const RICH_FRACTION = 0.58; // share of the room bid on a rich order
const BASE_BAR = 3.6; // margin-density bar (room per unit) early on
const LATE_BAR = 2.2; // bar on the last orders

function decide(m: Moment): string {
  const cost = 3 * m.size;
  const room = m.ceiling - cost;
  if (room <= 0 || m.size > m.capacity) return "pass";

  const ordersLeft = 31 - m.order; // including this order, 1..30
  const density = room / m.size;

  // Capacity pressure: units per remaining order. Around 0.8 at the
  // start (24/30); lower means scarcer, higher means surplus.
  const capPerOrder = m.capacity / ordersLeft;

  // The bar interpolates from BASE_BAR to LATE_BAR as orders run out,
  // and shifts up when capacity is scarce, down when it is plentiful.
  const progress = (m.order - 1) / 29; // 0 at order 1, 1 at order 30
  let bar = BASE_BAR + (LATE_BAR - BASE_BAR) * progress;
  if (capPerOrder < 0.55) bar += 0.7;
  else if (capPerOrder < 0.8) bar += 0.3;
  else if (capPerOrder > 1.6) bar -= 0.55;
  else if (capPerOrder > 1.15) bar -= 0.3;

  // Surplus endgame: enough capacity for roughly every order left, so
  // take any positive margin at the lowest winning-style price.
  const surplus = m.capacity >= 3 * ordersLeft;
  if (density < bar && !surplus) return "pass";

  let fraction = RICH_FRACTION;
  if (surplus) fraction = 0.12;
  else if (density >= bar * 2) fraction = 0.52; // very rich: shade lower to secure it
  else if (density < bar * 1.25) fraction = 0.95; // marginal: only at near-ceiling margin

  let bid = cost + Math.max(1, Math.floor(fraction * room));
  if (m.seat === 2) bid -= 1; // seat 1 wins ties; undercut by one
  if (bid <= cost) bid = cost + 1;
  if (bid > m.ceiling) bid = m.ceiling;
  return String(bid);
}

function main(): void {
  const inputDir: string = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names: string[] = readdirSync(inputDir)
    .filter((name: string) => name.endsWith(".in"))
    .sort();
  for (const name of names) {
    const text: string = readFileSync(join(inputDir, name), "utf8");
    const lines: string[] = text.split("\n").filter((line: string) => line.trim() !== "");
    const n: number = lines.length > 0 ? parseInt(lines[0].trim(), 10) : 0;
    const answers: string[] = [];
    for (let i = 0; i < n; i++) {
      const parts: number[] = (lines[i + 1] || "")
        .trim()
        .split(/\s+/)
        .map((part: string) => parseInt(part, 10));
      const moment: Moment = {
        order: parts[0],
        size: parts[1],
        ceiling: parts[2],
        capacity: parts[3],
        seat: parts[4],
      };
      answers.push(decide(moment));
    }
    const outName: string = name.slice(0, -3) + ".out";
    writeFileSync(join(outputDir, outName), answers.join("\n") + "\n", "utf8");
  }
}

main();
