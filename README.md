# Element Spin

A turn-based game about collecting characters. It works in English and Thai.

## Goal
- **Users:** students and anyone who likes short strategy games.
- **What they do:** spin to collect characters, build a team of three, and use elements to beat 15 stages and an endless tower.

## How to run
Open `index.html` in a browser. Nothing needs to be installed. Progress is saved in the browser.

To get a public URL: push these files to GitHub, then open Settings > Pages and choose the main branch.

## How to play
1. Spin to get characters. The first three spins are free.
2. Open Stages, pick a stage and start the battle. Each stage has three waves, and your team heals 20% between them.
3. Tap an enemy, then choose Attack or a skill.
4. Win to get coins, an item and one permanent buff.
5. Use coins to spin more or to train your team.

For quick checking, open More and use the demo tools.

## Files
| File | What it holds |
|---|---|
| `data.js` | Characters, skills, items, buffs and stages |
| `engine.js` | Game rules |
| `art.js` | Drawings for cards, and for battle characters that have no smooth model yet |
| `scenes.js` | Battle backdrops: three zones with a look per stage, and the tower at night |
| `battle.js` | Battle screen: three waves per stage, drawn on a canvas |
| `heroes/`, `bosses/` | Smooth model picture sheets. `fire0w.webp` is the enemy colour of `fire0` |
| `faces/` | Small model pictures |
| `text.js` | English and Thai text |
| `ui.js` | Screens and battle playback |
| `test.js` | Rule tests. Run `node test.js` |
