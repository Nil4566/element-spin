# Element Spin

A turn-based game about collecting characters, playable in the browser in English and Thai.

## Goal
- **What it is:** a short strategy game. You collect cute characters from six elements and use the element circle to win battles.
- **Who it is for:** students and anyone who likes short strategy games they can play in a few minutes, on a phone or a computer.
- **What it is for:**
  - Spin to collect characters.
  - Build a team of three, and pick elements that beat the enemies.
  - Clear 15 stages in three zones, then climb an endless tower.
  - It also shows how a complete game can be built with Claude and Claude Code. See `PROMPTS.md`.

## How to run
Open `index.html` in a browser. Nothing needs to be installed and there is no server. Progress is saved in the browser.

## How to play
1. **Spin.** Each spin gives one character, and your first three spins are free.
   - Doubles add a star and give soul shards, which buy any character you want.
   - Luck help makes sure you get an SR within 10 spins and an SSR within 50.
2. **Build a team** on the Team page.
   - Melee heroes stand in the front row. Ranged heroes (bows, staffs, spells) stand in the back row and can hit anyone.
   - Melee heroes can only hit the enemy front row until it falls, so switch a hero's row when you need to.
3. **Pick a stage.** Each stage has three waves of enemies, and your team heals 20% between waves. Stages 5, 10 and 15 end with a big boss.
4. **Fight.** On your turn, tap an enemy, then choose Attack or Skill. Skills are stronger but must recharge.
   - An element that wins does 1.5 times damage. The circle is fire → ice → wood → earth → lightning → water → fire, and each element beats the next two.
   - Auto and 2x speed buttons are at the top.
5. **Get rewards.** Each win gives coins, and a first clear also gives an item and one permanent buff for the whole team.
   - Spend coins on more spins or on training.
   - Give items to heroes on the Team page.
6. **If you lose,** try again. Each loss makes your team stronger on that stage.

For quick checking, open **More** and use the demo tools: 10,000 coins, open stages 1 to 15, one of every item, or delete the save.

## Files
| File | What it holds |
|---|---|
| `index.html` | The page. Opens the game |
| `data.js` | Characters, skills, items, buffs and stages |
| `engine.js` | Game rules: spins, battles, waves, rows, rewards and saves |
| `text.js` | English and Thai text |
| `ui.js` | Every page except the battle |
| `battle.js` | Battle screen: three waves per stage, drawn on a canvas |
| `scenes.js` | Battle backdrops: three zones with a different look per stage, and the tower at night |
| `art.js` | Element icons and item drawings, and the character portrait for cards |
| `style.css` | The look of every page |
| `heroes/`, `bosses/` | Smooth model picture sheets: idle, walk, attack, joy and hurt. Enemies use the same sheet with a purple tone added when it loads |
| `faces/` | Front portraits of every character, used on cards, the spin page and the collection |
| `fx.webp` | Battle effects |
| `model-tools/` | How the models are made. `kit.js` holds the shared body templates and one short recipe per character; `bake.py` turns them into the picture files; `viewer/` shows the first six models in 3D |
| `test.js` | Rule tests and a balance simulation. Run `node test.js` |
| `PROMPTS.md` | Every prompt used to make the game, with what each one produced |

## Change history
| Commit | What it improved |
|---|---|
| Add files via upload | The game from Prompts 1–5: spins, collection, battles, 15 stages, tower, items, buffs, two languages, and the separate march demo |
| Add front and back rows with melee and ranged rules | Every character is melee or ranged. Teams have a front and back row that the player can switch. Melee hits only the front row, and taunt must be hit first. Tests for the rules |
| Bring the marching battle into the main game | The canvas battle with three waves replaces the old battle screen. Bosses on stages 5, 10 and 15, a night scene for the tower, a different look for each stage, the dusk style on every page, and difficulty tuned with a simulation |
| Give all ten fire characters smooth models | Shared model templates in `model-tools/kit.js`. All fire characters get battle sheets and portraits. Enemies are tinted purple when they load, so no extra files are needed |
| Redesign the people models to look less round, and its revert | A taller, less round look for people was tried, then put back to the original style on request |
| Give all ten ice / wood / earth / lightning / water characters smooth models | One commit per element. Adds the golem template and many new parts. Every character now has a model, about 13 MB of pictures in all |
| Final check before handing in | Fixes from the new-player check: rarity names in Thai, and card pictures that collapsed while loading. Removes the march demo and the old drawings that are no longer used. Adds this README and `PROMPTS.md` |

## Final check before handing in
The game was played in a browser at 1280px and 390px wide, as a new player:
- Started from a fresh save, used the three free spins and built a team.
- Played stages 1 to 5, got items and picked buffs.
- Lost, then tried again.
- Refreshed the page mid-battle, and the save was kept.
- Switched the language on every page and in battle.
- Pressed every demo button, including delete save.

There were no errors in the console and no missing pictures. Every piece of text has both English and Thai.
