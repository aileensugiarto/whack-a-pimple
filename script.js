
let currPimpleTile = null;
let currBlackheadTile = null;

let duckTiles = new Set();
let currDuckTile = null;

let score = 0;
let gameOver = false;
let pimpleHits = 0;

let board;
let gameIntervals = [];

const BASE_BOARD_SIZE = 550;


// Original positions based on a 550px board
const positions = [
    { x: 150, y: 240, size: 45, rotation: 0 },
    { x: 245, y: 220, size: 45, rotation: 30 },
    { x: 330, y: 230, size: 50, rotation: -20 },

    { x: 125, y: 325, size: 60, rotation: -33 },
    { x: 240, y: 310, size: 55, rotation: 15 },
    { x: 360, y: 320, size: 45, rotation: 0 },

    { x: 130, y: 410, size: 50, rotation: 25 },
    { x: 260, y: 400, size: 55, rotation: -15 },
    { x: 380, y: 410, size: 45, rotation: -20 }
];


// HAMMER
let hammer;
let hammerHideTimeout;

const isTouchDevice = window.matchMedia(
    "(hover: none), (pointer: coarse)"
).matches;


window.onload = function () {

    board = document.getElementById("board");
    hammer = document.getElementById("hammer");

    setGame();

};


// SET GAME
function setGame() {

    board = document.getElementById("board");

    // Calculate scaling based on actual board width
    const scale = board.clientWidth / BASE_BOARD_SIZE;

    positions.forEach((pos, i) => {

        let tile = document.createElement("div");

        tile.id = i.toString();

        // Responsive positioning
        tile.style.left = (pos.x * scale) + "px";
        tile.style.top = (pos.y * scale) + "px";

        // Responsive sizing
        tile.style.width = (pos.size * scale) + "px";
        tile.style.height = (pos.size * scale) + "px";

        // Individual rotation
        tile.style.transform = `rotate(${pos.rotation}deg)`;

        tile.addEventListener("click", selectTile);

        board.appendChild(tile);

    });

    // Character spawning intervals
    gameIntervals.push(setInterval(setPimple, 1300));
    gameIntervals.push(setInterval(setBlackhead, 1000));
    gameIntervals.push(setInterval(setDuck, 1000));

}


// GET RANDOM EMPTY TILE
function getRandomTile(excludedTiles = []) {

    let availableTiles = Array.from(board.children).filter(tile => {
        return !excludedTiles.includes(tile);
    });

    if (availableTiles.length === 0) {
        return null;
    }

    let randomIndex = Math.floor(Math.random() * availableTiles.length);

    return availableTiles[randomIndex];

}


// PIMPLE
function setPimple() {

    if (gameOver) return;

    // Remove previous pimple
    if (currPimpleTile) {

        let oldPimple = currPimpleTile.querySelector(".pimple");

        if (oldPimple) oldPimple.remove();

    }

    currPimpleTile = null;
    pimpleHits = 0;

    // Avoid other characters
    let excluded = [
        currBlackheadTile,
        ...duckTiles
    ].filter(Boolean);

    let tile = getRandomTile(excluded);

    if (!tile) return;

    // Create new pimple
    let pimple = document.createElement("img");

    pimple.src = "images/pimple.png";
    pimple.classList.add("pimple");

    tile.appendChild(pimple);

    currPimpleTile = tile;

}


// BLACKHEAD
function setBlackhead() {

    if (gameOver) return;

    // Remove previous blackhead
    if (currBlackheadTile) {

        let oldBlackhead = currBlackheadTile.querySelector(".blackhead");

        if (oldBlackhead) oldBlackhead.remove();

    }

    currBlackheadTile = null;

    // Avoid other characters
    let excluded = [
        currPimpleTile,
        ...duckTiles
    ].filter(Boolean);

    let tile = getRandomTile(excluded);

    if (!tile) return;

    let blackhead = document.createElement("img");

    blackhead.src = "images/blackhead.png";
    blackhead.classList.add("blackhead");

    tile.appendChild(blackhead);

    currBlackheadTile = tile;

}


// DUCK
function setDuck() {

    if (gameOver) return;

    // Remove previous ducks
    duckTiles.forEach(tile => {

        let oldDuck = tile.querySelector(".duck");

        if (oldDuck) oldDuck.remove();

    });

    duckTiles.clear();

    // Number of ducks appearing together
    let duckCount = 3;

    for (let i = 0; i < duckCount; i++) {

        let excluded = [
            currPimpleTile,
            currBlackheadTile,
            ...duckTiles
        ].filter(Boolean);

        let tile = getRandomTile(excluded);

        if (!tile) break;

        let duck = document.createElement("img");

        duck.src = "images/duck.png";
        duck.classList.add("duck");

        tile.appendChild(duck);

        duckTiles.add(tile);

    }

}


