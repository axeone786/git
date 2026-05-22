# Venom Arena

An original platform fighter inspired by fast arena brawlers. The lead fighter, Nox, uses poison blades, venom flasks, toxic clouds, and venom-rain ultimates.

This project has two playable versions:

- Browser version: open `index.html`.
- Python version: run `python_game/venom_arena.py` with Pygame.

## Browser Version

Open `index.html` in Chrome, Safari, Edge, or VS Code Live Server.

The browser version now has 25 fighters total: the original 5 plus 20 new characters. Fighters have varied speed, air, power, range, defense, control, and ultimate-charge stats.
Every fighter has a mechanically different signature attack and ultimate: poison clouds, mine loops, overdrives, force fields, lightning storms, heavy armored hits, pulls, lifts, waves, and radial barrages all behave differently in-game. See `MOVES.md` for the full roster list.
Story Mode adds Conquest, a boss whose arena has no falling and sends three one-life fighters at you at once.

## Python Version

In VS Code Terminal:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 python_game/venom_arena.py
```

You can also use VS Code's Run and Debug panel and choose **Run Python Venom Arena**.

## Controls: Solo / Bot Match

- Move: `A` / `D` or arrow keys.
- Jump: `W`, `Up`, or `Space`.
- Fast fall: `S` or `Down`.
- Light attack: `J` or `Z`.
- Special attack: `K` or `X`.
- Dash: `L`, `C`, or `Shift`.
- Ultimate: `U`.
- Pause: `P`.
- Restart round: `R`.

## Controls: Local 2 Player

Player 1:

- Move: `A` / `D`.
- Jump: `W` or `Space`.
- Fast fall: `S`.
- Light attack: `F`.
- Special attack: `G`.
- Dash: `H`.
- Ultimate: `R`.

Player 2:

- Move: arrow keys.
- Jump: `Up` or `Enter`.
- Fast fall: `Down`.
- Light attack: `J`.
- Special attack: `K`.
- Dash: `L` or right `Shift`.
- Ultimate: `U`.

The character select screen supports mouse clicks. Use the menu buttons to change mode, bot difficulty, and arena.

## Code

- `index.html`: starts the game.
- `styles.css`: page layout and canvas presentation.
- `game.js`: all gameplay, controls, character data, physics, effects, and drawing.
- `MOVES.md`: the signature attack and ultimate list for every fighter.
- `python_game/venom_arena.py`: Python/Pygame version.

## Share

Fastest ways to share:

- Send `venom-arena-download.zip` in Messages.
- Push this folder to GitHub and send the repository link.
- For the browser version, enable GitHub Pages and send the live page link.
