/* ============================================================================
 *  File:    js/scrabble.js
 *  Project: COMP 4610 GUI I  -  HW5  -  A Bit of Scrabble (Drag-and-Drop)
 *
 *  The whole game engine.  One engine drives BOTH deliverables:
 *    - the required single-line board (1 x 15), and
 *    - the extra-credit full board (15 x 15).
 *  The only difference is the layout array passed to Scrabble.init().
 *
 *  Built with jQuery UI .draggable() (tiles) and .droppable() (board squares).
 *
 *  The scoring / word-analysis logic is written as PURE functions
 *  (analyzePlacements, letterMultiplier, wordMultiplier) that take plain data
 *  and contain no DOM, so they can be unit-tested headlessly (see
 *  test/test-scrabble.js) and reused by both boards.
 *
 *  Acknowledgements: jQuery (jquery.org) and jQuery UI (jqueryui.com);
 *  letter distribution credit in js/pieces.js.
 * ==========================================================================*/

var Scrabble = (function ($) {
    "use strict";

    /* ---- square-type codes (used by the layout arrays) ------------------ */
    var SQ = {
        NORMAL: 0,   /* plain tan square                  */
        DL:     1,   /* double letter (light blue)        */
        TL:     2,   /* triple letter (dark blue)         */
        DW:     3,   /* double word   (pink)              */
        TW:     4,   /* triple word   (red)               */
        CENTER: 5    /* centre star; scores as double word */
    };

    var RACK_SIZE = 7;

    /* ======================================================================
     *  PURE SCORING LOGIC  (no DOM -- safe to unit test)
     * ====================================================================*/

    /* Multiplier applied to a single tile's value because of its square. */
    function letterMultiplier(type) {
        if (type === SQ.DL) { return 2; }
        if (type === SQ.TL) { return 3; }
        return 1;
    }

    /* Multiplier applied to the whole word because of a square. */
    function wordMultiplier(type) {
        if (type === SQ.DW || type === SQ.CENTER) { return 2; }
        if (type === SQ.TW) { return 3; }
        return 1;
    }

    /* The letter a placement contributes (blanks use their chosen letter). */
    function placementLetter(p) {
        return p.isBlank ? (p.assignedLetter || "?") : p.letter;
    }

    /*
     * analyzePlacements(entries)
     *   entries: array of { row, col, type, value, isBlank, assignedLetter, letter }
     *   returns: {
     *     count, word, score, isLine, contiguous, orientation, breakdown
     *   }
     * A valid play is a single straight line (all same row OR all same column)
     * with no gaps between the tiles.
     */
    function analyzePlacements(entries) {
        var info = {
            count: entries.length, word: "", score: 0,
            isLine: true, contiguous: true, orientation: null, breakdown: ""
        };
        if (entries.length === 0) { return info; }

        var rows = {}, cols = {};
        entries.forEach(function (e) { rows[e.row] = true; cols[e.col] = true; });
        var rowCount = Object.keys(rows).length;
        var colCount = Object.keys(cols).length;

        var ordered;
        if (rowCount === 1) {
            info.orientation = "across";
            ordered = entries.slice().sort(function (a, b) { return a.col - b.col; });
        } else if (colCount === 1) {
            info.orientation = "down";
            ordered = entries.slice().sort(function (a, b) { return a.row - b.row; });
        } else {
            info.isLine = false;           /* bent / scattered -> not a word  */
            ordered = entries.slice();
        }

        if (info.isLine) {
            var axis = ordered.map(function (e) {
                return info.orientation === "across" ? e.col : e.row;
            });
            var min = Math.min.apply(null, axis);
            var max = Math.max.apply(null, axis);
            info.contiguous = ((max - min + 1) === ordered.length);
        }

        /* word string + score (works even for a non-line, for live preview) */
        var sum = 0, wMult = 1, parts = [];
        ordered.forEach(function (e) {
            var lm = letterMultiplier(e.type);
            sum += e.value * lm;
            wMult *= wordMultiplier(e.type);
            parts.push(placementLetter(e) + "(" + e.value + (lm > 1 ? "\u00d7" + lm : "") + ")");
        });
        info.word = ordered.map(placementLetter).join("");
        info.score = sum * wMult;
        info.breakdown = parts.join(" + ") + " = " + sum +
            (wMult > 1 ? "  \u00d7" + wMult + " word bonus" : "") +
            "  =  " + info.score;
        return info;
    }

    /* ---- layout builders ------------------------------------------------ */

    /* The required single line: 15 squares including all four premium types
     * (so it satisfies "at least two types of bonus squares" and then some). */
    function buildSingleLineLayout() {
        var T = SQ;
        return [[
            T.TW, T.NORMAL, T.DL, T.NORMAL, T.DW, T.TL, T.NORMAL,
            T.CENTER,
            T.NORMAL, T.TL, T.DW, T.NORMAL, T.DL, T.NORMAL, T.TW
        ]];
    }

    /* The standard 15x15 Scrabble premium-square layout (extra credit). */
    function buildFullBoardLayout() {
        var n = 15, g = [], r, c;
        for (r = 0; r < n; r++) {
            g.push([]);
            for (c = 0; c < n; c++) { g[r].push(SQ.NORMAL); }
        }
        function set(coords, type) {
            coords.forEach(function (p) { g[p[0]][p[1]] = type; });
        }
        set([[0,0],[0,7],[0,14],[7,0],[7,14],[14,0],[14,7],[14,14]], SQ.TW);
        set([[1,1],[2,2],[3,3],[4,4],[13,13],[12,12],[11,11],[10,10],
             [1,13],[2,12],[3,11],[4,10],[13,1],[12,2],[11,3],[10,4]], SQ.DW);
        set([[1,5],[1,9],[5,1],[5,5],[5,9],[5,13],
             [9,1],[9,5],[9,9],[9,13],[13,5],[13,9]], SQ.TL);
        set([[0,3],[0,11],[2,6],[2,8],[3,0],[3,7],[3,14],
             [6,2],[6,6],[6,8],[6,12],[7,3],[7,11],
             [8,2],[8,6],[8,8],[8,12],[11,0],[11,7],[11,14],
             [12,6],[12,8],[14,3],[14,11]], SQ.DL);
        g[7][7] = SQ.CENTER;
        return g;
    }

    /* ======================================================================
     *  BROWSER ENGINE  (everything below needs jQuery + the DOM)
     * ====================================================================*/

    var state = {
        layout: null,
        bag: [],            /* array of letters still in the bag             */
        placed: {},         /* "r-c" -> placement record (this turn's tiles) */
        totalScore: 0,
        words: [],          /* [{ word, score }]                             */
        tileSeq: 0,
        validateWords: false
    };

    /* cached jQuery handles */
    var $board, $rack, $status, $word, $wordScore, $total, $bag, $wordsBody, $breakdown;

    function keyOf(r, c) { return r + "-" + c; }
    function squareClass(t) {
        return { 0: "sq-normal", 1: "sq-dl", 2: "sq-tl", 3: "sq-dw", 4: "sq-tw", 5: "sq-center" }[t];
    }
    function squareLabel(t) {
        return { 0: "", 1: "DL", 2: "TL", 3: "DW", 4: "TW", 5: "\u2605" }[t];
    }

    /* ---- the bag -------------------------------------------------------- */
    function fillBag() {
        state.bag = [];
        ScrabblePieces.distribution.forEach(function (d) {
            for (var i = 0; i < d.amount; i++) { state.bag.push(d.letter); }
        });
    }
    function drawLetter() {
        if (state.bag.length === 0) { return null; }
        var idx = Math.floor(Math.random() * state.bag.length);
        return state.bag.splice(idx, 1)[0];
    }
    function returnLetterToBag(letter) { state.bag.push(letter); }

    /* ---- tiles ---------------------------------------------------------- */
    function makeTileObj(letter) {
        return {
            id: "tile-" + (++state.tileSeq),
            letter: letter,
            value: ScrabblePieces.valueOf(letter),
            isBlank: (letter === "_")
        };
    }

    function createTileElement(tileObj) {
        var $t = $("<div>", { id: tileObj.id, "class": "tile" });
        $t.append($("<span>", { "class": "tile-letter", text: tileObj.isBlank ? "" : tileObj.letter }));
        $t.append($("<span>", { "class": "tile-value", text: tileObj.isBlank ? "" : tileObj.value }));
        if (tileObj.isBlank) { $t.addClass("blank"); }
        $t.data("tileObj", tileObj);
        makeDraggable($t);
        return $t;
    }

    function makeDraggable($t) {
        $t.draggable({
            revert: "invalid",          /* dropped off a square -> snap back  */
            revertDuration: 200,
            zIndex: 1000,
            scroll: false,
            start: function () { $(this).addClass("dragging"); clearStatus(); },
            stop:  function () { $(this).removeClass("dragging"); }
        });
    }

    /* ---- board ---------------------------------------------------------- */
    function renderBoard() {
        var layout = state.layout;
        $board.empty();
        $board.css("grid-template-columns", "repeat(" + layout[0].length + ", var(--sq))");
        for (var r = 0; r < layout.length; r++) {
            for (var c = 0; c < layout[r].length; c++) {
                var type = layout[r][c];
                var $sq = $("<div>", { "class": "square " + squareClass(type) });
                $sq.data({ row: r, col: c, type: type, key: keyOf(r, c) });
                var lbl = squareLabel(type);
                if (lbl) { $sq.append($("<span>", { "class": "sq-label", text: lbl })); }
                makeDroppable($sq);
                $board.append($sq);
            }
        }
    }

    function makeDroppable($sq) {
        $sq.droppable({
            accept: ".tile",
            hoverClass: "square-hover",
            drop: function (event, ui) { handleDrop($(this), ui.draggable); }
        });
    }

    /* ---- placement ------------------------------------------------------ */
    function neighborsOccupied(row, col) {
        return !!(state.placed[keyOf(row, col - 1)] || state.placed[keyOf(row, col + 1)] ||
                  state.placed[keyOf(row - 1, col)] || state.placed[keyOf(row + 1, col)]);
    }

    function handleDrop($square, $tile) {
        var key = $square.data("key");

        if (state.placed[key]) {
            rejectDrop($tile, "That square is already taken.");
            return;
        }
        var row = $square.data("row"), col = $square.data("col");
        if (Object.keys(state.placed).length > 0 && !neighborsOccupied(row, col)) {
            rejectDrop($tile, "After the first tile, each tile must touch another tile (no gaps).");
            return;
        }

        var tileObj = $tile.data("tileObj");
        if (tileObj.isBlank) {
            openBlankChooser(function (chosen) {
                if (!chosen) { returnTileToRack($tile, false); return; }
                finalizePlacement($square, $tile, chosen);
            });
        } else {
            finalizePlacement($square, $tile, null);
        }
    }

    function finalizePlacement($square, $tile, assignedLetter) {
        var key = $square.data("key");
        $tile.detach().css({ top: 0, left: 0 }).addClass("placed").appendTo($square);
        /* lock the tile so it can no longer be moved (after UI settles) */
        window.setTimeout(function () { $tile.draggable("disable"); }, 0);

        if (assignedLetter) {
            $tile.find(".tile-letter").text(assignedLetter);
            $tile.addClass("assigned-blank");
        }

        var tileObj = $tile.data("tileObj");
        state.placed[key] = {
            row: $square.data("row"), col: $square.data("col"), type: $square.data("type"),
            value: tileObj.value, isBlank: tileObj.isBlank, letter: tileObj.letter,
            assignedLetter: assignedLetter, $tile: $tile
        };
        recomputeProvisional();
    }

    function rejectDrop($tile, msg) {
        setStatus(msg, true);
        returnTileToRack($tile, true);
    }

    function returnTileToRack($tile, flash) {
        $tile.draggable("enable");
        $tile.detach().removeClass("placed assigned-blank").css({ position: "", top: "", left: "" });
        var tileObj = $tile.data("tileObj");
        if (tileObj.isBlank) { $tile.find(".tile-letter").text(""); }
        $rack.append($tile);
        if (flash) {
            $tile.addClass("reject");
            window.setTimeout(function () { $tile.removeClass("reject"); }, 350);
        }
    }

    function recallTiles(announce) {
        Object.keys(state.placed).forEach(function (key) {
            returnTileToRack(state.placed[key].$tile, false);
        });
        state.placed = {};
        recomputeProvisional();
        if (announce) { setStatus("Tiles returned to your rack."); }
    }

    /* ---- rack ----------------------------------------------------------- */
    function refillRack() {
        var have = $rack.children(".tile").length;
        for (var i = have; i < RACK_SIZE; i++) {
            var letter = drawLetter();
            if (letter === null) { break; }     /* bag empty */
            $rack.append(createTileElement(makeTileObj(letter)));
        }
        updateBagCount();
    }

    function dealNewHand() {
        recallTiles(false);
        $rack.children(".tile").each(function () {
            returnLetterToBag($(this).data("tileObj").letter);
            $(this).remove();
        });
        refillRack();
        recomputeProvisional();
        setStatus("Dealt a fresh hand.");
    }

    /* ---- the live word + score ----------------------------------------- */
    function currentEntries() {
        return Object.keys(state.placed).map(function (k) { return state.placed[k]; });
    }

    function recomputeProvisional() {
        var info = analyzePlacements(currentEntries());
        $word.text(info.count ? info.word : "\u2014");
        $wordScore.text(info.count ? info.score : 0);
        if (info.count === 0) {
            $breakdown.text("");
        } else if (!info.isLine) {
            $breakdown.text("Tiles must form one straight line (all across or all down).");
        } else if (!info.contiguous) {
            $breakdown.text("There is a gap \u2014 connect the tiles.");
        } else {
            $breakdown.text(info.breakdown);
        }
    }

    /* ---- submit a word -------------------------------------------------- */
    function submitWord() {
        var info = analyzePlacements(currentEntries());

        if (info.count === 0) { setStatus("Place at least one tile on the board first.", true); return; }
        if (!info.isLine)     { setStatus("All tiles must form a single straight line.", true); return; }
        if (!info.contiguous) { setStatus("No gaps allowed \u2014 the tiles must be connected.", true); return; }

        if (state.validateWords) {
            if (info.word.length < 2) {
                setStatus("Words must be at least two letters long.", true);
                return;
            }
            if (!ScrabbleDict.isValid(info.word)) {
                setStatus("\u201c" + info.word + "\u201d is not in the dictionary. Recall and try another word.", true);
                return;
            }
        }

        state.totalScore += info.score;
        state.words.push({ word: info.word, score: info.score });

        /* consume the placed tiles -- they have been played */
        Object.keys(state.placed).forEach(function (key) {
            var p = state.placed[key];
            try { p.$tile.draggable("destroy"); } catch (e) { /* already gone */ }
            p.$tile.remove();
        });
        state.placed = {};

        refillRack();                /* bring the hand back up to 7          */
        recomputeProvisional();
        renderWordsTable();
        updateTotals();
        setStatus("Played \u201c" + info.word + "\u201d for " + info.score + " points!");
        checkGameOver();
    }

    /* ---- new game ------------------------------------------------------- */
    function newGame() {
        fillBag();
        state.placed = {};
        state.totalScore = 0;
        state.words = [];
        $rack.empty();
        renderBoard();               /* also clears any tiles sitting on it  */
        refillRack();
        renderWordsTable();
        updateTotals();
        recomputeProvisional();
        setStatus("New game started. Drag tiles from your rack to the board.");
    }

    function checkGameOver() {
        if (state.bag.length === 0 && $rack.children(".tile").length === 0) {
            setStatus("Game over \u2014 the bag is empty and your rack is clear. " +
                      "Final score: " + state.totalScore + ". Press \u201cNew Game\u201d to play again.");
        }
    }

    /* ---- small UI helpers ----------------------------------------------- */
    function updateTotals() { $total.text(state.totalScore); }
    function updateBagCount() { $bag.text(state.bag.length); }

    function setStatus(msg, isError) {
        $status.text(msg).toggleClass("error", !!isError);
    }
    function clearStatus() { $status.text("").removeClass("error"); }

    function renderWordsTable() {
        $wordsBody.empty();
        if (state.words.length === 0) {
            $wordsBody.append($("<tr>", { "class": "empty" })
                .append($("<td>", { colspan: 3, text: "No words played yet." })));
            return;
        }
        state.words.forEach(function (w, i) {
            var $tr = $("<tr>");
            $tr.append($("<td>", { text: (i + 1) }));
            $tr.append($("<td>", { text: w.word }));
            $tr.append($("<td>", { "class": "score", text: w.score }));
            $wordsBody.append($tr);
        });
    }

    /* ---- blank-tile letter chooser (modal) ------------------------------ */
    function openBlankChooser(callback) {
        var $overlay = $("<div>", { "class": "modal-overlay" });
        var $box = $("<div>", { "class": "modal-box" });
        $box.append($("<h3>", { text: "Choose a letter for the blank tile" }));
        var $grid = $("<div>", { "class": "letter-grid" });
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (L) {
            $("<button>", { "class": "letter-btn", text: L })
                .on("click", function () { close(); callback(L); })
                .appendTo($grid);
        });
        $box.append($grid);
        $box.append($("<button>", { "class": "btn btn-secondary", text: "Cancel" })
            .on("click", function () { close(); callback(null); }));
        $overlay.append($box);
        $("body").append($overlay);
        function close() { $overlay.remove(); }
    }

    /* ---- public init ---------------------------------------------------- */
    function init(options) {
        options = options || {};
        state.layout = options.layout || buildSingleLineLayout();

        $board      = $("#board");
        $rack       = $("#rack");
        $status     = $("#status");
        $word       = $("#current-word");
        $wordScore  = $("#current-score");
        $total      = $("#total-score");
        $bag        = $("#bag-count");
        $wordsBody  = $("#words-body");
        $breakdown  = $("#breakdown");

        $("#btn-submit").on("click", submitWord);
        $("#btn-recall").on("click", function () { recallTiles(true); });
        $("#btn-deal").on("click", dealNewHand);
        $("#btn-new").on("click", newGame);
        $("#chk-validate").on("change", function () {
            state.validateWords = this.checked;
            setStatus(this.checked
                ? ("Dictionary validation ON" +
                   (ScrabbleDict.usingSystemDictionary() ? " (system dictionary)." : " (built-in word list)."))
                : "Dictionary validation OFF.");
        });

        if (typeof ScrabbleDict !== "undefined" && ScrabbleDict.load) { ScrabbleDict.load(); }
        newGame();
    }

    /* expose engine + pure logic (the latter is what the test harness uses) */
    return {
        init: init,
        buildSingleLineLayout: buildSingleLineLayout,
        buildFullBoardLayout: buildFullBoardLayout,
        analyzePlacements: analyzePlacements,
        letterMultiplier: letterMultiplier,
        wordMultiplier: wordMultiplier,
        SQ: SQ
    };
})(typeof jQuery !== "undefined" ? jQuery : null);

if (typeof module !== "undefined" && module.exports) {
    module.exports = Scrabble;
}
