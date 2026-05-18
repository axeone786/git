# Venom Arena Code Map

The full playable game is in `game.js`.

- Character data starts near the top in `fighters`.
- Extra fighter stats are applied in `statProfiles`.
- Signature attacks and ultimates are applied in `moveProfiles`.
- Story Mode uses `conquest`, `storyArena`, and the `startStory...` functions.
- Keyboard controls are in `soloKeys`, `p1Keys`, and `p2Keys`.
- Movement, jump buffering, dash, attacks, poison, and bot behavior are in the update functions.
- Canvas drawing starts at `draw`, then branches into the arena, effects, HUD, and character renderers.
- Character art is drawn by the named renderers plus `drawVariantFighter` and `drawSignatureDetails` for the expanded roster.
- The Python version is in `python_game/venom_arena.py`.

Everything is local. There are no generated preview screens required.
