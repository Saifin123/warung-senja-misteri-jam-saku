# Warung Senja — Misteri Jam Saku

An original point-and-click mystery game for make.fun's
**"Make the best point and click game"** bounty ($100, 50 places paid).
Built with an AI coding agent, played offline in a desktop browser from static files.

## The story

Dusk falls on Pak Darto's coffee stall — and his late father's silver pocket watch
is gone. Talk to Pak Darto, wake the orange cat, find the coin under its mat, wake
the old radio with it, and follow the song's hint to the brass key in the sugar jar.
Open the glass cabinet, take the watch, and give it back before night falls.

## How to play

- **Mouse:** click anything that glows — people, objects, the cat.
- **Inventory:** click an item in the strip at the bottom to hold it, then click
  something in the scene to use it there. Keys `1`–`6` pick items, `Esc` lets go.
- **Dialogue:** click (or `Space` / `Enter`) to turn the page.
- **Goal:** find the pocket watch and return it to Pak Darto. Your time and move
  count are shown at the top; the fastest finish is remembered in this browser.

The chain, in short: Pak Darto → cat → coin → radio (with the coin) → sugar jar
(key) → glass cabinet (with the key) → pocket watch → Pak Darto.

## Run it locally

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

or open `game/index.html` through any static server. No build step, no network
request: `game/index.html` plus its ES modules under `game/src/`.

## Screenshots

`shots.json` names the three staged shots; each is a real render of the game's own
code, driven by the same clicks a player makes (`game/src/shots.js`):

| File | Scene |
| --- | --- |
| `screenshots/1-start.jpg` | Title screen over the warung at dusk |
| `screenshots/2-play.jpg` | Mid-game: dialogue line, hotspots glowing, two objects in the inventory strip |
| `screenshots/3-end.jpg` | The watch found — win screen with time and moves |

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `game/` — the playable game (see `game/src/` for one job per file: `config`,
  `world` for the rules, `render` for all the painting, `input`, `shots`, `main`).
- `screenshots/` — the three staged screenshots above.
- `LICENSE` — MIT.

## Status — what is done, what is left

Done and verified 7 December 2026 (WIB): the game is complete and playable;
all three screenshots are real 1280×720 renders under 256 KiB; `main.ts` builds
`dossier.json` cleanly; the kit's own `check` passes `competition_open`,
`snapshot`, `license_osi` and `entrypoint`. Only `transcripts_present` fails,
as expected before submission.

Still needed before the deadline, **7 December 2026 20:00 UTC (8 December 03:00 WIB)**:

1. **GitHub username** — the repository must be created under the entrant's own
   GitHub account, after the bounty opened (6 December 2026 20:00 UTC).
2. **Approval to create a Solana keypair** for make.fun — the payout wallet and
   the account that signs the entry. (No private key or seed phrase is ever
   shared in chat; the keypair file stays on this machine.)
3. Re-download the kit first — the copy used here is level 146, the site is at
   level 147 (`curl -sSL "https://make.fun/c/best-point-and-click-game-20261206-2000/kit" | tar xz`).
4. Create the repo, push this work, bundle the build sessions
   (`node cli/makefun.mjs bundle --repo . …`), and submit with the keypair
   before the deadline.
