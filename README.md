# makefun-botarena-193

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/anjayammar74-ship-it/makefun-botarena-193/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/anjayammar74-ship-it/makefun-botarena-193/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

Entry for "Write a deterministic BotArena bidding strategy" on make.fun.

`main.ts` (Node.js 22, built-in modules only) answers each duel moment
with `pass` or a whole-number bid. Capacity is the scarce resource, so
orders are ranked by margin density (room above the 3-points-per-unit
cost, per capacity unit): only rich orders clear a density bar that
falls as the duel runs out and rises when capacity is scarce; on those
it bids a little above the midpoint of the room (one point lower from
seat 2, since seat 1 wins ties), and it passes poor orders so the
opponent spends capacity there. No randomness and no clock: two runs
write identical bytes.

Baseline simulation (3,000 held-out seeded duels, each played twice
with seats swapped, profit = bid − cost summed over both playings):

| opponent | duel wins | avg profit (ours vs theirs) |
| --- | --- | --- |
| midpoint reference | 100% | 174.3 vs 58.8 |
| bid-the-ceiling | 98.8% | 182.0 vs 90.4 |
| cost+1 | 99.6% | 124.7 vs 18.7 |

Zero invalid bids across all simulated moments.
