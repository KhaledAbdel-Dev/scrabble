/* ============================================================================
 *  File:    js/dictionary.js
 *  Project: COMP 4610 GUI I  -  HW5  -  A Bit of Scrabble (Drag-and-Drop)
 *  EXTRA CREDIT (word validation).  Exposes ScrabbleDict.isValid(word).
 *
 *  How the word list is sourced, in priority order:
 *    1. If the page is served over http(s) and a file named "words.txt" sits
 *       next to the HTML, load() fetches it.  On the UML Linux machines you can
 *       create it once with:   cp /usr/share/dict/words words.txt
 *    2. Otherwise (e.g. opened via file://) it falls back to the built-in list
 *       below: the full set of official two-letter Scrabble words plus several
 *       hundred common English words, which is enough to demonstrate the
 *       feature offline.
 *
 *  Word-list credit: two-letter list from the official NASPA/TWL Scrabble word
 *  list; longer words are common English vocabulary.
 * ==========================================================================*/

var ScrabbleDict = (function () {
    "use strict";

    /* ----- built-in fallback list ---------------------------------------- */
    /* Official two-letter Scrabble words. */
    var TWO_LETTER = ("AA AB AD AE AG AH AI AL AM AN AR AS AT AW AX AY " +
        "BA BE BI BO BY DA DE DO ED EF EH EL EM EN ER ES ET EW EX FA FE " +
        "GI GO HA HE HI HM HO ID IF IN IS IT JO KA KI LA LI LO MA ME MI " +
        "MM MO MU MY NA NE NO NU OD OE OF OH OI OK OM ON OP OR OS OW OX OY " +
        "PA PE PI PO QI RE SH SI SO TA TE TI TO UH UM UN UP UR US UT WE WO " +
        "XI XU YA YE YO ZA").split(" ");

    /* A spread of common 3+ letter words so offline validation is useful. */
    var COMMON = ("THE AND FOR ARE BUT NOT YOU ALL ANY CAN HAD HER WAS ONE OUR " +
        "OUT DAY GET HAS HIM HIS HOW MAN NEW NOW OLD SEE TWO WAY WHO BOY DID " +
        "ITS LET PUT SAY SHE TOO USE DAD MOM CAT DOG SUN RUN FUN BIG RED BED " +
        "TEN PEN HAT BAT RAT MAT SAT FAT HOT POT TOP TIP SIP SAP MAP NAP TAP " +
        "CAP GAP LAP RAP YAP ZIP RIP DIP HIP LIP PIP WIN BIN PIN TIN FIN GIN " +
        "DEN HEN MEN PEN TEN WET JET NET PET SET VET BET LET MET YES JOB JOG " +
        "LOG FOG DOG COG BOG HOG TOY JOY BOX FOX SIX FIX MIX TAX WAX FLY DRY " +
        "CRY TRY SKY SPY PLY ASK ART CAR EAR FAR JAR BAR TAR WAR EAT TEA SEA " +
        "PEA EGG ICE AGE AIM AID AIR ARM BAG BAN BAD BAY BEE BEG BID BIT BOW " +
        "BUG BUS BUY COW CUB CUP CUT DAB DAM DIG DIM DOT DUB DUE DUG EAR ELF " +
        "ELM END FAN FED FEE FEW FIB FIG FIT FUR GAS GEL GEM GUM GUN GUT GYM " +
        "HAM HAY HID HIT HUB HUG HUT INK JAM JAW JOT KEY KID KIN KIT LAB LAD " +
        "LAG LAW LAY LED LEG LID LIT LOB LOT LOW MAD MOP MUD MUG NUT OAK OAR " +
        "OWL OWN PAD PAL PAN PAW PAY PIG PIE PIT POP PUP RAG RAM RAW RAY RIB " +
        "RIM ROB ROD ROT ROW RUB RUG RUM SAD SAG SAW SEW SIN SIR SIT SKI SOB " +
        "SOD SON SOW SPA SUB SUM TAB TAD TAG TAN TUB TUG VAN VAT VIA VOW WAG " +
        "WIG ZAP ZOO ABLE ACID AGED ALSO AREA ARMY AWAY BABY BACK BALL BAND " +
        "BANK BASE BATH BEAR BEAT BEEN BEER BELL BELT BEST BIKE BIRD BLUE BOAT " +
        "BODY BONE BOOK BOOM BOOT BORN BOSS BOTH BOWL BULK BURN BUSY CAKE CALL " +
        "CALM CAME CAMP CARD CARE CASE CASH CAST CELL CHAT CITY CLUB COAL COAT " +
        "CODE COLD COME COOK COOL COPY CORN COST CREW CROP DARK DATA DATE DAWN " +
        "DAYS DEAD DEAL DEAR DEBT DEEP DESK DIAL DIET DIRT DISH DOOR DOSE DOWN " +
        "DRAW DREW DROP DRUG DRUM DUAL DUKE DUST DUTY EACH EARN EASE EAST EASY " +
        "EDGE ELSE EVEN EVER EVIL EXIT FACE FACT FADE FAIL FAIR FALL FARM FAST " +
        "FATE FEAR FEED FEEL FEET FELL FELT FILE FILL FILM FIND FINE FIRE FIRM " +
        "FISH FIVE FLAT FLEE FLEW FLOW FOOD FOOT FORD FORM FORT FOUR FREE FROM " +
        "FUEL FULL FUND GAIN GAME GATE GAVE GEAR GIFT GIRL GIVE GLAD GOAL GOAT " +
        "GOLD GOLF GONE GOOD GRAY GREW GREY GRIP GROW GULF HAIR HALF HALL HAND " +
        "HANG HARD HARM HATE HAVE HEAD HEAR HEAT HELD HELL HELP HERE HERO HIDE " +
        "HIGH HILL HINT HIRE HOLD HOLE HOLY HOME HOPE HOST HOUR HUGE HUNG HUNT " +
        "HURT IDEA INCH INTO IRON ITEM JOIN JUMP JURY JUST KEEN KEEP KEPT KICK " +
        "KILL KIND KING KISS KNEE KNEW KNOW LACK LADY LAID LAKE LAMP LAND LANE " +
        "LAST LATE LEAD LEAF LEAN LEFT LEND LENS LESS LIFE LIFT LIKE LINE LINK " +
        "LIST LIVE LOAD LOAN LOCK LOFT LONG LOOK LOOP LORD LOSE LOSS LOST LOUD " +
        "LOVE LUCK MADE MAIL MAIN MAKE MALE MALL MANY MARK MASS MATE MEAL MEAN " +
        "MEAT MEET MELT MENU MERE MILD MILE MILK MILL MIND MINE MISS MODE MOOD " +
        "MOON MORE MOST MOVE MUCH MUST NAME NEAR NECK NEED NEWS NEXT NICE NINE " +
        "NODE NONE NOON NOSE NOTE OPEN ORAL OVER PACE PACK PAGE PAID PAIN PAIR " +
        "PALE PALM PARK PART PASS PAST PATH PEAK PICK PILE PINE PINK PIPE PLAN " +
        "PLAY PLOT PLUG PLUS POEM POET POLE POLL POOL POOR PORT POSE POST POUR " +
        "PRAY PREP PULL PURE PUSH RACE RAIL RAIN RANK RARE RATE READ REAL REAR " +
        "RELY RENT REST RICE RICH RIDE RING RISE RISK ROAD ROCK ROLE ROLL ROOF " +
        "ROOM ROOT ROPE ROSE RULE RUSH SAFE SAID SAKE SALE SALT SAME SAND SAVE " +
        "SEAT SEED SEEK SEEM SEEN SELF SELL SEND SENT SHIP SHOE SHOP SHOT SHOW " +
        "SHUT SICK SIDE SIGN SILK SING SINK SITE SIZE SKIN SLIP SLOW SNOW SOAP " +
        "SOFT SOIL SOLD SOLE SOME SONG SOON SORT SOUL SOUP SPIN SPOT STAR STAY " +
        "STEP STOP SUCH SUIT SURE SWIM TAKE TALE TALK TALL TANK TAPE TASK TEAM " +
        "TEAR TELL TEND TERM TEST TEXT THAN THAT THEM THEN THEY THIN THIS THUS " +
        "TIDE TIDY TILE TIME TINY TIRE TOLD TOLL TONE TOOK TOOL TOUR TOWN TREE " +
        "TRIP TRUE TUNE TURN TWIN TYPE UGLY UNIT UPON USED USER VARY VAST VERY " +
        "VICE VIEW VOTE WAGE WAIT WAKE WALK WALL WANT WARD WARM WASH WAVE WEAK " +
        "WEAR WEEK WELL WENT WERE WEST WHAT WHEN WHOM WIDE WIFE WILD WILL WIND " +
        "WINE WING WIPE WIRE WISE WISH WITH WOOD WORD WORE WORK WORM WRAP YARD " +
        "YEAR YOUR ZERO ZONE QUIZ QUIT QUEEN QUICK QUIET JAZZ").split(/\s+/);

    var WORDS = new Set();
    function add(list) {
        for (var i = 0; i < list.length; i++) {
            if (list[i]) { WORDS.add(list[i].toUpperCase()); }
        }
    }
    add(TWO_LETTER);
    add(COMMON);

    var externalLoaded = false;

    /* Try to upgrade to the full system dictionary if it is reachable. */
    function load() {
        if (typeof fetch !== "function") { return Promise.resolve(false); }
        return fetch("words.txt")
            .then(function (resp) {
                if (!resp.ok) { throw new Error("no words.txt"); }
                return resp.text();
            })
            .then(function (text) {
                var lines = text.split(/\r?\n/);
                for (var i = 0; i < lines.length; i++) {
                    var w = lines[i].trim();
                    if (w && /^[A-Za-z]+$/.test(w)) { WORDS.add(w.toUpperCase()); }
                }
                externalLoaded = true;
                return true;
            })
            .catch(function () { return false; });   /* keep the built-in list */
    }

    function isValid(word) {
        return WORDS.has(String(word).toUpperCase());
    }

    return {
        load: load,
        isValid: isValid,
        usingSystemDictionary: function () { return externalLoaded; },
        size: function () { return WORDS.size; }
    };
})();

if (typeof module !== "undefined" && module.exports) {
    module.exports = ScrabbleDict;
}
