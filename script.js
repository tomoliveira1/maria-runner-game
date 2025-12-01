"use strict";

const dino = document.getElementById("dino");
const obstaclesContainer = document.getElementById("obstacles");
const gameOver = document.getElementById("game-over");
let isGameOver = false;

let scoreInterval = null;
let gameStarted = false;

// Score
const scoreElement = document.getElementById("score");
let highScore = Number(localStorage.getItem("highScore")) || 0;
const highScoreElement = document.getElementById("high-score");
highScoreElement.textContent = "HI " + highScore.toString().padStart(5, "0");

let obstacles = [];
let gameSpeed = 6; // velocidade base (ajuste como quiser)
const minSpeed = 0.7;

const jumpSound = new Audio("sounds/poing.mp3");
const gameOverSound = new Audio("sounds/game-over.mp3");

// ---------------------------------------------------------
// JUMP
// ---------------------------------------------------------
function jump() {
  if (!dino.classList.contains("jump")) {
    dino.classList.remove("run");

    jumpSound.currentTime = 0;
    jumpSound.play();

    dino.classList.add("jump");

    setTimeout(() => {
      dino.classList.remove("jump");
      void dino.offsetWidth;
      dino.classList.add("run");
    }, 450);
  }
}

// ---------------------------------------------------------
// GAME LOOP
// ---------------------------------------------------------
const gameLoopId = setInterval(function () {
  if (!gameStarted || isGameOver) return;

  updateObstacles();
  trySpawnObstacle();
  detectCollision();
}, 20);

// ---------------------------------------------------------
// SCORE
// ---------------------------------------------------------
let score = 0;

function startScore() {
  score = 0;
  scoreElement.textContent = score.toString().padStart(5, "0");

  scoreInterval = setInterval(() => {
    score++;
    scoreElement.textContent = score.toString().padStart(5, "0");

    gameSpeed += 0.002; // aceleração suave
  }, 50);
}

function stopScore() {
  clearInterval(scoreInterval);
}

// ---------------------------------------------------------
// OBSTACLES
// ---------------------------------------------------------
function spawnObstacle() {
  const obs = document.createElement("div");
  obs.classList.add("obstacle");

  // tamanhos possíveis
  const sizes = [20, 30, 40, 50];
  const size = sizes[Math.floor(Math.random() * sizes.length)];

  obs.style.width = size + "px";
  obs.style.height = size * 1.5 + "px";

  obs.style.left = "700px";

  obstaclesContainer.appendChild(obs);
  obstacles.push(obs);
}

function updateObstacles() {
  for (let obs of obstacles) {
    let left = parseFloat(obs.style.left);
    left -= gameSpeed;
    obs.style.left = left + "px";

    if (left < -60) {
      obs.remove();
      obstacles = obstacles.filter((o) => o !== obs);
    }
  }
}

function trySpawnObstacle() {
  if (obstacles.length === 0) {
    spawnObstacle();
    return;
  }

  const last = obstacles[obstacles.length - 1];
  const lastX = parseFloat(last.style.left);

  const minSpacing = 150 + gameSpeed * 15;

  if (lastX < 700 - minSpacing) {
    if (Math.random() < 0.02) {
      spawnObstacle();
    }
  }
}

// ---------------------------------------------------------
// COLLISION
// ---------------------------------------------------------
function detectCollision() {
  if (isGameOver) return;

  for (let obs of obstacles) {
    const dinoRect = dino.getBoundingClientRect();
    const obsRect = obs.getBoundingClientRect();

    // ajuste fino da hitbox
    const shrinkDino = 8;
    const shrinkObs = 6;

    const dinoHit = {
      left: dinoRect.left + shrinkDino,
      right: dinoRect.right - shrinkDino,
      top: dinoRect.top + shrinkDino,
      bottom: dinoRect.bottom - shrinkDino,
    };

    const obsHit = {
      left: obsRect.left + shrinkObs,
      right: obsRect.right - shrinkObs,
      top: obsRect.top + shrinkObs,
      bottom: obsRect.bottom - shrinkObs,
    };

    const isColliding =
      dinoHit.right > obsHit.left &&
      dinoHit.left < obsHit.right &&
      dinoHit.bottom > obsHit.top;

    if (isColliding) {
      isGameOver = true;

      stopScore();
      clearInterval(gameLoopId);

      gameOverSound.currentTime = 0;
      gameOverSound.play();
      showGameOver();
      break;
    }
  }
}

// ---------------------------------------------------------
// GAME OVER
// ---------------------------------------------------------
function showGameOver() {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
    highScoreElement.textContent =
      "HI " + highScore.toString().padStart(5, "0");
  }

  gameOver.classList.remove("hidden-game-over");

  dino.classList.remove("run");
  dino.classList.remove("jump");

  document.addEventListener("keydown", restartGame);
}

function restartGame() {
  location.reload();
}

// ---------------------------------------------------------
// KEYDOWN
// ---------------------------------------------------------
document.addEventListener("keydown", function () {
  if (!gameStarted) {
    gameStarted = true;
    dino.classList.add("run");
    startScore();
    return;
  }

  jump();
});
