# From Developer
This was my attempt to join the AI game making hype, the initial concept of the game is mine, which is in short basically make a city and defend it. If anyone is interested can use the assets and take this game forward provided I get to play the finished product :P



# Pinehold

Created and directed by [Md Sakir Ahmed](https://github.com/nemesis720), with AI assistance from OpenAI’s ChatGPT (Codex) and Anthropic’s Claude. The credits by version are at the end of this page.

![Pinehold](art/Pinehold-Banner.png)

> **Research snapshot.** This is Pinehold 7.0.1, published to accompany research on the game. Development continues in a separate private repository, so this copy may not be updated.

## Play

Run `npm run build` once to create `dist/Pinehold.html` (it needs only Node.js), then open that file in a desktop browser or install the separately supplied APK on Android 8 or newer with an up-to-date System WebView. Both play offline. The fixed illustrated camera, original trees, touch controls and indoor furnishing grid are retained.

**Android saves**. Install Pinehold 2.8 over 2.7, 2.6 or 2.5 without uninstalling. They use the same package name, `com.pinehold.woodland.valley`, and the same signing certificate. Editions through 2.4 have a separate installation and storage. Existing saves keep their items, residents and buildings. Version 2.8 retains the biome, shoreline and town layout from 2.7. If you upgrade from 2.6 or earlier, some trees, resources and shores can move. A building on an old shore can now sit in water. Choose a free world slot for a fresh landscape.

**Desktop saves**. Open the HTML in your usual browser. To try an existing local world, keep the browser profile and path you previously used for the file. Browser storage rules vary for local HTML files. Keep your earlier version. The loader retains saved inventories and structures and adds empty town records for older worlds. The landscape changes described above also apply to older desktop saves.

## Changes in 7.0

- **Power** (`grid`, `stepPower` and `powerOrder` in `game/core.js`, `powerMenu` in `game/app.js`). One grid for the whole camp, without cables or range. `powerMake`, `powerUse` and `powerGroups` hold the numbers. The generator is now a powerhouse that burns coal, and structure 69 is a solar plant.
- **Hospital.** Structure 8 uses the old dungeon building and has two floors. A room with `up` in `game/interiors.js` gets stairs. Upstairs rooms are numbered 1000000 + building id. The Hill Hospital is gone from the map (`everyPlace` keeps its spot so worlds keep their resources).
- **3 × 3 plots** for the hospital, powerhouse, stone winch and salvage press (`grown` in `game/town.js`). `enlarge` in `game/core.js` finds room for them in older worlds, or gives the materials back.
- **Bow.** Arrows are supply 16. With an angle an arrow flies straight (`shoot`), without one it follows its target. On touch screens, drag from the action button.
- **Eclipse** (`omen`, `dark` and `stepEclipse` in `game/core.js`, `corona` in `game/view.js`). About one a week.
- **Status effects** come from `conditions` in `game/app.js`. The portrait, a symbol and the character itself open the same page.
- **Art.** `bake/level.py` sets garden pieces square on their tile, `bake/drawn.py` places the pictures of `art/drawn` (powerhouse, solar plant, Sun Citadel, hospital furniture, bookcase and pantry), `bake/architecture/power.py` models the winch yard, machines and shelf goods, `python3 homes.py bridge` the bridge, and `python3 fortify.py upgrades` the third and fourth spike trap.
- **Shelves.** A spot in `game/furniture.js` now says how wide a thing may be and how far forward the board lies. The bookshelf has two boards, not three.
- Animals move away from ground that has been built on (`roaming` in `game/view.js`).

## Changes in 6.5

- **Rooms in 17 buildings** (`game/interiors.js`). Each layout is a list of pieces from `game/furniture.js` with places for the people who work there. Their room number is 1000 + building id. `tests/interiors.cjs` checks that nothing overlaps and every desk can be reached.
- **People work indoors** (`insiders` in `game/core.js`). Staff are chosen by name under a building's panel or by talking to someone.
- **Creative mode** is offered on the first screen of a new world (`goCreative` and `creativeOrder` in `game/core.js`, `creativeMenu` in `game/app.js`). To remove it, delete the `modes` buttons in `avatarMenu`.
- **Sentry turret**: `turretHead` draws the gun in 32 directions on the foot cut out by `bake/turret.py`.
- **Buildings stand square**: `bake/square.py` turns nine paintings onto the angle of the grid with one linear map each. Run it once after drawing them again.
- **Co-op saves**: three shared worlds, Save now for both players, a copy to take home, and hosting a solo world again continues it (`open` in `server.cjs`).
- Food and water sit above the toolbar. Infection and cold are small icons.

## Changes in 6.3

- **Buildings and furniture are drawn properly again.** 6.1 and 6.2 bent each painting along its front corner to make it fit the tiles, which left creased roofs, crooked lids and smears. Now 47 paintings are really turned to the angle of the game, so straight lines stay straight. Finished pictures: `art/turned`, put in the game by `bake/place.py`. The depth for turning them was measured once on the author's older 3D models. No shape or texture of those models is in the game or in this project.
- The aquarium, piano, stove, wardrobe, bathtub and barn are folded from the pixel art by `bake/paper.py`.

## Changes in 6.2

- **Pixel art characters.** Every person, enemy and animal comes from the author's pixel art in `art/pixel`. `bake/figures.py` turns it into the sheets of the game: the two Survivors use their own drawn animation, everyone else walks, breathes and strikes by moving the parts of the still picture. Rebuild with `npm run art:characters`. To add a character, put the picture with five directions in `art/pixel` and add a line to `CAST` (and its name in `game/cast.js`).
- **Pixel art weapons, furniture and outdoor pieces.** `bake/pieces.py` lines them up with the tiles. Rebuild with `npm run art:pieces`.
- **Banner** (`game/media/banner.webp`) on the menu and the loading screen.
- Bathtub, aquarium and cat bed are back at their full size. Versions 6.0 and 6.1 drew them far too small.

## Changes in 6.1

- **Everything stands square on the tiles.** The paintings were drawn from different angles. `bake/align.py` describes each boxy piece as simple solids and redraws its painting from the camera of the game. `python3 tests/grid.py` measures the result (needs numpy, scipy, Pillow and opencv-python-headless). To add a piece, put it in `SHAPES` and run `npm run art:paintings`.

## Changes in 6.0

All art is now made from AI-generated images directed and edited by the author, or modelled in code. See `LICENSE-ART.md`. No generated 3D models are left in the game or in this folder.

| Art | Where it comes from | Rebuild |
| --- | --- | --- |
| Buildings, town pieces, props, basic furniture | Paintings in `art/paintings`, placed by `bake/paint.py`. `bake/paint.json` holds their place and tilt. | `npm run art:paintings` |
| Sun Citadel, powerhouse, solar plant, hospital furniture, bookcase, pantry | Pictures in `art/drawn`, turned onto the grid by `bake/drawn.py` | `npm run art:drawn` |
| Detailed furniture, garden pieces, landmarks, iron gate | Modelled in Blender's Python in `bake/reference` (`pip install bpy`) | `npm run art:detail` |
| Walls and fences that join up | `walls` in `bake/reference/garden.py`, joined by `bake/props/fortify.py` | `npm run art:walls` |
| Heroes, companions, enemies, animals | Pixel art in `art/pixel`, animated by `bake/figures.py` | `npm run art:characters` |

Sizes, footprints and save data are unchanged, so worlds from 5.4 load as they are. Finish every rebuild with `npm run build`.

## Changes in 5.4

- **Report a problem** in the pause menu shows a short text to copy (`reportText` in `game/app.js`). The last six errors are kept on the device. Nothing is sent.
- **Medical signs are green.** Red crosses are protected emblems. Run `npm run art:emblem` after rendering art again.

## Changes in 5.3

- **Detailed furniture.** `bake/reference/detailed.py` models the pieces in Blender (`pip install bpy`). `npm run art:detail` bakes and packs them.
- **New structures.** Blacksmith, library, lighthouse and chicken coop (`bake/reference/town.py`, numbers 65 to 68).

## Changes in 5.2

- **Biomes are closer.** They are half as wide, and all six others border the home woods in every world. Entering one shows its name, and each has its own weather (`air` in `game/view.js`).
- **Storage limit.** Chests, caches, dungeon loot, enemy drops, trades and requests respect it too (`stow` and `put` in `game/core.js`).

## Changes in 5.0

- **Decorating.** Tables, shelves, dressers, wardrobes and chests have spots (`spots` in `game/furniture.js`). A small piece stores the id of its host and the number of the spot (`on`, `at`), so it moves and goes to storage with the host. Wall pieces store a height (`y`). `home.look` holds the wall and floor colors.
- **Indoor and outdoor pieces are separate.** Indoor pieces are in `game/furniture.js`, outdoor ones in `game/town.js`. Tab -1 lists indoor pieces that can no longer be crafted. An indoor workbench counts for the first home upgrade.
- **Landmarks** on the wild trails have fixed chances (`landmarks` in `game/wilds.js`), dealt from shuffled decks of 16. Five kinds are new.
- **Logo.** `npm run art:logo` draws the logo, the wordmark and all app icons. `npm run art:decor` renders the new furniture, garden pieces and landmarks from `bake/architecture/decor.py`.

## Changes in 4.2

- **Townsfolk** walk between work, home and meeting places (`townsfolk` in `game/core.js`). Only the picture depends on it, so nothing is saved or sent.
- **Stairs** are drawn in code (`flight`, `descent` and `wallDoor` in `game/view.js`). Their place in dungeons is `STAIR` and `spots` in `game/delves.js`.
- **Controls**: binds live in `game/keys.js`. A swing carries the angle to the mouse as `aim`.
- **Homes start empty** (`seed` in `game/furniture.js`). `strip` removes the old built-in pieces from saves before 4.2 and keeps everything a player placed or moved.

## Changes in 4.1

- **Windows app** in `pc/`. `npm install --prefix pc`, `npm run build`, then `node pc/build.cjs` writes `pc/out/Pinehold.exe`. It needs Node 22 to build.
- **Two computers**: `server.cjs` runs the shared world for the app and for `host.cjs`. It accepts every 4.0 command, saves the world, prefers a Radmin VPN address and sends only what changed. When you add a command to `game/core.js`, add its name to `allowed` in `server.cjs`.
- `tests/pc.cjs` plays through hosting and joining. Set `PINEHOLD_EXE` to test the built program.

## Changes in 4.0

- **Pixel look**: the world is drawn at 1.27 pixels per world unit from one shared palette (`game/pixel.js`, `tools/palette.py`) and shown at a whole multiple of the screen. World labels sit on a second canvas at full resolution.
- **Realm** (`game/realm.js`): enemy kinds, raids, siege bosses, trust, companions, townsfolk, home requirements and legendary weapons. Each section starts with a table of numbers. `game/core.js` runs them.
- **Homes** need materials and the steps in `roads`. `Pine.rules.roads=false` skips the steps in tests and demos.
- **Defenses** have up to four tiers (`upgrades` and `elite` in `game/core.js`). New structures are in `catalog` in `game/town.js`. Structure numbers are saved, so only append.
- **New buildings and furniture** are built in code in `bake/architecture/realm.py`. Run `npm run art:realm`.
- A day lasts 140 seconds and a night at least 48.
- Saves from 2.9 and 3.0 load. A companion at home becomes the first crew member. Existing homes keep their level.

### Add an outfit

**Outfit**: copy a line in `game/skins.js`, change the colors and run `npm run build`.

## Changes in 3.0

- **Art**: the Sun Citadel is a walled castle with four corner towers. The storehouse, smelter, ballista and stairs are built from flat-colored parts in `bake/architecture/homes.py` and `solid.py`. Run `npm run art:homes` to rebuild them.
- **Materials**: coal, clay and fiber are gathered. Brick and steel come from a smelter, cloth from a workbench, coins from a market. Supply order is saved by position, so only append to `resourceNames` in `game/core.js`.
- **Storage**: each raw material has one shared limit. See `capacity` in `game/core.js`. Gathering and dawn harvests stop at the limit. Loot, trades, refunds and supplies above it are kept.
- **Balance**: `worth` gives each supply a value. Market prices follow from it and `tests/economy.cjs` checks recipes, trades and upgrade costs against it. `regrow` sets the days until a place refills.
- **World**: bridges sit on straight stretches with dry ends, one per two chunks at most. Approaches stay clear. About one tree in five is gone.
- **Dungeons**: rooms are 1.5 times as long and wide. The four buildings have three floors, the crypt and mine have five and a vault. Floors, rewards and enemy packs are tables in `game/delves.js`. A building restocks two days after it was opened.
- **Home**: the interior grows from the Ranger Lodge on, which also adds an upstairs (`plans` in `game/furniture.js`).
- Saves from 2.9 load as they are. Anyone saved inside a dungeon starts at its entrance. Some trees and rocks may stand in new places.

## Changes in 2.9

- Buildings, trees and rocks are drawn from sprites cached at their exact size on screen, cropped to visible pixels. The camera moves on whole device pixels, so the picture stays sharp.
- Tree shadows are part of the ground, in one small layer per chunk that is prepared before you reach it.
- Lamp glows, the screen edge shading and hit flashes reuse stored pictures. Animation sheets stay decoded while in use.
- **Auto** graphics waits longer after a failed step up in resolution.
- Each shelter upgrade is larger than the last in both views. Run `npm run art:homes` to rebuild the upper four from the sizes in `bake/architecture/homes.py`. The tent and cabin sizes are `shelterSize` in `game/view.js`. The Sun Citadel stands on a stone terrace that fills its plot. Plots, doors, collisions and saves are unchanged.
- People, enemies and animals are about a quarter smaller beside the buildings. The outdoor camera is slightly closer. Figure sizes are `heights` in `game/cast.js`.

## Changes in 2.8

- **Pause → Graphics** starts on **Auto** and adjusts world resolution as the frame rate changes. Tap once for **Smooth** to keep the world resolution lower and draw fewer particles, reflections and lighting effects. Tap again to return to Auto. This choice persists on the device and preserves HUD resolution, touch targets and enemy counts.
- Both Survivors have a revised stance, gaze, head angle, walk and attack. The female Survivor’s shorter ponytail moves with the head. Both characters have a shirt back under the removable pack. The tools follow the hand with extra space around the legs.
- The ground under each mine entrance now meets the cliff in a stone apron. The track stays level. You can enter the mine from the same approach.
- Enemy attacks, crowd separation and generator ranges use nearby candidates in large towns and waves. Animation frames reuse a fixed pool of surfaces. Stationed specialists share a small idle sheet. The gallery keeps the full animations.
- Exploration keeps up to 16 extra chunks for recent or approaching terrain. The small map reuses rendered pieces, and the detailed map remains available by tapping it. Terrain history stays out of saves.
- Android loads 32 local animation sheets from the signed package. The desktop HTML still embeds the complete game.

## Changes in 2.7

- Outdoor ground is flat throughout. The mine rails are straight. Outcrops around mine entrances remain as scenery.
- **Rotate** switches buildings and floor furniture between the two views that face the camera. Older placements use the matching footprint. Objects on the rear walls can still switch between those walls.
- Towns reuse rendered ground, character poses and lights. Objects outside the view skip more drawing work. On slow frames the game can temporarily lower the resolution of the world while leaving interface controls at their normal resolution.
- The seven biomes span about 160 tiles each (`REGION` in `game/wilds.js`). Each chunk is 16 × 16 tiles. The eight regions around the starting valley hold all six other climates.
- The seed selects irregularly spaced region centers and climate types. Four layers of smooth noise bend the borders. Neighbors with the same climate form larger continuous areas. Only the usual nearby chunks are kept active. Reaching a different biome can take longer. Use **Map → Biome atlas** to mark a source before traveling.

## Try the town

Choose a Survivor. In solo play, select **Pause → Town demo → Start town demo** to visit Willowbank. You need a free world slot. This is a playable village with all twelve additions, a companion at home, three specialists and seven townsfolk. Your current run remains in its own slot. Open **Pause → Worlds** to switch back.

New regular runs start without a camp. Pitch a tent to unlock **Build → Town** and **Build → Decor**. Upgrade to a Woodland Cabin to unlock the town hall.

| Town item | Use |
| --- | --- |
| Cottage | Four beds. New residents arrive at dawn. |
| Town hall | Buy up to eight land charters. Each adds six tiles to your building radius. |
| Market stall | Trade pairs of local materials. Each four settled residents can operate one stall for a gear each dawn. |
| Windmill | Adds three food per nearby farm, greenhouse or glasshouse. Serves up to three within about six tiles. |
| Glasshouse | Six food and one lavender at dawn. |
| Fishing cabin | Needs a shoreline. Produces seven food at dawn. |
| Stone fountain | Approach to refill flasks. |
| Oak bench | Rest nearby for faster stamina recovery. |
| Flower box | Adds decoration variety. |
| Festival arch | A walkable entrance. Use one in a gap between path tiles. |
| Blossom tree | A decorative tree with falling petals. |
| Street clock | Lights the square after dark. |

Town structures use a centered 3 × 3 plot. Each decoration uses one tile. Placing these clears common brush, trees and stone without yielding resources. Harvest valuable deposits and chests first. Use the rotation button or **R** before placing. Tap an existing structure to turn, repair, salvage or relocate it. **Move for free** applies to these twelve items. The original stays in place until the new site is valid. Cancel to leave it where it was.

Open **Village → Town records** to see beds, population, land and upkeep. Each four townsfolk consume one food per morning, rounded up. If food runs short, one person leaves. Each new arrival needs a bed and two spare food. A village can welcome one arrival per morning, plus one more for each two distinct types of decoration. The number shown includes those indoors. One neighbor represents each occupied cottage when there is space outside.

## Rivers, lakes and local resources

Open the map with **M** or the minimap. Main river courses are spaced about 352 tiles apart and tributaries about 448 tiles apart. Actual distances vary with the bends. The two starting lakes and the lakes farther out have their own locations with dry land separating them from the channels. Choose **Biome atlas** to mark Mirror Lake, Willow Lake or a resource. The ground, map, animated surface and building tests use the same shoreline. Lay path tiles on a channel to make a crossing. Traveling through water otherwise slows the Survivor. The atlas checks nearby supplies and then looks for the appropriate distant biome. It can mark a resource without loading all the ground along your route. If a location is depleted, search again from a different position.

| Region | Resource to gather | Local drop | Sell two for |
| --- | --- | --- | --- |
| Pine woods | Trees | Pine resin | 10 wood |
| Sun meadows | Bushes or trees | Wild honey | 8 berries |
| Copper hills | Rocks or ore | Malachite | 5 iron |
| Bramble grove | Bushes | Briar silk | 1 gear |
| Frostpine ridge | Rocks or ore | Frost quartz | 1 plate |
| Amber woods | Trees | Amber | 2 gears |
| Lavender heath | Bushes | Lavender | 1 serum |

Visit any of the seven assigned specialists at work or your recruited companion indoors. Select **Talk → Need a hand?**. Deliver two requested materials for supplies and 12 XP. Each character accepts one delivery per day across both players. Their regular trades are independent. Dialogue is scripted and works offline.

## Mines and quarry

Open the map, mark **Ember Mine** and approach the entrance along the tracks. **High Quarry** is an open quarry with five mineral deposits. A peak marks each site on the map. Further from the starting valley you can encounter Frost, Copper, Amber and Ridge Mines. Their entrances lead to the same underground rooms and loot as Ember Mine. Each player exits through their own entrance, even after saving underground.

Frostpine ridge has snow-covered pines, spruce and oaks. Amber woods have gold and copper foliage. Lavender heath has flowering trees. The valley retains the original green pines and oaks. Habitat colors blend across overlapping regions. Rivers curve around landmarks. The shore field also drives swimming, path bridges and the map.

## Preparing the new scenery

Run `npm run art:highlands` to rebuild the tree and rock atlas from the two transparent sheets in `sources`. Run `node tools/highlands.cjs ../Scenery` to export twelve cutouts as well. Finish with `npm run build`. The source archive excludes private signing material.

## First day

Choose a male or female Survivor. The choice belongs to this world and this player slot. Both models have the same stats. A new game starts in an empty clearing with fists, two berries and three flasks. The day starts when you move, gather or build.

1. Hold the fist button or **E** by the sparkling piles of fallen wood and loose stone. Gathering the nearest two piles gives enough for your axe. These piles return at dawn if the ground is clear.
2. Open the first slot, choose **Craft** beside Axe and confirm. An axe costs 3 wood and 2 stone. Chop a tree, collect a little more stone and craft a pickaxe for 5 wood and 2 stone.
3. Save 8 wood for the tent. Select the tent icon, tap dry ground, rotate if you wish and confirm **Pitch here**. The shelter has no fixed location. A bat costs 7 wood. Once you have a tent, a sword costs 4 wood and 6 iron.

When the browser can access an earlier save, it retains materials, buildings, home layout, jobs and gear. The first time a progressed v2.3 save loads, pick a Survivor for each seat. Its four previously available tools become Common. To try the new opening separately, use **Pause → Worlds** and choose an empty slot.

## Find a companion

Open the map with **M** or tap the minimap. Choose **Find survivor** to mark the person near Lost Camp. With **Tap to walk** enabled you will travel there automatically. The turquoise diamond marks the meeting point. You can also select **Companion** in the village council.

Stand beside the survivor and choose **Meet survivor → Invite home**. A tent or better shelter is required. The survivor moves directly inside. Use **Mark home** or **Walk home** on the map, go inside and tap your companion to check in. Your companion stays home through upgrades and save reloads. If the shelter falls, they return when you pitch another tent.

One companion lives in each world. Their gender is opposite to Player 1’s. Each player in co-op can choose independently. The companion has scripted conversations and daily requests.

## Tools and equipment

Every player controls a Survivor. Tap the first toolbar slot or press **T** to open equipment. Select a row to equip it. **Q** cycles unlocked choices outside build mode. With two players on one screen, **Y** opens the second Survivor’s equipment. Either player can use the player selector in the menu. On a LAN each player controls their own equipment.

| Tool | Base damage per swing | Use |
| --- | ---: | --- |
| Axe | 28 | Fell pine and oak |
| Pickaxe | 10 | Mine rock and iron |
| Bat | 32 | Melee |
| Sword | 34 | Melee |
| Fists | 4 | Empty hands |

All five choices can fight, collect berries and open supplies. When a tree or mineral needs a different tool, switch and try again. Nearby enemies take priority over gathering. The damage numbers in the equipment menu include current upgrades, skills and the Root charm. A tool change preserves the attack cooldown. **Hide backpack** changes appearance only.

### Weapon tiers

Choose **Craft** or **Upgrade** beside an item in Equipment. The screen shows the next tier, its damage, the price and any missing requirement. Crafting automatically equips that item. Each weapon progresses separately, with unlocks shared by the two players. Fists have no upgrade tiers.

| Tier | Minimum milestone | Material cost for one item | Damage multiplier |
| --- | --- | --- | --- |
| Common | Sword needs a tent | First-day recipes above | 1.00× |
| Rare | Tent | 5 wood, 3 stone, 2 iron | 1.25× |
| Epic | Cabin with an indoor or outdoor workbench | 9 wood, 6 stone, 5 iron, 1 gear | 1.55× |
| Legendary | Village | 16 wood, 10 stone, 7 iron, 2 gears, 2 plates | 1.95× |
| Mythic | Town | 24 wood, 16 stone, 12 iron, 3 gears, 4 plates, 2 sun cores | 2.45× |

Higher tiers keep the requirements of earlier tiers. Rare and Legendary each add one point of harvesting power to an axe or pickaxe. The diamond in the first toolbar slot and the attack trail show the equipped tier. The home’s Combat training upgrade continues to improve both players.

## From camp to fortified city

Tap the portrait or press **J** to open the council. Choose a resident to build their workplace or assign them to an existing one. You can also tap a building to assign its specialist. A character works at one location at a time. Reassign them by selecting another building of the same kind. Losing a workplace frees its occupant for a new assignment.

Approach a staffed building and use **G** or the green prompt to trade. Tapping a resident or their workplace also opens the offer. Select **Find** for directions if you are too far away. Each resident takes one trade per day across both players. This limit survives saving, switching jobs and rebuilding a workplace. Residents stay by their posts. The original station functions and production still work.

| Resident | Workplace | Extra benefit | Daily trade |
| --- | --- | --- | --- |
| Medic | Medical station | Restores 20 extra HP at dawn | 4 berries and 1 flask for 1 serum |
| Scavenger | Salvage press | 3 iron at dawn | 8 wood and 3 iron for 1 gear |
| Soldier | Watchtower | That tower shoots 25% faster | 6 stone and 4 iron for 1 plate |
| Scientist | Workbench | 1 serum at dawn | 2 gears and 1 plate for 1 sun core |
| Hunter | Farm plot | 4 berries at dawn | 5 wood for 4 berries |
| Lumberjack | Sawmill | 8 wood at dawn | 4 stone for 8 wood |
| Biker | Powerhouse | Repairs the home and each structure by 15 HP at dawn | 1 gear for 6 iron |

A green arrow on the portrait means you can advance. Use the council to confirm. Each promotion adds one tile to your building radius. The listed daily bonuses stack.

| Milestone | Requirements | New daily bonus |
| --- | --- | --- |
| Village | Woodland Cabin, 2 staffed buildings and a farm plot or sawmill | Resident duties continue |
| Town | Ranger Lodge, 4 staffed buildings, 8 fence or wall sections and a gate | 2 berries |
| Fortified City | Watch Keep, all 7 specialists assigned, 16 stone or iron walls and a closed perimeter with a gate around the home | Repair 25 HP on the home and each structure |

A higher home level also qualifies. The final check follows open tile edges from the home. Connect your perimeter and include a gate leading out. The promotion is permanent. An old save keeps its map, buildings and progress. It starts with the Survivor and axe, then lets you staff existing buildings.

## Explore new worlds

Existing saves keep their slots and seeds. Legacy maps without a seed use **Classic valley**. A new installation begins on a generated map. Choose **Pause → Worlds → Create** beside an empty slot. Shuffle the preview or enter a seed from 1 to 999999, then choose **Start world**. Try 592367 for a forest with the river to the east. The three slots are independent. Replacing a slot or restarting the active run discards progress in that slot. Restart keeps the same terrain.

## Explore the wilderness

You can walk past all four old boundaries in an existing or new world. Try seed **592367**, leave the clearing and follow the river past the original bridges. Open the map with **M** or tap the minimap.

- **Nearby** follows your ranger. Coordinates count tiles east or west and north or south from the original clearing. Both players use the same coordinates.
- **Valley** shows the six original expedition entrances and the four starting supply sites. Select a location for directions. Enable **Tap to walk** in Pause to travel there automatically.
- **Mark home** points to the shelter entrance. Before placing a shelter, **Mark start** points back to the clearing. The small house at the edge of the screen includes the distance in tiles.
- Gold chests refill at dawn. Look for timber yards, ore works, ranger camps and crystal shrines along the new trails. Copper hills favor ore, bramble groves favor berries, pine woods supply timber and sun meadows offer clear space. Cross rivers at bridges to keep your walking speed.
- You can pitch the shared tent beyond the valley. The building radius grows with home upgrades, village ranks and land purchases. A distant camp continues producing resources and taking damage during the night. If you have no camp, enemies more than 48 tiles away from every ranger can lose the trail. That awards no loot or kills.

### Streaming and saves

Each chunk covers 16 × 16 tiles. The simulation keeps a 5 × 5 neighborhood around each ranger and a 3 × 3 neighborhood around a built camp. Overlaps share one copy. Only the starting valley has a permanent index to preserve old harvest IDs. Distant outdoor chunks are regenerated from the seed and their signed grid coordinates. The save holds changed resources, partial harvest progress, buildings and normal game state. Exploring untouched terrain does not add a list of visited chunks to the save.

Visible ground uses a separate cache. It draws adjacent tiles together before the isometric projection to prevent gaps. A background worker prepares the next tiles where supported. Older WebViews use the same painter during idle time. Both versions work offline. New terrain continues for practical gameplay distances. The coordinate safety limit is 16,777,216 tiles in each direction from the origin.

## Venture underground

Approach a doorway and tap the green button or press **G**. Use cover to block attacks, move away from warning rings and collect the main chest after defeating the guards.

- Pine Mart, the Military Outpost and Bunker 09 each have a separate supply case with location-specific loot.
- Root Crypt and Ember Mine each have an entrance, a lower hall, an optional vault and a boss arena. Collect the entrance chest and descend on the right. Collect the hall chest and activate both runes or valves to open the boss gate. Take the left branch for extra supplies.
- **Back** leads back one floor. **Exit** returns you to the forest from any floor. Rooms, enemies, seals and loot are shared across both players. Each building resets at dawn if both players have left it. The base remains vulnerable while you explore.
- Loot the Thorn King's chest to gain the Root charm for 4 extra melee damage. The Iron Warden's Ember core gives 5 extra arrow damage. These permanent team bonuses apply once per run. See the backpack for your rewards and last harvest.

## Build at camp

Press **B** outside or tap the crossed tools. Choose a tab, pick an item and select an open tile. The hammer upgrades, repairs and salvages buildings. All eight additions support upgrades.

**Building grid.** The tent and every home upgrade occupy the same 3 × 3 plot. Green tiles show available space and red tiles indicate a conflict or missing supplies. The arrow marks the entrance. Press **R** or tap **Rotate** to switch between the front and side views. To change an existing building, open **Home** or select the structure with the hammer and choose **Rotate**. Turning preserves upgrades and costs no materials. Gates in a fence line follow their neighbors automatically.

| Tab | New build | Function |
| --- | --- | --- |
| Defenses | Timber gate | Joins adjacent fences, opens for rangers and draws enemy attacks |
| Defenses | Storm coil | Needs power. Shocks three enemies, or five after upgrading |
| Production | Stone winch | Extracts stone and iron each dawn |
| Production | Salvage press | Needs power. Makes a gear at dawn and adds a plate after upgrading |
| Camp | Rain barrel | Refills flasks and collects water at dawn |
| Camp | Fire pit | Warms nearby rangers and heals after upgrading |
| Camp | Lantern post | Illuminates the camp at night |
| Camp | Boardwalk | Speeds up travel by 25%, or 45% after upgrading |


## Characters


## Try the repaired camp

On a fresh solo run, before moving or acting, open **Pause → Day 6 demo → Start Day 6**. This optional start recreates the Harvest Moon at 17:15, the visible supply totals, two watchtowers and a perimeter of 44 barbed stone and iron sections. The layout, stats and hidden items are estimates from the photo. It does not transfer a save from the older 1.6 app.

Walls now join at ends, corners, T-junctions and crossings. The game selects from 77 views according to the material and neighboring tiles. When you pass behind a wall, you can see your character through it without losing an entire section. The survivor's bat follows the right hand through the walking and attack poses.



## Controls

The shelter stays closed in the forest. Walk up to the door and choose **Enter** to see the interior. Stand by the glowing exit and use **Go outside**.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Swing or shoot | Left click toward the mouse, or Space | Hold the action button |
| Gather, use, talk | E or G | Hold the action button or green prompt |
| Change keys | Pause, Controls | |
| Equipment | T or Q to cycle | First toolbar slot |
| Dash | Left Shift or right click | Double arrow |
| Rotate building preview or furniture | R | Rotate |
| Spike trap | 3 | Third toolbar slot |
| Village council and resident guide | J | Portrait |
| Cycle three zoom settings | L | Magnifier |
| Shelter, construction, undo | U, B, Z | Tent or house, tools, Undo |
| Skills, backpack, map, guide | K, V, M, H | Tree, pack, map, pause menu |
| Cancel or pause | Esc | Close or pause |

Movement is screen-relative. Move the stick gently for small steps. Release the stick or keys to stop. Travel distance drives 24 walking poses per direction. LAN clients interpolate between received movement updates. Tap-to-walk is optional in Pause. Tap a resource to mark it when walking manually. Build a shelter before placing defenses. Drag a row of fences to preview the tile count and cost. Manage built sections with the hammer. The day begins on your first action. Tap the clock to start the night early.

## Furnishing the cabin

Enter the shelter and tap **Furnish** or press **B**. The room opens on an empty 13 × 8 grid. The editor pauses local play. A LAN game stays live.

1. Pick one of the 44 designs in Home, Decor, Gear or Build. To rearrange a piece, tap it in the room. Tap the placed count to select an item hidden behind another one.
2. Tap a floor tile, drag, or use the arrow keys. **Rotate** or **R** switches a floor piece between its front and side views. The tiles turn with the piece. For example, an oak bed occupies 2 × 3 tiles or 3 × 2 tiles. A window, painting or map can face either rear wall.
3. A green footprint means the piece fits. A red footprint shows a conflict or missing materials. The turquoise tiles mark the clear path to the door. Rugs and wooden floor tiles fit underneath furniture.
4. Choose **Craft & place** for a new piece or **Apply** to move one. Enter confirms. Cancel or Esc discards the preview. Only a new craft uses supplies.
5. **Store** puts the selected item in the box at the top of the catalog. Open the box to place it again at no cost. **Done** returns to play.

The bed, fireplace, water barrel and workbench can be used at their new locations. Other indoor items are furnishings. For example, the indoor generator is a display piece. To power a turret, build a generator outside. The exit stays open, and new placements must keep all active rangers and stations reachable from the door.

The standalone HTML uses browser local storage, which can vary by file path and browser profile. Layout edits save on confirmation if local storage is available.

## Co-op

Choose **Co-op** and **Add player 2** on one screen. The second ranger uses arrows, Enter to attack, N for nearby actions and right Shift to dash. Touch players have a stick on each side. The view splits when players separate or enter different rooms.

For separate devices, run `Start-LAN.bat` on Windows or `node host.cjs` in this directory using Node.js 18 or newer. Open the Player 1 link, then Co-op for the invitation. Both players use their browsers on the same trusted local network. The Android wrapper has no network permission. LAN runs live in the host process and end when that process closes. The host chooses a random seed unless you set the environment variable `PINEHOLD_SEED` to a number from 1 to 999999 before launching. Both clients regenerate the same terrain locally.

## Edit and build

- `game/regions.js` generates the original valley. `game/wilds.js` manages the active chunks, regions, trails, primary rivers and resources. `game/water.js` generates tributaries, separate lakes and the shared shoreline. `game/landscape.js` renders terrain tiles and handles image caching. `game/delves.js` handles floor layouts, room navigation, loot prompts and hazards. An unseeded simulation in the test suite uses the classic world. New browser and LAN runs supply a seed.
- Run `node tools/structures.cjs` to regenerate the two building sheets from the transparent originals. Keep each sprite in its 512 × 512 cell.

- After editing characters, run `npm run art:skins` and `npm run art:people`, then `npm run build`.
- `game/defense.js` selects the wall views. The prop bake runs `bake/props/fortify.py` to rebuild the defense atlas.
- `game/furniture.js` defines the catalog, starter layout, costs, footprints, validation and paths. `game/arrange.js` handles placement previews, controls and item storage.
- `game/core.js` holds game rules. `game/view.js` holds the camera, placement, sorting, rooms and lights. `game/cast.js` selects frames. `game/art.js` defines atlas coordinates and icons. `game/app.js` handles input, menus and saves.
- The assets are already baked. Run `node tools/bundle.cjs` after editing to refresh `game/sheets.js` and the standalone HTML. No npm packages are needed for this step or for the LAN host.
- To rebuild Android, set `ANDROID_HOME` to an SDK with platform 35 and build tools 35.0.0. Use a JDK and zip, set `PINEHOLD_PASSWORD` to your own keystore password and run `bash tools/build-android.sh`. The optional `PINEHOLD_KEY` specifies a keystore path. Keep your signing key for future updates. This archive contains no private key. A separately signed build needs its own application ID to coexist with the test APK. The build calls `tools/stage-android.cjs` to move the large animation sheets into the APK assets directory. Keep that directory beside its entry page.
- Run `npm test` for simulation checks. With Playwright and Chromium installed, run `npm run test:browser` for desktop, touch and two-browser checks. The optional CHROME environment variable points to a Chromium executable.
- Run `node tests/regional.cjs` to sample complete biome crossings on horizontal and vertical routes in eight seeds. Run `npm run test:town-timing` for a 100-frame daytime and 100-frame nighttime test in the Willowbank demo. Pass an earlier HTML version with `node tests/town-timing.cjs path/to/previous.html` to compare builds on the same machine. The output reports mean frame time (ms), median (p50) and 95th percentile (p95) in milliseconds. Browser timing varies with the host and the game can adjust the rendering resolution while the test runs.

- Run `npm run test:crowd-timing` to move through a 40-enemy siege and a synthetic 606-piece town. Each scenario uses 50 warmup frames and 156 measured frames. The timing arrays give mean, median, 95th percentile and maximum in milliseconds. Use `node tests/crowd-timing.cjs previous.html` to compare releases.
- Run `npm run test:travel-timing` for repeated out-and-back trips. The optional `LAPS` environment variable changes the number of trips. Each trip moves roughly 338 tiles on an accelerated route. This test records frame times, small map redraws, terrain counts and retained JavaScript heap after garbage collection. It does not measure all native or graphics memory. Run timing tests individually.

The test APK passed signature and ZIP alignment checks. Touch behavior was checked in Chromium mobile emulation. Physical Android testing remains outstanding. The font and QR library licenses are included.

## License

- **Code**: GPL-3.0, see `LICENSE`. You can use, change and share it. Versions you share must stay under the same license.
- **Art**: CC BY 4.0, see `LICENSE-ART.md`. Credit "Pinehold".
- **Name and logo**: not licensed. Give changed versions their own name.
- **Font**: Nunito, see `game/nunito-license.txt`.

Created and directed by [Md Sakir Ahmed](https://github.com/nemesis720). The work was done with AI assistance:

- **Up to version 2.8:** OpenAI’s ChatGPT (Codex) assisted with all programming, debugging and asset generation.
- **After version 2.8, up to 7.0.1:** Anthropic’s Claude assisted with the coding, and ChatGPT with asset generation.

ChatGPT also assisted with research documentation.
