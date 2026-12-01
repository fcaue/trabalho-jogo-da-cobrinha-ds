
/* =================================
   SNAKE CHALLENGE - JAVASCRIPT
================================= */

// Elementos HTML
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const recordElement = document.getElementById("record");
const finalScoreElement = document.getElementById("final-score");

const startScreen = document.getElementById("start-screen");
const gameOverScreen = document.getElementById("game-over");

const startButton = document.getElementById("start-btn");
const restartButton = document.getElementById("restart-btn");

// Configurações
const tileSize = 20;
const tileCount = canvas.width / tileSize;

let snake;
let food;
let direction;
let nextDirection;
let score = 0;
let record = Number(localStorage.getItem("snakeRecord")) || 0;

let gameRunning = false;
let gameLoop;
let speed = 120;

// Mostrar recorde salvo
recordElement.textContent = record;

// =================================
// INICIAR JOGO
// =================================

function startGame() {

    clearInterval(gameLoop);

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    speed = 120;

    scoreElement.textContent = score;

    startScreen.hidden = true;
    gameOverScreen.hidden = true;

    gameRunning = true;

    generateFood();
    drawGame();

    gameLoop = setInterval(updateGame, speed);
}

// =================================
// GERAR COMIDA
// =================================

function generateFood() {

    do {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

    } while (
        snake.some(segment =>
            segment.x === food.x &&
            segment.y === food.y
        )
    );
}

// =================================
// DESENHAR JOGO
// =================================

function drawGame() {

    // Fundo
    ctx.fillStyle = "#09180f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grade
    ctx.strokeStyle = "#142e1e";
    ctx.lineWidth = 1;

    for (let i = 0; i <= tileCount; i++) {

        ctx.beginPath();
        ctx.moveTo(i * tileSize, 0);
        ctx.lineTo(i * tileSize, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * tileSize);
        ctx.lineTo(canvas.width, i * tileSize);
        ctx.stroke();
    }

    // Desenhar comida
    ctx.fillStyle = "#ff4141";
    ctx.shadowColor = "#ff4141";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(
        food.x * tileSize + tileSize / 2,
        food.y * tileSize + tileSize / 2,
        tileSize / 2 - 3,
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.shadowBlur = 0;

    // Desenhar cobrinha
    snake.forEach((segment, index) => {

        if (index === 0) {
            ctx.fillStyle = "#39ff75";
            ctx.shadowColor = "#39ff75";
            ctx.shadowBlur = 10;
        } else {
            ctx.fillStyle = "#20c957";
            ctx.shadowBlur = 0;
        }

        ctx.fillRect(
            segment.x * tileSize + 1,
            segment.y * tileSize + 1,
            tileSize - 2,
            tileSize - 2
        );

    });

    ctx.shadowBlur = 0;
}

// =================================
// ATUALIZAR JOGO
// =================================

function updateGame() {

    direction = { ...nextDirection };

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // Verificar colisão com paredes
    if (
        head.x < 0 ||
        head.x >= tileCount ||
        head.y < 0 ||
        head.y >= tileCount
    ) {
        endGame();
        return;
    }

    // Verificar se comeu a comida
    const ateFood =
        head.x === food.x &&
        head.y === food.y;

    // Permitir entrar na posição da cauda quando ela vai se mover
    const bodyToCheck = ateFood
        ? snake
        : snake.slice(0, -1);

    // Verificar colisão com o próprio corpo
    const hitBody = bodyToCheck.some(segment =>
        segment.x === head.x &&
        segment.y === head.y
    );

    if (hitBody) {
        endGame();
        return;
    }

    // Adicionar nova cabeça
    snake.unshift(head);

    if (ateFood) {

        // Aumentar pontuação
        score += 10;
        scoreElement.textContent = score;

        // Atualizar recorde
        if (score > record) {
            record = score;
            recordElement.textContent = record;

            localStorage.setItem("snakeRecord", record);
        }

        // Gerar nova comida
        generateFood();

        // Aumentar velocidade
        if (speed > 55) {
            speed -= 5;

            clearInterval(gameLoop);
            gameLoop = setInterval(updateGame, speed);
        }

    } else {

        // Remover cauda
        snake.pop();

    }

    drawGame();
}

// =================================
// FINALIZAR JOGO
// =================================

function endGame() {

    gameRunning = false;

    clearInterval(gameLoop);

    finalScoreElement.textContent = score;

    gameOverScreen.hidden = false;

}

// =================================
// CONTROLES DO TECLADO
// =================================

document.addEventListener("keydown", function(event) {

    const keys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        " "
    ];

    if (keys.includes(event.key)) {
        event.preventDefault();
    }

    if (!gameRunning) return;

    switch (event.key) {

        case "ArrowUp":
        case "w":
        case "W":

            if (direction.y !== 1) {
                nextDirection = { x: 0, y: -1 };
            }
            break;

        case "ArrowDown":
        case "s":
        case "S":

            if (direction.y !== -1) {
                nextDirection = { x: 0, y: 1 };
            }
            break;

        case "ArrowLeft":
        case "a":
        case "A":

            if (direction.x !== 1) {
                nextDirection = { x: -1, y: 0 };
            }
            break;

        case "ArrowRight":
        case "d":
        case "D":

            if (direction.x !== -1) {
                nextDirection = { x: 1, y: 0 };
            }
            break;
    }

});

// =================================
// CONTROLES PARA CELULAR
// =================================

document.querySelectorAll("[data-direction]").forEach(button => {

    button.addEventListener("click", function() {

        if (!gameRunning) return;

        const selectedDirection = this.dataset.direction;

        switch (selectedDirection) {

            case "up":
                if (direction.y !== 1) {
                    nextDirection = { x: 0, y: -1 };
                }
                break;

            case "down":
                if (direction.y !== -1) {
                    nextDirection = { x: 0, y: 1 };
                }
                break;

            case "left":
                if (direction.x !== 1) {
                    nextDirection = { x: -1, y: 0 };
                }
                break;

            case "right":
                if (direction.x !== -1) {
                    nextDirection = { x: 1, y: 0 };
                }
                break;
        }

    });

});

// =================================
// BOTÕES
// =================================

startButton.addEventListener("click", startGame);

restartButton.addEventListener("click", startGame);

// =================================
// DESENHO INICIAL
// =================================

ctx.fillStyle = "#09180f";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = "#39ff75";
ctx.font = "bold 20px Arial";
ctx.textAlign = "center";

ctx.fillText(
    "SNAKE CHALLENGE",
    canvas.width / 2,
    canvas.height / 2
);
