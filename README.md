# HW5 &mdash; A Bit of Scrabble with Drag-and-Drop

**Author:** &lt;Khaled Abdelrahman&gt;
**Email:** &lt;khaled_abdelrahman@student.uml.edu&gt;
**Course:** UMass Lowell COMP 4610 &mdash; GUI Programming I
**Assignment:** Homework 5
**Repository:** &lt;https://github.com/KhaledAbdel-Dev/scrabble&gt; 
**Live Page:** https://khaledabdel-dev.github.io/scrabble/


---

## What this is

A browser game of Scrabble built with **jQuery UI** drag-and-drop. Tiles are
dealt to a rack; you drag them onto a board, the program identifies which tile
landed on which square, scores the word (including premium-square bonuses), and
lets you keep playing word after word until the bag is empty or you restart.

There are two playable boards, both driven by the **same engine**:

| Page | Board | Status |
|------|-------|--------|
| `singleline.html` | One row of 15 squares (**required**) | Complete |
| `fullboard.html`  | Full standard 15&times;15 board (**extra credit**) | Complete |
| `index.html`      | Launcher linking the two | Complete |

Open **`index.html`** to choose a board, or open either game page directly.

---

## How to run

No build step and no internet connection are required &mdash; jQuery and jQuery UI
are bundled locally in `lib/`.

1. Unzip the project.
2. Double-click **`index.html`** (or `singleline.html`) to open it in any modern
   browser.

That is enough for the full game, including all required features and the
full-board extra credit.

### Optional: enable real-dictionary word validation

The "Validate words against a dictionary" checkbox uses a built-in word list by
default (every official 2-letter Scrabble word plus several hundred common
words). To validate against the full system dictionary instead, serve the folder
over HTTP so the browser is allowed to `fetch` a word file:

```bash
cd <project-folder>
cp /usr/share/dict/words words.txt     # on the Linux/macOS submission server
python3 -m http.server 8000
# then visit http://localhost:8000/singleline.html
```

If `words.txt` is present and reachable, the status line reports
"system dictionary"; otherwise it falls back to the built-in list automatically.

---

## Features implemented (mapped to the grading rubric)

**Program design / integrity**

- Random 7-tile draw from a bag with the correct standard distribution
  (98 letter tiles + 2 blanks = **100 tiles**).
- Drag a tile from the rack to a board square with jQuery UI
  `draggable`/`droppable`; the program records exactly which tile is on which
  square.
- Premium squares: Double/Triple Letter (DL/TL), Double/Triple Word (DW/TW), and
  a center star that scores as a double word.
- Live display of the current word and its score as you place tiles, plus a
  per-letter scoring breakdown.
- Correct scoring including letter multipliers, then word multipliers applied to
  the whole word.
- Play multiple words in one game: after each submitted word the board clears,
  the rack refills to 7, and the score **accumulates** until you start a New Game
  or the bag empties.
- A tile can only go from the rack to a board square &mdash; dropped anywhere else
  it snaps back to the rack.
- Once a tile is placed it locks and cannot be moved (use **Recall Tiles** to
  pull your current, un-submitted tiles back).
- After the first tile, each new tile must be orthogonally adjacent to an
  already-placed tile (no gaps); a non-adjacent drop bounces back. On submit, the
  placement must be a single straight line with no holes.
- **New Game** restarts at any time.

**Blanks**

- Blank tiles are worth 0 points. When you place one, a chooser asks which letter
  it represents; that letter is shown on the tile and used to build the word.

**Extra credit**

- *Full board lines* &mdash; `fullboard.html` implements the complete standard
  15&times;15 premium-square layout using the same engine. The required
  single-line board is also included, as the assignment requires.
- *Word validation* &mdash; optional dictionary checking (built-in list, or the
  system `/usr/share/dict/words` when served over HTTP, as described above).

---

## Controls

- **Submit Word** &mdash; score the placed word, bank it, clear the board, refill the rack.
- **Recall Tiles** &mdash; return the tiles you just placed to your rack.
- **Deal New Hand** &mdash; swap your current rack for a fresh 7 tiles.
- **New Game** &mdash; reset the score, the bag, and the board.
- **Validate words** &mdash; toggle dictionary checking on submit.

---

## Project structure

```
index.html            Launcher linking both boards
singleline.html       Required single-line (1x15) game
fullboard.html        Extra-credit full (15x15) game
css/
  scrabble.css        All styling (board, wood tiles, rack, modal, responsive)
js/
  pieces.js           Tile distribution + point values (ScrabblePieces)
  dictionary.js       Optional word validation (ScrabbleDict)
  scrabble.js         The game engine (rendering, drag-drop, scoring, rounds)
data/
  pieces.json         Tile distribution as JSON (source data)
lib/                  Local jQuery 3.7.1 + jQuery UI 1.13.3 (offline)
README.md             This file
```

### Design decisions

- **One engine, two boards.** `js/scrabble.js` exposes `buildSingleLineLayout()`
  and `buildFullBoardLayout()`; each page calls `Scrabble.init({ layout })` with
  the layout it wants. All rendering, drag-drop wiring, scoring, and round logic
  is shared, so the required and extra-credit versions can never drift apart.
- **Pure scoring logic.** Word/score computation lives in DOM-free functions
  (`analyzePlacements`, `letterMultiplier`, `wordMultiplier`) so it can be unit
  tested in Node without a browser. See `test/test-scrabble.js`
  (`node test/test-scrabble.js` &mdash; 32 assertions).
- **CSS-rendered tiles.** Tiles are drawn with CSS (a maple gradient, engraved
  letter, and subscript point value) rather than sliced from the provided sprite
  image. This keeps the project self-contained and crisp at any size; the
  distribution image is still credited below.
- **Offline by design.** jQuery and jQuery UI ship in `lib/`, so the game needs
  no network access and no CDN.
