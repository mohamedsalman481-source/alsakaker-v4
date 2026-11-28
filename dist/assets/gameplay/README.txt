ALSAKAKER GAMEPLAY ART — PRODUCTION CONTRACT

Artwork was generated and edited with the built-in image generation tool,
using the approved Alsakaker illustrations and the family's supplied likeness
references. Costumes are actual clothing edits that preserve skin, hair and
identity; they are not whole-image colour filters.

HEROES
Two protagonists, each with default + racer, garden, mechanic, sailor, rain
and party clothing. Each file has 24 slots in a 6-column x 4-row atlas.
Cell: 256 x 256. Fixed foot anchor: (128,244). All frames face right.
State order: run 0..7 (12 fps), idle 8..11 (4 fps), jump 12..15 (8 fps),
attack 16..19 (14 fps), recoil 20..21 (8 fps), climb 22..23 (6 fps).
Sprite sheets were chosen over full skeletal deformation so curved curls,
face shading and three-dimensional-looking clothes keep coherent silhouettes.
Weapons attach as a separate small rig, rather than deforming the painted body.
The original Layali atlas used extra jump poses; the packer maps its slots
into the same canonical state order as Layla.

ENEMIES
Eight original archetypes, in this order: runner, shield guard, thrower,
tech saboteur, patrol robot, drone, guard dog, crow.
enemies.webp: 4 x 2 display/cutout atlas, 512px cells.
enemies-walk.webp: 4 x 8 animation atlas, 256px cells, four phases per family.
Animation index: enemy type * 4 + phase. Suggested rate: 8 fps.
Ground foot anchor (128,244); airborne drone/crow centre anchor (128,128).

OTHER SHEETS
bosses.webp: 4 x 2, B1..B8, 512px cells; unique main boss silhouettes.
support.webp: 3 x 2, inventor, courier, mechanic, parakeet, father, mother.
Parent cells use the revised slimmer and more refined designs.
weapons.webp: 3 x 2, slingshot, baton, boomerang, foam blaster,
magnetic gauntlet, light launcher; 256px cells.
forms.webp: 2 x 2, monkey, falcon, wild cat, tortoise; 512px cells.
vehicles.webp: 2 x 1, rally buggy, friendly foam tank; 512px cells.
The vehicles contain the two heroines and have transparent scenery-free edges.

METADATA / PACKING
animation-manifest.js exports HERO_ANIMATION, SPRITE_ATLASES,
GAMEPLAY_ASSETS, COSTUME_ASSETS, ENEMY_ANIMATION, WEAPON_GRIPS and
WEAPON_FACING. Weapon grips are normalized relative to each tight source crop;
the foam blaster faces left and should be mirrored for right-facing aim.
SPRITE_ATLASES contains authoritative source rectangles and anchors.
Atlas packing only crops, resizes and repositions existing RGBA artwork;
it does not paint content or remove backgrounds algorithmically.
All background extraction was performed by imagegen, then alpha was checked.
WebP quality 90, full alpha quality. Costume atlases should load on demand.

PROMPT FAMILIES
- Fixed-camera, equal-cell, same-identity heroine sprite cycles.
- Clothing-only, same-24-pose edits for six distinct wearable outfits.
- Transparent extraction of approved enemies, bosses, equipment and forms.
- Four continuous gait/wing/rotor phases for each enemy archetype.
- Identity-preserving, slimmer natural adult parent character refinement.
- Right-facing isolated game buggy and tank sprites, with no background.

ADDITIONAL GAMEPLAY MOTION
rivals.webp: 3 x 1, 512px cells, purple / navy-orange / lime-teal cars,
each driven by a different small robot. No family children in rival vehicles.
forms-walk.webp: 4 x 4, 256px cells, four genuine motion phases each for
monkey, falcon, wild cat and tortoise. Anchor (128,244), 8 fps suggested.
Both entries are appended to the exported asset and source-rectangle registries.
