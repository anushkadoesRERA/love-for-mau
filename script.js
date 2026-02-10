const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game State
let gameState = 'START'; // START, PLAYING, WON, PROPOSAL, END
let score = 0;
const WIN_SCORE = 15; // Hearts needed to fill the meter
let player;
let hearts = [];
let particles = []; // For effects
let animationId;

// DOM Elements
const loveMeterBar = document.getElementById('love-fill'); // The red fill bar
const startScreen = document.getElementById('start-screen');
const proposalScreen = document.getElementById('proposal-screen');
const celebrationScreen = document.getElementById('celebration-screen');
const startBtn = document.getElementById('start-btn');
const yesBtn = document.getElementById('yes-btn'); // "for the eternity"
const noBtn = document.getElementById('no-btn');   // "for life"

// Resize Handling
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (player) {
         player.y = canvas.height - 100;
    }
}
window.addEventListener('resize', resize);

// Player Object (The Basket)
class Player {
    constructor() {
        this.w = 100; // width
        this.h = 80;  // height
        this.x = canvas.width / 2 - this.w / 2;
        this.y = canvas.height - 100;
        this.dx = 0;
    }

    draw() {
        // Draw a cute basket
        ctx.fillStyle = '#ff4d6d';
        
        // Basket Body
        ctx.beginPath();
        ctx.arc(this.x + this.w/2, this.y, this.w/2, 0, Math.PI, false);
        ctx.fill();
        
        // Handle
        ctx.beginPath();
        ctx.strokeStyle = '#c9184a';
        ctx.lineWidth = 5;
        ctx.arc(this.x + this.w/2, this.y - 10, this.w/2, Math.PI, 0, false);
        ctx.stroke();
    }

    update() {
        // Moves the basket with mouse
    }
}

// Heart Object (Falling Hearts)
class Heart {
    constructor() {
        this.size = Math.random() * 20 + 20; // Random size
        this.x = Math.random() * (canvas.width - this.size);
        this.y = -this.size; // Start above screen
        this.speed = Math.random() * 3 + 2; // Falling speed
        this.color = `hsl(${Math.random() * 20 + 340}, 100%, 60%)`; // Pink/Red colors
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        let topCurveHeight = this.size * 0.3;
        ctx.moveTo(this.x, this.y + topCurveHeight);
        // top left curve
        ctx.bezierCurveTo(
            this.x, this.y, 
            this.x - this.size / 2, this.y, 
            this.x - this.size / 2, this.y + topCurveHeight
        );
        // bottom left curve
        ctx.bezierCurveTo(
            this.x - this.size / 2, this.y + (this.size + topCurveHeight) / 2, 
            this.x, this.y + (this.size + topCurveHeight) / 2, 
            this.x, this.y + this.size
        );
        // bottom right curve
        ctx.bezierCurveTo(
            this.x, this.y + (this.size + topCurveHeight) / 2, 
            this.x + this.size / 2, this.y + (this.size + topCurveHeight) / 2, 
            this.x + this.size / 2, this.y + topCurveHeight
        );
        // top right curve
        ctx.bezierCurveTo(
            this.x + this.size / 2, this.y, 
            this.x, this.y, 
            this.x, this.y + topCurveHeight
        );
        ctx.fill();
    }

    update() {
        this.y += this.speed;
    }
}

// Input Handling (Follow Mouse)
function handleInput(e) {
    if (!player) return;
    
    let clientX;
    if (e.type === 'mousemove') {
        clientX = e.clientX;
    } else if (e.type === 'touchmove') {
        clientX = e.touches[0].clientX;
    }

    // Keep basket within screen
    if (clientX) {
        player.x = clientX - player.w / 2;
    }
}

window.addEventListener('mousemove', handleInput);
window.addEventListener('touchmove', handleInput, { passive: false });

// Game Logic
function spawnHeart() {
    if (Math.random() < 0.03) { // Adjust for more/less hearts
        hearts.push(new Heart());
    }
}

function updateGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear screen

    if (gameState === 'PLAYING') {
        player.draw();
        spawnHeart();

        hearts.forEach((heart, index) => {
            heart.update();
            heart.draw();

            // Check Collision (Did we catch it?)
            if (
                heart.y + heart.size > player.y &&
                heart.x > player.x &&
                heart.x < player.x + player.w
            ) {
                // CAUGHT!
                hearts.splice(index, 1);
                score++;
                updateScore();
                
                if (score >= WIN_SCORE) {
                    triggerProposal();
                }
            } else if (heart.y > canvas.height) {
                // MISSED
                hearts.splice(index, 1); 
            }
        });
    }

    animationId = requestAnimationFrame(updateGame);
}

// Update the Red Bar
function updateScore() {
    const percentage = (score / WIN_SCORE) * 100;
    if (loveMeterBar) {
        loveMeterBar.style.width = `${percentage}%`;
    }
}

// Show the Question
function triggerProposal() {
    gameState = 'PROPOSAL';
    // Wait a tiny bit then show the question
    setTimeout(() => {
        proposalScreen.classList.remove('hidden');
        proposalScreen.classList.add('active'); // Ensure it's visible
    }, 200);
}

// Start Button Click
startBtn.addEventListener('click', () => {
    resize();
    player = new Player();
    hearts = [];
    score = 0;
    updateScore();
    gameState = 'PLAYING';
    
    // Hide Start Screen
    startScreen.classList.add('hidden');
    startScreen.classList.remove('active');
    
    updateGame();
});

// "For the Eternity" (Yes) Button Click
yesBtn.addEventListener('click', () => {
    proposalScreen.classList.add('hidden'); // Hide question
    celebrationScreen.classList.remove('hidden'); // Show celebration
});

// ---------------------------------------------------------
// "For Life" (No) Button - RUNAWAY LOGIC
// ---------------------------------------------------------
noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('click', moveNoButton); // Also move if he somehow clicks it!

function moveNoButton() {
    // Calculate random position
    const x = Math.random() * (window.innerWidth - noBtn.offsetWidth);
    const y = Math.random() * (window.innerHeight - noBtn.offsetHeight);
    
    // Move the button
    noBtn.style.position = 'fixed';
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
}

// Initialize
resize();