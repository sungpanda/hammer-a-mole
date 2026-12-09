# 🔨 Slap-a-Daven

A fast, colourful whack-a-mole game that runs in the browser. Whack the critters, dodge the hedgehog, beat the clock, and spend your coins on upgrades between levels.

Built with plain **HTML, CSS and JavaScript**. No framework, no build step, no dependencies.

<!-- Add your screenshots to a docs/ folder and keep these two lines -->
![Home page](https://github.com/sungpanda/hammer-a-mole/blob/main/Screenshot%202026-12-09%20121911.png)


<!-- If you deploy with GitHub Pages, add: **[▶ Play it live](https://YOUR-USERNAME.github.io/YOUR-REPO/)** -->

## Features

- **Website-style home page** with a live preview of the game. Press Play and the preview zooms into the full game.
- **Endless levels** that get harder: higher score targets, critters that hide faster, new critters as you go.
- **Combo multiplier**: chain hits to raise your multiplier, miss a good critter and it resets.
- **Coins and shop**: earn coins from every hit and buy upgrades between levels.
- **Extra pages**: How to play, Critters (every critter and its points) and a Leaderboard.
- **Polish**: dust and dirt particles, a custom hammer cursor, screen shake, level colour changes, sound effects and a pause menu.
- **Works with mouse and touch**, and respects the "reduce motion" system setting.

## How to play

1. Click or tap a critter before it hides to score points.
2. Reach the level's **target score** before the timer runs out.
3. **Don't hit the hedgehog.** It costs points and resets your combo.
4. Hit critters in a row to build your multiplier.
5. Spend coins in the shop between levels, then take on the next level.

**Controls:** mouse or touch to whack, `Esc` to pause and resume.

### Critters

| Critter | Points | Coins | Appears from |
|---|---|---|---|
| 🐰 Bunny | +10 | 1 | Level 1 |
| 🦝 Tanuki | +15 | 1 | Level 1 |
| 🦭 Seal | +20 | 2 | Level 2 |
| 🦔 Hedgehog | −25 | 0 | Level 2 (avoid it!) |
| 🦖 Dino | +30 | 3 | Level 3 |

### Shop upgrades

| Upgrade | Effect | Max | Base price |
|---|---|---|---|
| 🔨 Heavy Hammer | +3 points on every hit | 5 | 100 |
| ⏱️ Extra Time | +4 seconds every level | 3 | 300 |
| 😴 Sleepy Critters | Critters stay up 8% longer | 5 | 200 |
| 🍀 Lucky Charm | +25% coins on every hit | 5 | 400 |
| 💥 Combo Master | Multiplier grows faster | 2 | 500 |
| 🛡️ Hedgehog Guard | Blocks one hedgehog hit | 3 | 1000 |

Prices go up each time you buy the same upgrade.

## Run it locally

You only need a browser.

**Option 1:** open `index.html` by double-clicking it.

**Option 2 (recommended):** serve the folder with any static server so everything loads the same way as online:

```bash
# from the project folder
python -m http.server 8000
# then open http://localhost:8000
```

The page loads two fonts (Caveat Brush and Patrick Hand) from Google Fonts. Offline, it falls back to a system handwriting font and still works.

## Deploy with GitHub Pages

1. Push the project to a GitHub repository (the files should be at the top level, with `index.html` in the root).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute your game is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

## Project structure

```
Dave-Mole/
├── index.html        # page layout: home, preview, extra pages, game HUD
├── style.css         # all styles (sticker look, layout, animations)
├── main.js           # game logic, screens, pages and zoom animation
└── assets/
    ├── background.png        # game board
    ├── background-wide.jpg   # wide scenery behind the game
    ├── char-*.png            # bunny, tanuki, seal, hedgehog, dino
    └── hammer.png            # hammer cursor
```

## How it works (short version)

- The board is a 5 × 3 grid of holes placed in **percentages** of the background image, so it scales to any screen size.
- Critters pop up on a spawn timer. Each level makes the spawn rate, stay time and score target harder, and unlocks new critters.
- The small home-page preview and the full-screen game are the **same board**. Pressing Play animates it from the small size to full screen.
- Pages (Home, How to play, Critters, Leaderboard) are sections of one HTML file, switched with the URL hash (`#how`, `#critters`, `#leaderboard`).
- Your best level, name and leaderboard are saved in your browser's `localStorage`.

## Known limits

- The leaderboard is **local to each browser**. There is no login or shared online leaderboard yet.
- Sound effects are generated with the Web Audio API, so there is no audio file to load.

## Ideas for later

- Online leaderboard with accounts
- More critters and special power-ups
- Difficulty modes and daily challenges
- A mute setting that is remembered between visits

## Credits

Made by **Panda [Parshant]** 🐼

<!-- Add credits for the critter artwork, fonts (Caveat Brush, Patrick Hand via Google Fonts) and any inspiration here. -->

## License

<!-- Add a LICENSE file (MIT is a common choice) and mention it here. -->
