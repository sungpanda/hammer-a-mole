<div align="center">

# Slap-a-Daven

**A HackClub themed game for fun Only.**
Whack the mascots, dodge the Daven, before the clock reach the goal.

![Home page](https://github.com/sungpanda/hammer-a-mole/blob/main/Screenshot%202026-12-14%20193640.png)

</div>

Built with plain **HTML, CSS and JavaScript**.

---

## Features

- **Endless levels** with higher score targets, faster critters and new critters as you go
- **Combo multiplier**: chain hits to raise it, miss a good critter and it resets
- **Coins and shop**: earn coins from every hit and buy upgrades between levels
- **Home page with a live preview**: press Play and the preview zooms into the full game
- **Pause menu** (`Esc`) and extra pages: How to play, Critters, Leaderboard
- **Music and sound effects**, with a sound on/off button
- **Mouse and touch support**, and it respects the "reduce motion" system setting

## How to play

1. Click or tap a critter before it hides.
2. Reach the level's **target score** before the timer runs out.
3. **Don't hit the Daven.** It costs points and resets your combo.
4. Hit critters in a row to build your multiplier.
5. Spend coins in the shop between levels, then take on the next one.

**Controls:** mouse or touch to whack, `Esc` to pause and resume.

### Critters

| Critter | Points | Coins | Appears from |
|---|---|---|---|
|  Bunny | +10 | 1 | Level 1 |
|  Tanuki | +15 | 1 | Level 1 |
|  Seal | +20 | 2 | Level 2 |
|  Hedgehog | −25 | 0 | Level 2 (avoid it!) |
|  Dino | +30 | 3 | Level 3 |

### Shop upgrades

| Upgrade | Effect | Max | Base price |
|---|---|---|---|
|  Heavy Hammer | +3 points on every hit | 5 | 100 |
|  Extra Time | +4 seconds every level | 3 | 300 |
|  Sleepy Critters | Critters stay up 8% longer | 5 | 200 |
|  Lucky Charm | +25% coins on every hit | 5 | 400 |
|  Combo Master | Multiplier grows faster | 2 | 500 |
|  Hedgehog Guard | Blocks one hedgehog hit | 3 | 1000 |

The price rises by 70% each time you buy the same upgrade.

##  Run it locally

You only need a browser.

**Quick:** double-click `index.html`.

> Browsers block audio until you interact with the page, so music starts after your first click or tap.
> Fonts (Caveat Brush, Patrick Hand) load from Google Fonts. Offline, a system handwriting font is used instead.


## How it works

- The board is a 5 × 3 grid of holes placed in **percentages** of the background image, so it scales to any screen.
- Critters pop up on a spawn timer. Each level shortens the spawn delay and stay time, raises the target, and unlocks new critters.
- The home-page preview and the full-screen game are the **same board**. Play animates it from small to full screen.
- Pages are sections of one HTML file, switched with the URL hash (`#how`, `#critters`, `#leaderboard`).
- Your best level, name and leaderboard are saved in the browser's `localStorage`.

##  Known limits

- The leaderboard is **local to each browser**. There is no login or shared online leaderboard yet.
- The sound setting is not remembered between visits.

## Ideas for later

- Online leaderboard with accounts
- More critters and power-ups
- Difficulty modes and daily challenges
- Remember the sound setting

## Credits

Made by **Panda [Parshant]** 🐼

Critters from **HackClub Haven Mascots..**

Sound from CCO sites and memes..[don't know correct origin but used Online Sound board..]

## License
 Under **MIT** Licensing
