// ── ALL EMOJIS POOL ──
const ALL_EMOJIS = [
  '🤭','🙌','🤩','😷',
  '🤫','😍','😆','🤕',
  '🥵','😛','😄','🤪',
  '😂','🥳','🤔','😎',
  '🥺','😡','😱','🤗',
  '😴','🤓','😜','🙃',
  '🤧','🥴','😬','🫡',
  '🫶','😇','🤭','😏'
];

// ── GAME SETTINGS ──
const BOARD_SIZE = 12;

// ── GAME STATE ──
let score = 0;
let topScore = parseInt(localStorage.getItem('emojiTopScore') || '0');
let clickedEmojis = new Set();
let currentBoard = [];
let gameOver = false;

// ── DOM ELEMENTS ──
const scoreDisplay    = document.getElementById('score-display');
const topScoreDisplay = document.getElementById('top-score-display');
const gameBoard       = document.getElementById('game-board');
const resultScreen    = document.getElementById('result-screen');
const resultTitle     = document.getElementById('result-title');
const resultMsg       = document.getElementById('result-msg');
const playAgainBtn    = document.getElementById('play-again-btn');

// ── UTILITY: Shuffle array (Fisher-Yates) ──
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Pick 12 unique random emojis ──
function pickEmojis() {
  return shuffle(ALL_EMOJIS).slice(0, BOARD_SIZE);
}

// ── Update score numbers in navbar ──
function updateScoreDisplay() {
  scoreDisplay.textContent = score;
  topScoreDisplay.textContent = topScore;
}

// ── Render / Re-render the board ──
function renderBoard() {
  gameBoard.innerHTML = '';
  const shuffled = shuffle(currentBoard);

  shuffled.forEach(emoji => {
    const card = document.createElement('div');
    card.className = 'emoji-card';
    card.dataset.emoji = emoji;
    card.innerHTML = `<span class="emoji">${emoji}</span>`;
    card.addEventListener('click', onCardClick);
    gameBoard.appendChild(card);
  });
}

// ── Handle emoji card click ──
function onCardClick(e) {
  if (gameOver) return;

  const card = e.currentTarget;
  const emoji = card.dataset.emoji;

  if (clickedEmojis.has(emoji)) {
    // ❌ Already clicked — Game Over
    card.classList.add('wrong');
    card.removeEventListener('click', onCardClick);
    setTimeout(() => endGame(false), 500);

  } else {
    // ✅ New emoji — correct click
    clickedEmojis.add(emoji);
    score++;

    // Update top score if beaten
    if (score > topScore) {
      topScore = score;
      localStorage.setItem('emojiTopScore', topScore);
    }

    updateScoreDisplay();

    // Bounce animation on score number
    scoreDisplay.classList.remove('score-bounce');
    void scoreDisplay.offsetWidth; // force reflow to restart animation
    scoreDisplay.classList.add('score-bounce');

    // Flash green on clicked card
    card.classList.add('correct');

    if (clickedEmojis.size === BOARD_SIZE) {
      // 🎉 All 12 clicked — You Win!
      setTimeout(() => endGame(true), 500);
    } else {
      // Reshuffle the board after a short delay
      setTimeout(renderBoard, 480);
    }
  }
}

// ── End the game (win or lose) ──
function endGame(won) {
  gameOver = true;
  gameBoard.style.display = 'none';
  resultScreen.classList.add('show');

  if (won) {
    resultTitle.textContent = '🎉 You Won!';
    resultMsg.textContent = `Amazing! You clicked all ${BOARD_SIZE} emojis without repeating. Score: ${score}`;
  } else {
    resultTitle.textContent = '💥 Game Over!';
    resultMsg.textContent = `You clicked a repeated emoji! Your score: ${score} | Top Score: ${topScore}`;
  }
}

// ── Start / Restart the game ──
function startGame() {
  score = 0;
  clickedEmojis.clear();
  gameOver = false;
  currentBoard = pickEmojis();
  updateScoreDisplay();
  resultScreen.classList.remove('show');
  gameBoard.style.display = 'grid';
  renderBoard();
}

// ── Event Listeners ──
playAgainBtn.addEventListener('click', startGame);

// ── Initialize on page load ──
topScoreDisplay.textContent = topScore;
startGame();