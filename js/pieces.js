/* ============================================================================
 *  File:    js/pieces.js
 *  Project: COMP 4610 GUI I  -  HW5  -  A Bit of Scrabble (Drag-and-Drop)
 *
 *  The Scrabble letter-distribution data structure: the value of each tile and
 *  how many of each exist in the bag.  This is the canonical 100-tile English
 *  set (98 letter tiles + 2 blanks).  It is embedded here so the game runs from
 *  the local file system with no fetch()/CORS issues; the identical data is also
 *  provided as data/pieces.json.
 *
 *  Data-structure credit: JSON form by Ramon Meza and Jason Downing (UMass
 *  Lowell); associative-array form by Prof. Jesse M. Heines. Amounts/values
 *  follow the official Hasbro distribution.
 * ==========================================================================*/

var ScrabblePieces = {
    /* Each entry: letter, point value, and count in a full bag.
     * "_" is the blank tile (value 0, can stand in for any letter). */
    distribution: [
        { letter: "A", value: 1,  amount: 9  },
        { letter: "B", value: 3,  amount: 2  },
        { letter: "C", value: 3,  amount: 2  },
        { letter: "D", value: 2,  amount: 4  },
        { letter: "E", value: 1,  amount: 12 },
        { letter: "F", value: 4,  amount: 2  },
        { letter: "G", value: 2,  amount: 3  },
        { letter: "H", value: 4,  amount: 2  },
        { letter: "I", value: 1,  amount: 9  },
        { letter: "J", value: 8,  amount: 1  },
        { letter: "K", value: 5,  amount: 1  },
        { letter: "L", value: 1,  amount: 4  },
        { letter: "M", value: 3,  amount: 2  },
        { letter: "N", value: 1,  amount: 6  },
        { letter: "O", value: 1,  amount: 8  },
        { letter: "P", value: 3,  amount: 2  },
        { letter: "Q", value: 10, amount: 1  },
        { letter: "R", value: 1,  amount: 6  },
        { letter: "S", value: 1,  amount: 4  },
        { letter: "T", value: 1,  amount: 6  },
        { letter: "U", value: 1,  amount: 4  },
        { letter: "V", value: 4,  amount: 2  },
        { letter: "W", value: 4,  amount: 2  },
        { letter: "X", value: 8,  amount: 1  },
        { letter: "Y", value: 4,  amount: 2  },
        { letter: "Z", value: 10, amount: 1  },
        { letter: "_", value: 0,  amount: 2  }
    ],

    /* Quick value lookup, e.g. ScrabblePieces.valueOf("Q") -> 10 */
    valueOf: function (letter) {
        for (var i = 0; i < this.distribution.length; i++) {
            if (this.distribution[i].letter === letter) {
                return this.distribution[i].value;
            }
        }
        return 0;
    }
};

/* Export for the headless Node test harness; ignored by the browser. */
if (typeof module !== "undefined" && module.exports) {
    module.exports = ScrabblePieces;
}
