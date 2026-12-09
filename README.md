# 🔨 Slap-a-Daven

A fairly fast whack-a-mole style browser game. Slap the creatures, avoid the Davenhog, beat the clock and spend your coins on upgrades between levels.

**Version:** v0.1.0 (first release)

<!-- Add a screenshot: save it as docs/screenshot.png -->
![Gameplay screenshot]([Screenshot 2026-12-09 121911.png](https://github.com/sungpanda/hammer-a-mole/blob/main/Screenshot%202026-12-09%20121911.png))

## ▶ Play

- **Online:** _add your GitHub Pages link here_
- Locally: just download the project and open index.html in your browser. There's nothing to install and you don't need a server at all.

## 🎮 How to play

- Click or tap the critters before they hide.
- Get to the target score before the timer runs out to clear the level.
- Don't do the Davenhog! It takes away your points and resets your combo.
- Hit critters in a row to build up a combo and increase your score multiplier.
- Earn the coins, then spend them in the shop between levels.

* Controls: mouse or touch to slap. Press Esc or the ⏸ to pause. The game will also pause if you switch tabs.

## 🐾 Critters

| Critter | Points | Appears from |
|---|---|---|
| Bunny | +10 | Level 1 |
| Tanuki | +15 | Level 1 |
| Seal | +20 | Level 2 |
| Dino | +30 | Level 3 |
| Davenhog | -25 (and resets your combo) | Level 2 |

## 🛒 Shop upgrades

| Upgrade | Effect |
|---|---|
| 🔨 Heavy Hammer | +3 points on every hit |
| ⏱️ Extra Time | +4 seconds on every level |
| 😴 Sleepy Critters | Critters stay up 8% longer |
| 🍀 Lucky Charm | +25% coins on every hit |
| 💥 Combo Master | Multiplier grows faster |
| 🛡️ Hedgehog Guard | Blocks one Davenhog hit |

Each level gets progressively harder: higher score target, faster spawns and critters that hide sooner.

## 💾 Saved data

Your best level, player name and leaderboard scores are all saved in your own browser (in localStorage). They're stored on your device and not shared online in any way.

## 🛠 Built with

Plain HTML, CSS and JavaScript. No frameworks. No dependencies.

```
index.html   page layout
style.css    styling
main.js      game logic
assets/      art (background, critters, hammer)
```

## ⚠️ Known limitations in v0.1

- The leaderboard is entirely local to each browser. There are no online accounts.
- Sound is just some simple beeps, no music at all.
- The area around the game board is a plain green gradient.

## 🗺 Planned

- Extended background that continues the game scene around the board
- Visual polish and hit effects
- More improvements based on feedback

## 👤 Credits

Made by Panda (Parshant).