// SPLAT EFFECT + SOUND
function showSplat(tile) {

    // Create splat image
    let splat = document.createElement("img");

    splat.src = "images/splat.png";
    splat.classList.add("splat");

    tile.appendChild(splat);

    // Play sound effect
    let sound = new Audio("sfx/splat.mp3");

    sound.play().catch(error => {
        console.log("Sound could not play:", error);
    });

    // Remove splat after 400ms
    setTimeout(() => {
        splat.remove();
    }, 400);

}


// CLICKING / TAPPING CHARACTERS
function selectTile() {

    if (gameOver) return;

    // HIT PIMPLE
    if (this === currPimpleTile) {

        pimpleHits++;

        if (pimpleHits === 1) {

            console.log("One more hit!");

        } else if (pimpleHits === 2) {

            // Second click = pop
            score += 2;

            document.getElementById("score").innerText = score;

            let pimple = this.querySelector(".pimple");

            if (pimple) pimple.remove();

            showSplat(this);

            currPimpleTile = null;
            pimpleHits = 0;

        }

    }

    // HIT BLACKHEAD
    else if (this === currBlackheadTile) {

        score += 1;

        document.getElementById("score").innerText = score;

        let blackhead = this.querySelector(".blackhead");

        if (blackhead) blackhead.remove();

        showSplat(this);

        currBlackheadTile = null;

    }

    // HIT DUCK
    else if (duckTiles.has(this)) {

        let quackSound = new Audio("sfx/quack.mp3");

        quackSound.play().catch(error => {
            console.log(error);
        });

        endGame();

    }

}


// ========================================
// HAMMER MOVEMENT & ANIMATION
// ========================================


// DESKTOP: Follow mouse movement
document.addEventListener("mousemove", function(e) {

    if (!hammer || isTouchDevice) return;

    hammer.style.left = e.clientX + "px";
    hammer.style.top = e.clientY + "px";

});


// HAMMER HIT ANIMATION + SOUND
function playHammerHit() {

    if (!hammer || gameOver) return;

    // Restart animation
    hammer.classList.remove("hit");

    void hammer.offsetWidth;

    hammer.classList.add("hit");

    // Play hit sound
    let hitSound = new Audio("sfx/bongo-hit.mp3");

    hitSound.play().catch(error => {
        console.log("Hit sound could not play:", error);
    });

}


// DESKTOP: Hammer animation when clicking
document.addEventListener("mousedown", function() {

    if (isTouchDevice || gameOver) return;

    playHammerHit();

});


// MOBILE: Hammer appears wherever player taps
document.addEventListener("DOMContentLoaded", function() {

    if (!board || !hammer) return;

    board.addEventListener("pointerdown", function(e) {

        if (!isTouchDevice || gameOver) return;

        // Clear previous hide timer
        clearTimeout(hammerHideTimeout);

        // Move hammer to finger position
        hammer.style.left = e.clientX + "px";
        hammer.style.top = e.clientY + "px";

        // Show hammer
        hammer.classList.add("mobile-visible");

        // Play hitting animation
        playHammerHit();

        // Hide hammer after animation
        hammerHideTimeout = setTimeout(() => {

            hammer.classList.remove("mobile-visible");

        }, 250);

    });

});


// END GAME
function endGame() {

    gameOver = true;

    // Stop all intervals
    gameIntervals.forEach(interval => {
        clearInterval(interval);
    });

    document.getElementById("finalScore").innerText = score;

    document.getElementById("gameOverModal").style.display = "flex";

    // Hide mobile hammer
    if (hammer) {
        hammer.classList.remove("mobile-visible");
    }

}


// RESTART GAME
function restartGame() {

    // Stop previous intervals
    gameIntervals.forEach(interval => {
        clearInterval(interval);
    });

    gameIntervals = [];

    // Reset variables
    score = 0;
    gameOver = false;
    pimpleHits = 0;

    currPimpleTile = null;
    currBlackheadTile = null;

    duckTiles.clear();

    // Reset hammer
    if (hammer) {

        hammer.classList.remove("hit");
        hammer.classList.remove("mobile-visible");

        clearTimeout(hammerHideTimeout);

    }

    // Reset score display
    document.getElementById("score").innerText = "0";

    // Hide modal
    document.getElementById("gameOverModal").style.display = "none";

    // Remove old holes and characters
    board.innerHTML = "";

    // Start a fresh game
    setGame();

}


// RESPONSIVE BOARD RESIZING
function repositionBoard() {

    if (!board || !board.children.length) return;

    // Calculate new scale
    const scale = board.clientWidth / BASE_BOARD_SIZE;

    positions.forEach((pos, i) => {

        let tile = document.getElementById(i.toString());

        if (!tile) return;

        // Update position
        tile.style.left = (pos.x * scale) + "px";
        tile.style.top = (pos.y * scale) + "px";

        // Update size
        tile.style.width = (pos.size * scale) + "px";
        tile.style.height = (pos.size * scale) + "px";

    });

}


// Detect browser resizing and phone rotation
let resizeTimeout;

window.addEventListener("resize", function() {

    clearTimeout(resizeTimeout);

    resizeTimeout = setTimeout(() => {
        repositionBoard();
    }, 100);

});
