// Define HTML elements
const board = document.getElementById('game-board');
const instructionText = document.getElementById('instruction-text');
const logo = document.getElementById('logo');
const score = document.getElementById('score');
const highScoreText = document.getElementById('highScore');
const usernameInput = document.getElementById('username');
const startButton = document.getElementById('start-btn');
const leaderboardList = document.getElementById('leaderboard-list');
const playerControls = document.querySelector('.player-controls');
const themeToggle = document.getElementById('theme-toggle');

// Define game variables
const gridSize = 20;
let snake = [{ x: 10, y: 10 }];
let food = generateFood();
let highScore = 0;
let direction = 'right';
let nextDirection = 'right';
let gameInterval;
let gameSpeedDelay = 200;
let gameStarted = false;
let currentUsername = '';
let leaderboard = loadLeaderboard();
let currentTheme = loadTheme();

renderLeaderboard();
applyTheme(currentTheme);

// Draw game map, snake, food
function draw() {
  board.innerHTML = '';
  drawSnake();
  drawFood();
  updateScore();
}

// Draw snake
function drawSnake() {
  snake.forEach((segment) => {
    const snakeElement = createGameElement('div', 'snake');
    setPosition(snakeElement, segment);
    board.appendChild(snakeElement);
  });
}

// Create a snake or food cube/div
function createGameElement(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

// Set the position of snake or food
function setPosition(element, position) {
  element.style.gridColumn = position.x;
  element.style.gridRow = position.y;
}

// Testing draw function
// draw();

// Draw food function
function drawFood() {
  if (gameStarted) {
    const foodElement = createGameElement('div', 'food');
    setPosition(foodElement, food);
    board.appendChild(foodElement);
  }
}

// Generate food
function generateFood() {
  const x = Math.floor(Math.random() * gridSize) + 1;
  const y = Math.floor(Math.random() * gridSize) + 1;
  return { x, y };
}

function loadLeaderboard() {
  const saved = localStorage.getItem('snakeLeaderboard');

  if (!saved) {
    return [];
  }

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (entry) =>
        entry &&
        typeof entry.username === 'string' &&
        typeof entry.score === 'number'
    );
  } catch {
    return [];
  }
}

function loadTheme() {
  const savedTheme = localStorage.getItem('snakeTheme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  return 'dark';
}

function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? 'Light Theme' : 'Dark Theme';
}

function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('snakeTheme', currentTheme);
  applyTheme(currentTheme);
}

function saveLeaderboard() {
  localStorage.setItem('snakeLeaderboard', JSON.stringify(leaderboard));
}

function renderLeaderboard() {
  leaderboardList.innerHTML = '';

  const sorted = [...leaderboard].sort((a, b) => b.score - a.score).slice(0, 10);

  if (sorted.length === 0) {
    const emptyRow = document.createElement('li');
    emptyRow.textContent = 'No scores yet';
    leaderboardList.appendChild(emptyRow);
    highScoreText.textContent = '000';
    return;
  }

  sorted.forEach((entry) => {
    const row = document.createElement('li');
    row.textContent = `${entry.username} - ${entry.score.toString().padStart(3, '0')}`;
    leaderboardList.appendChild(row);
  });

  highScoreText.textContent = sorted[0].score.toString().padStart(3, '0');
}

function updateLeaderboard(username, currentScore) {
  const existing = leaderboard.find((entry) => entry.username === username);

  if (!existing) {
    leaderboard.push({ username, score: currentScore });
  } else if (currentScore > existing.score) {
    existing.score = currentScore;
  }

  saveLeaderboard();
  renderLeaderboard();
}

// Moving the snake
function move() {
  const head = { ...snake[0] };
  switch (direction) {
    case 'up':
      head.y--;
      break;
    case 'down':
      head.y++;
      break;
    case 'left':
      head.x--;
      break;
    case 'right':
      head.x++;
      break;
  }

  snake.unshift(head);

  //   snake.pop();

  if (head.x === food.x && head.y === food.y) {
    food = generateFood();
    increaseSpeed();
    clearInterval(gameInterval); // Clear past interval
    gameInterval = setInterval(gameTick, gameSpeedDelay);
  } else {
    snake.pop();
  }
}

function gameTick() {
  if((direction == 'left' && nextDirection != 'right') || (direction == 'right' && nextDirection != 'left') ||
     (direction == 'up' && nextDirection != 'down') || (direction == 'down' && nextDirection != 'up')) {
    direction = nextDirection;
  }
  move();
  checkCollision();
  draw();
}

// Start game function
function startGame() {
  const requestedName = usernameInput.value.trim();

  if (!requestedName) {
    instructionText.textContent = 'Please enter a username first';
    instructionText.style.display = 'block';
    return;
  }

  if (gameStarted) {
    return;
  }

  currentUsername = requestedName;
  gameStarted = true; // Keep track of a running game
  instructionText.style.display = 'none';
  logo.style.display = 'none';
  playerControls.style.display = 'none';
  gameInterval = setInterval(gameTick, gameSpeedDelay);
}

// Keypress event listener
function handleKeyPress(event) {
  if (event.target === usernameInput && event.key !== 'Enter') {
    return;
  }

  if (
    (!gameStarted && event.code === 'Space') ||
    (!gameStarted && event.key === ' ') ||
    (!gameStarted && event.key === 'Enter')
  ) {
    event.preventDefault();
    startGame();
  } else {
    switch (event.key) {
      case 'w':
        nextDirection = 'up';
        break;
      case 's':
        nextDirection = 'down';
        break;
      case 'a':
        nextDirection = 'left';
        break;
      case 'd':
        nextDirection = 'right';
        break;
    }
  }
}

document.addEventListener('keydown', handleKeyPress);
startButton.addEventListener('click', startGame);
themeToggle.addEventListener('click', toggleTheme);

function increaseSpeed() {
  //   console.log(gameSpeedDelay);
  if (gameSpeedDelay > 150) {
    gameSpeedDelay -= 5;
  } else if (gameSpeedDelay > 100) {
    gameSpeedDelay -= 3;
  } else if (gameSpeedDelay > 50) {
    gameSpeedDelay -= 2;
  } else if (gameSpeedDelay > 25) {
    gameSpeedDelay -= 1;
  }
}

function checkCollision() {
  const head = snake[0];

  if (head.x < 1 || head.x > gridSize || head.y < 1 || head.y > gridSize) {
    resetGame();
  }

  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      resetGame();
    }
  }
}

function resetGame() {
  const currentScore = snake.length - 1;
  updateHighScore(currentScore);
  if (currentUsername) {
    updateLeaderboard(currentUsername, currentScore);
  }
  stopGame();
  snake = [{ x: 10, y: 10 }];
  food = generateFood();
  direction = 'right';
  nextDirection = 'right';
  gameSpeedDelay = 200;
  updateScore();
}

function updateScore() {
  const currentScore = snake.length - 1;
  score.textContent = currentScore.toString().padStart(3, '0');
}

function stopGame() {
  clearInterval(gameInterval);
  gameStarted = false;
  instructionText.style.display = 'none';
  instructionText.textContent = '';
  logo.style.display = 'block';
  playerControls.style.display = 'flex';
}

function updateHighScore(currentScore) {
  if (currentScore > highScore) {
    highScore = currentScore;
    highScoreText.textContent = highScore.toString().padStart(3, '0');
  }
  highScoreText.style.display = 'block';
}
