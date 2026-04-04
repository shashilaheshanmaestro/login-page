// Game Configuration
const CONFIG = {
    tileSize: 20,
    canvasWidth: 600,
    canvasHeight: 400,
    difficulty: {
        easy: 150,
        medium: 100,
        hard: 60,
        extreme: 30
    }
};

// Game State
const gameState = {
    snake: [],
    food: {},
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    score: 0,
    highScore: 0,
    gameLoop: null,
    isRunning: false,
    isPaused: false,
    speed: CONFIG.difficulty.medium
};

// DOM Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const difficultySelect = document.getElementById('difficulty');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const newHighScoreElement = document.getElementById('newHighScore');
const playAgainBtn = document.getElementById('playAgainBtn');

// Initialize Canvas
function initCanvas() {
    canvas.width = CONFIG.canvasWidth;
    canvas.height = CONFIG.canvasHeight;
}

// Initialize Game
function initGame() {
    const gridWidth = Math.floor(CONFIG.canvasWidth / CONFIG.tileSize);
    const gridHeight = Math.floor(CONFIG.canvasHeight / CONFIG.tileSize);
    const startX = Math.floor(gridWidth / 2);
    const startY = Math.floor(gridHeight / 2);
    
    gameState.snake = [
        { x: startX, y: startY },
        { x: startX - 1, y: startY },
        { x: startX - 2, y: startY }
    ];
    
    gameState.direction = { x: 1, y: 0 };
    gameState.nextDirection = { x: 1, y: 0 };
    gameState.score = 0;
    gameState.isPaused = false;
    
    updateScore();
    generateFood();
    render();
}

// Generate Food
function generateFood() {
    const gridWidth = Math.floor(CONFIG.canvasWidth / CONFIG.tileSize);
    const gridHeight = Math.floor(CONFIG.canvasHeight / CONFIG.tileSize);
    
    let newFood;
    let isOnSnake;
    
    do {
        newFood = {
            x: Math.floor(Math.random() * gridWidth),
            y: Math.floor(Math.random() * gridHeight)
        };
        
        isOnSnake = gameState.snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
    } while (isOnSnake);
    
    gameState.food = newFood;
}

// Update Score
function updateScore() {
    scoreElement.textContent = gameState.score;
    highScoreElement.textContent = gameState.highScore;
}

// Move Snake
function moveSnake() {
    // Update direction to next queued direction
    gameState.direction = { ...gameState.nextDirection };
    
    // Calculate new head position
    const head = { ...gameState.snake[0] };
    head.x += gameState.direction.x;
    head.y += gameState.direction.y;
    
    // Check wall collision
    const gridWidth = Math.floor(CONFIG.canvasWidth / CONFIG.tileSize);
    const gridHeight = Math.floor(CONFIG.canvasHeight / CONFIG.tileSize);
    
    if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
        endGame();
        return;
    }
    
    // Check self collision
    if (gameState.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return;
    }
    
    // Add new head
    gameState.snake.unshift(head);
    
    // Check food collision
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        gameState.score += 10;
        updateScore();
        generateFood();
    } else {
        // Remove tail if no food eaten
        gameState.snake.pop();
    }
}

