const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const box = 20;
let snake = [{ x: 10 * box, y: 10 * box }];
let dir = 'RIGHT';
let food = randomFood();
let score = 0;
let highScore = localStorage.getItem('snakeHigh') || 0;

// Game State Control Flags
let gameLoop;
let isPaused = false;
let gameStarted = false;

// DOM Menu Elements
const menuOverlay = document.getElementById('menu-overlay');
const menuTitle = document.getElementById('menu-title');
const startBtn = document.getElementById('start-btn');
const menuHint = document.getElementById('menu-hint');

document.getElementById('high-score').innerText = highScore;

// Event Listeners
document.addEventListener('keydown', handleInput);
startBtn.addEventListener('click', startGame);

function handleInput(event) {
    // Toggle pause with Spacebar only if game has started
    if (event.code === 'Space' && gameStarted) {
        togglePause();
        return;
    }

    // Ignore movements if game is paused or hasn't started
    if (isPaused || !gameStarted) return;

    if (event.key === 'ArrowLeft' && dir !== 'RIGHT') dir = 'LEFT';
    else if (event.key === 'ArrowUp' && dir !== 'DOWN') dir = 'UP';
    else if (event.key === 'ArrowRight' && dir !== 'LEFT') dir = 'RIGHT';
    else if (event.key === 'ArrowDown' && dir !== 'UP') dir = 'DOWN';
}

function startGame() {
    gameStarted = true;
    menuOverlay.style.display = 'none';
    // Run loop at moderate speed (150ms)
    gameLoop = setInterval(draw, 150);
}

function togglePause() {
    if (!isPaused) {
        clearInterval(gameLoop);
        isPaused = true;
        menuTitle.innerText = "PAUSED";
        startBtn.innerText = "RESUME";
        menuHint.style.display = 'none';
        menuOverlay.style.display = 'flex';
    } else {
        isPaused = false;
        menuOverlay.style.display = 'none';
        gameLoop = setInterval(draw, 150);
    }
}

function randomFood() {
    return {
        x: Math.floor(Math.random() * 20) * box,
        y: Math.floor(Math.random() * 20) * box
    };
}

function collision(head, array) {
    for (let i = 0; i < array.length; i++) {
        if (head.x === array[i].x && head.y === array[i].y) {
            return true;
        }
    }
    return false;
}

function draw() {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake body
    for (let i = 0; i < snake.length; i++) {
        ctx.fillStyle = i === 0 ? '#00ffae' : '#00b37a';
        ctx.fillRect(snake[i].x, snake[i].y, box, box);
        ctx.strokeStyle = '#111827';
        ctx.strokeRect(snake[i].x, snake[i].y, box, box);
    }

    // Draw food
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(food.x, food.y, box, box);

    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if (dir === 'LEFT') snakeX -= box;
    if (dir === 'UP') snakeY -= box;
    if (dir === 'RIGHT') snakeX += box;
    if (dir === 'DOWN') snakeY += box;

    if (snakeX === food.x && snakeY === food.y) {
        score++;
        document.getElementById('score').innerText = score;
        food = randomFood();
    } else {
        snake.pop();
    }

    let newHead = { x: snakeX, y: snakeY };

    if (
        snakeX < 0 || 
        snakeX >= canvas.width || 
        snakeY < 0 || 
        snakeY >= canvas.height || 
        collision(newHead, snake)
    ) {
        clearInterval(gameLoop);
        if (score > highScore) {
            localStorage.setItem('snakeHigh', score);
        }
        alert(`Game Over! Final Score: ${score}`);
        location.reload();
    }

    snake.unshift(newHead);
}
