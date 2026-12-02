[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ArthasJ617/sprout-seasons-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ArthasJ617/sprout-seasons-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sprout Seasons — a snack & cake gardening game

An original gardening game built for the make.fun bounty
**“Make the best gardening game”** ($100, 50 paid places,
deadline 2 Dec 2026 22:00 UTC / 3 Dec 06:00 CST). See the bounty at
[make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200).

It plays **offline in a desktop browser from its own static files** —
no network requests, no CDN, no external assets. All art is drawn in
code (canvas pixel art + emoji) and all sounds are synthesised with
WebAudio.

QQ Farm style: there are **no vegetables** — you plant **mystery
seeds** that grow into surprise **snacks and cakes**, and you can
visit your neighbours' farms to **steal** their ripe treats (they
steal from you too!).

## How to play

| Action | How |
|---|---|
| Buy a mystery seed | Shop panel, or keys `1`–`3` to pick a tier up |
| Plant | Click an empty garden plot with a seed in hand |
| Water | Key `W` (watering can), then click a plot |
| Harvest | Key `H`, then click a gold-glowing mature treat |
| Visit a neighbour | “Visit” button on a neighbour card |
| Steal | Key `S` (steal mode, while visiting), then click a ripe treat |
| Encyclopedia | Key `E` (jumps to the Snack Encyclopedia) |
| Next day | `Space` / `N`, or the “Next Day” button |
| Sound on/off | `M` |
| Close a neighbour visit | `Esc` or “Back Home” |

- Mystery seeds grow as wrapped gifts: gift → sprout → rising dough
  → mature. The snack inside stays hidden until it ripens (or is
  harvested), when a reveal card shows what you got.
- Watered gifts grow overnight: 3 watered nights to ripen. Each snack
  has a favourite season and grows one extra stage per watered night
  in it; winter is slow for everything. Rain waters everything free.
- 4 seasons × 7 days = 28 days. After day 28 a season-end summary
  shows harvest, steals, encyclopedia progress, coins earned, score
  and a gardener grade.

## Mystery seeds & odds

| Seed | Cost | Common | Rare | Epic | Legendary |
|---|---|---|---|---|---|
| 🎁 Ordinary Mystery Seed | 10 🪙 | 80% | 18% | 2% | 0% |
| 🎁 Medium Mystery Seed | 25 🪙 | 45% | 40% | 13% | 2% |
| 🎁 High Mystery Seed | 60 🪙 | 10% | 45% | 35% | 10% |

The odds are shown in the Shop next to each seed. The exact snack is
rolled when you plant; every snack inside one rarity is equally likely.

## Snack & cake catalogue (14 items)

| Rarity | Snack | Sell price |
|---|---|---|
| Common | 🍟 Potato Chips | 8 🪙 |
| Common | 🍪 Cookies | 10 🪙 |
| Common | 🍬 Candy | 6 🪙 |
| Common | 🍿 Popcorn | 9 🪙 |
| Rare | 🍩 Donut | 25 🪙 |
| Rare | 🧁 Cupcake | 30 🪙 |
| Rare | 🍫 Chocolate Bar | 28 🪙 |
| Rare | 🍡 Macaron | 35 🪙 |
| Epic | 🍰 Strawberry Cake | 80 🪙 |
| Epic | 🍥 Matcha Roll | 90 🪙 |
| Epic | 🧀 Cheese Tart | 75 🪙 |
| Epic | 🍮 Tiramisu | 85 🪙 |
| Legendary | 🎂 Golden Birthday Cake | 250 🪙 |
| Legendary | 🌈 Rainbow Mille-Crepe | 300 🪙 |

Rarer snacks sell for much more. Coins feed back into buying better
mystery seeds. Selling gives score (10× the sell price).

## Neighbours & stealing (QQ Farm style)

- Three NPC neighbours: **Momo the Bunny** 🐰 (no guard dog),
  **Bobo the Bear** 🐻 (sleepy guard dog, 25% catch chance),
  **Lulu the Cat** 🐱 (fierce guard dog, 40% catch chance).
- Visit a neighbour's farm (6 plots, always at least 2 ripe treats),
  turn on Steal Mode (`S`) and click a ripe treat to take it.
  **Limit: 3 steals per neighbour per day.** A caught steal fails
  but does not use up your limit. Stolen snacks count for the
  encyclopedia and can be sold.
- **Neighbours steal from you too:** every night each neighbour has
  a 35% chance to try to take one of your ripe treats. Everything is
  written in the Steal Log.
- **Protect yourself** (Shop → Farm Upgrades): Wooden Fence
  (100 🪙) and Guard Dog (150 🪙) make night-time thefts much less
  likely — a blocked thief is logged too.

## Encyclopedia (图鉴)

The Snack Encyclopedia lists all 14 snacks. Undiscovered ones show as
locked “?” silhouettes; the first harvest (or steal!) of a snack
unlocks its entry with name, icon, rarity, sell price and how many
times you have collected it. The header shows collected / total
(e.g. “2 / 14”). Selling a snack never erases its entry.

## What is on screen

- Garden beds with treats at several stages of growth
  (gift / sprout / rising / mature, mature glows gold)
- A watering can in hand (HUD chip + toolbar, key `W`)
- Seed inventory (mystery seed counts) and harvest inventory
  (per-snack counts, sell prices, Sell 1 / Sell All)
- Season calendar: 4 seasons × 7 days, current day highlighted,
  growth multiplier per season
- Mystery Seed Shop with odds, Neighbours panel with Steal Log,
  Snack Encyclopedia, Farm Upgrades

## Files

```
game/index.html     — the whole game, self-contained (HTML + CSS + JS)
main.ts             — Node 22, no dependencies: copies game/ to out/
                    and writes out/dossier.md
scripts/test.mjs    — Playwright test: plays the game, checks for
                    console errors and external requests, takes the
                    screenshots
screenshots/       — 4 real renders of the game (see below)
README.md           — this file
package.json        — Playwright dev dependency for the test only
```

## Build / verify

```sh
node --version        # 22+ (tested on 24.22.1)
node main.ts          # copies game/ -> out/, writes out/dossier.md
node scripts/test.mjs # headless-Chromium playthrough + screenshots
# then open out/index.html in a desktop browser
```

The test uses the cached Chrome-for-Testing headless shell
(`~/.cache/chrome-headless-shell/.../chrome-headless-shell`) via
`CHROME_PATH` if set, since Playwright's own browser CDN is blocked
by the VM egress proxy. It buys all three seed tiers, plants, waters,
advances days, harvests a random treat, steals from a neighbour, opens
the encyclopedia, sells everything (coins must increase), and runs to
the season-end summary — with zero console/page errors and zero
external network requests.

## Screenshots

- `01-planting-watering-can.png` — shop with three mystery seeds, planted gifts, watering can in hand
- `02-multiple-growth-stages.png` — visiting Momo's farm: ripe treats + sprouting gifts, steal mode
- `03-inventory-and-calendar.png` — encyclopedia + harvest inventory + neighbours + season calendar
- `04-season-end-summary.png` — season-end summary after day 28