// Render Game
function render() {
    // Clear canvas
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    
    // Draw grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= CONFIG.canvasWidth; x += CONFIG.tileSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CONFIG.canvasHeight);
        ctx.stroke();
    }
    
    for (let y = 0; y <= CONFIG.canvasHeight; y += CONFIG.tileSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CONFIG.canvasWidth, y);
        ctx.stroke();
    }
    
    // Draw food
    ctx.fillStyle = '#dc3545';
    ctx.shadowColor = 'rgba(220, 53, 69, 0.5)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
        gameState.food.x * CONFIG.tileSize + CONFIG.tileSize / 2,
        gameState.food.y * CONFIG.tileSize + CONFIG.tileSize / 2,
        CONFIG.tileSize / 2 - 2,
        0,
        2 * Math.PI
    );
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Draw snake
    gameState.snake.forEach((segment, index) => {
        if (index === 0) {
            // Head
            const gradient = ctx.createLinearGradient(
                segment.x * CONFIG.tileSize,
                segment.y * CONFIG.tileSize,
                (segment.x + 1) * CONFIG.tileSize,
                (segment.y + 1) * CONFIG.tileSize
            );
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');
            ctx.fillStyle = gradient;
        } else {
            // Body
            const opacity = 1 - (index / gameState.snake.length) * 0.3;
            ctx.fillStyle = `rgba(102, 126, 234, ${opacity})`;
        }
        
        ctx.fillRect(
            segment.x * CONFIG.tileSize + 1,
            segment.y * CONFIG.tileSize + 1,
            CONFIG.tileSize - 2,
            CONFIG.tileSize - 2
        );
        
        // Add eyes to head
        if (index === 0) {
            ctx.fillStyle = 'white';
            const eyeSize = 4;
            const eyeOffset = 6;
            
            if (gameState.direction.x === 1) { // Right
                ctx.fillRect(segment.x * CONFIG.tileSize + CONFIG.tileSize - eyeOffset, segment.y * CONFIG.tileSize + 5, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CONFIG.tileSize + CONFIG.tileSize - eyeOffset, segment.y * CONFIG.tileSize + CONFIG.tileSize - 9, eyeSize, eyeSize);
            } else if (gameState.direction.x === -1) { // Left
                ctx.fillRect(segment.x * CONFIG.tileSize + 2, segment.y * CONFIG.tileSize + 5, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CONFIG.tileSize + 2, segment.y * CONFIG.tileSize + CONFIG.tileSize - 9, eyeSize, eyeSize);
            } else if (gameState.direction.y === -1) { // Up
                ctx.fillRect(segment.x * CONFIG.tileSize + 5, segment.y * CONFIG.tileSize + 2, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CONFIG.tileSize + CONFIG.tileSize - 9, segment.y * CONFIG.tileSize + 2, eyeSize, eyeSize);
            } else if (gameState.direction.y === 1) { // Down
                ctx.fillRect(segment.x * CONFIG.tileSize + 5, segment.y * CONFIG.tileSize + CONFIG.tileSize - eyeOffset, eyeSize, eyeSize);
                ctx.fillRect(segment.x * CONFIG.tileSize + CONFIG.tileSize - 9, segment.y * CONFIG.tileSize + CONFIG.tileSize - eyeOffset, eyeSize, eyeSize);
            }
        }
    });
    
    // Draw pause indicator
    if (gameState.isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PAUSED', CONFIG.canvasWidth / 2, CONFIG.canvasHeight / 2);
    }
}

// Game Loop
function gameLoop() {
    if (!gameState.isPaused) {
        moveSnake();
        render();
    }
}

// Start Game
function startGame() {
    if (gameState.isRunning) return;
    
    initGame();
    gameState.isRunning = true;
    gameState.gameLoop = setInterval(gameLoop, gameState.speed);
    
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    difficultySelect.disabled = true;
}

// Pause Game
function togglePause() {
    if (!gameState.isRunning) return;
    
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? 'Resume' : 'Pause';
    render();
}

// Reset Game
function resetGame() {
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
    }
    
    gameState.isRunning = false;
    gameState.isPaused = false;
    
    initGame();
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'Pause';
    difficultySelect.disabled = false;
    
    gameOverScreen.classList.add('hidden');
}

// End Game
function endGame() {
    clearInterval(gameState.gameLoop);
    gameState.isRunning = false;
    
    // Update high score
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore);
        updateScore();
        newHighScoreElement.classList.remove('hidden');
    } else {
        newHighScoreElement.classList.add('hidden');
    }
    
    // Show game over screen
    finalScoreElement.textContent = gameState.score;
    gameOverScreen.classList.remove('hidden');
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'Pause';
    difficultySelect.disabled = false;
}

// Handle Keyboard Input
function handleKeyPress(event) {
    const key = event.key.toLowerCase();
    
    // Prevent default arrow key behavior
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
    }
    
    // Direction controls
    if ((key === 'arrowup' || key === 'w') && gameState.direction.y === 0) {
        gameState.nextDirection = { x: 0, y: -1 };
    } else if ((key === 'arrowdown' || key === 's') && gameState.direction.y === 0) {
        gameState.nextDirection = { x: 0, y: 1 };
    } else if ((key === 'arrowleft' || key === 'a') && gameState.direction.x === 0) {
        gameState.nextDirection = { x: -1, y: 0 };
    } else if ((key === 'arrowright' || key === 'd') && gameState.direction.x === 0) {
        gameState.nextDirection = { x: 1, y: 0 };
    }
    
    // Pause control
    if (key === ' ') {
        togglePause();
    }
}

// Change Difficulty
function changeDifficulty() {
    const difficulty = difficultySelect.value;
    gameState.speed = CONFIG.difficulty[difficulty];
    
    if (gameState.isRunning) {
        clearInterval(gameState.gameLoop);
        gameState.gameLoop = setInterval(gameLoop, gameState.speed);
    }
}

// Load High Score
function loadHighScore() {
    const savedHighScore = localStorage.getItem('snakeHighScore');
    if (savedHighScore) {
        gameState.highScore = parseInt(savedHighScore);
        updateScore();
    }
}

// Event Listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
resetBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', resetGame);
difficultySelect.addEventListener('change', changeDifficulty);
document.addEventListener('keydown', handleKeyPress);

// Initialize
initCanvas();
loadHighScore();
initGame();
