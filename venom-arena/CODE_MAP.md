# Venom Arena Code Map

The full playable game is in `game.js`.

- Character data starts near the top in `fighters`.
- Keyboard controls are in `controlKeys` and `playerInput`.
- Movement, jump buffering, dash, attacks, poison, and bot behavior are in the update functions.
- Canvas drawing starts at `draw`, then branches into the arena, effects, HUD, and character renderers.
- Character art is drawn by `drawVPeak`, `drawAstra`, `drawForge`, `drawTide`, and `drawVolt`.
- The Python version is in `python_game/venom_arena.py`.

Everything is local. There are no generated preview screens required.
