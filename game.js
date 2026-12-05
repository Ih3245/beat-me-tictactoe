const HUMAN = 'X';
const BOT = 'O';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const DRAW_TAUNTS = [
  'Draw. You survived, but you did not win.',
  'Tie game. Still undefeated.',
  'A draw is the ceiling. Try again.',
  'Blocked every angle. Care for another round?',
];

const LOSS_TAUNTS = [
  'Engine wins. One slip is all it takes.',
  'Checkmate on a 3x3 board. Try again.',
  'You left a fork open. Engine takes the round.',
];

let board = Array(9).fill(null);
let starter = HUMAN;
let isGameOver = false;
let isBotThinking = false;
let botTimerId = null;

const scores = {
  human: 0,
  draws: 0,
  bot: 0,
};

const boardEl = document.getElementById('board');
const cells = Array.from(boardEl.querySelectorAll('.cell'));
const statusTextEl = document.getElementById('status-text');
const statusDotEl = document.getElementById('status-dot');
const scoreHumanEl = document.getElementById('score-human');
const scoreDrawsEl = document.getElementById('score-draws');
const scoreBotEl = document.getElementById('score-bot');
const btnHumanFirst = document.getElementById('btn-human-first');
const btnBotFirst = document.getElementById('btn-bot-first');
const btnReset = document.getElementById('btn-reset');

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function getWinner(state) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return { player: state[a], line };
    }
  }
  return null;
}

function isBoardFull(state) {
  return state.every((cell) => cell !== null);
}

function minimax(state, depth, isMaximizing) {
  const result = getWinner(state);
  if (result) {
    return result.player === BOT ? 10 - depth : depth - 10;
  }
  if (isBoardFull(state)) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === null) {
        state[i] = BOT;
        const score = minimax(state, depth + 1, false);
        state[i] = null;
        if (score > bestScore) bestScore = score;
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === null) {
        state[i] = HUMAN;
        const score = minimax(state, depth + 1, true);
        state[i] = null;
        if (score < bestScore) bestScore = score;
      }
    }
    return bestScore;
  }
}

function findBestBotMove(state) {
  // Fast optimal opening when board is empty: corner or center
  const emptyCount = state.filter((c) => c === null).length;
  if (emptyCount === 9) {
    return pickRandom([0, 2, 4, 6, 8]);
  }

  let bestScore = -Infinity;
  let bestMoves = [];

  for (let i = 0; i < 9; i++) {
    if (state[i] === null) {
      state[i] = BOT;
      const score = minimax(state, 0, false);
      state[i] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [i];
      } else if (score === bestScore) {
        bestMoves.push(i);
      }
    }
  }

  return pickRandom(bestMoves);
}

function createMarkSvg(player) {
  if (player === HUMAN) {
    return `
      <svg class="mark mark-x" viewBox="0 0 100 100" aria-hidden="true">
        <line x1="20" y1="20" x2="80" y2="80" />
        <line x1="80" y1="20" x2="20" y2="80" />
      </svg>
    `;
  }
  return `
    <svg class="mark mark-o" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="32" />
    </svg>
  `;
}

function setStatus(message, tone) {
  statusTextEl.textContent = message;
  statusDotEl.className = `status-dot is-${tone}`;
}

function updateScoreboard() {
  scoreHumanEl.textContent = String(scores.human);
  scoreDrawsEl.textContent = String(scores.draws);
  scoreBotEl.textContent = String(scores.bot);
}

function renderCell(index) {
  const cell = cells[index];
  const value = board[index];
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;

  if (value === null) {
    cell.innerHTML = '';
    cell.disabled = isGameOver || isBotThinking;
    cell.setAttribute('aria-label', `Row ${row}, Column ${col}, empty`);
  } else {
    if (!cell.innerHTML) {
      cell.innerHTML = createMarkSvg(value);
    }
    cell.disabled = true;
    const owner = value === HUMAN ? 'X, You' : 'O, Engine';
    cell.setAttribute('aria-label', `Row ${row}, Column ${col}, ${owner}`);
  }
}

function syncBoardInteractivity() {
  cells.forEach((cell, idx) => {
    cell.disabled = isGameOver || isBotThinking || board[idx] !== null;
  });
}

function finishGame(winnerResult) {
  isGameOver = true;
  syncBoardInteractivity();

  if (winnerResult) {
    const winClass = winnerResult.player === BOT ? 'is-win-bot' : 'is-win-human';
    winnerResult.line.forEach((idx) => cells[idx].classList.add(winClass));

    if (winnerResult.player === BOT) {
      scores.bot += 1;
      setStatus(pickRandom(LOSS_TAUNTS), 'bot');
    } else {
      scores.human += 1;
      setStatus('Impossible! You actually beat the engine.', 'human');
    }
  } else {
    scores.draws += 1;
    setStatus(pickRandom(DRAW_TAUNTS), 'draw');
  }

  updateScoreboard();
}

function triggerBotMove() {
  if (isGameOver) return;
  isBotThinking = true;
  syncBoardInteractivity();
  setStatus('Engine is calculating...', 'bot');

  botTimerId = window.setTimeout(() => {
    const moveIndex = findBestBotMove(board);
    board[moveIndex] = BOT;
    isBotThinking = false;
    renderCell(moveIndex);

    const winnerResult = getWinner(board);
    if (winnerResult || isBoardFull(board)) {
      finishGame(winnerResult);
      return;
    }

    syncBoardInteractivity();
    setStatus('Your turn.', 'human');
  }, 240);
}

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (isGameOver || isBotThinking || board[index] !== null) {
    return;
  }

  board[index] = HUMAN;
  renderCell(index);

  const winnerResult = getWinner(board);
  if (winnerResult || isBoardFull(board)) {
    finishGame(winnerResult);
    return;
  }

  triggerBotMove();
}

function resetGame() {
  if (botTimerId !== null) {
    window.clearTimeout(botTimerId);
    botTimerId = null;
  }

  board = Array(9).fill(null);
  isGameOver = false;
  isBotThinking = false;

  cells.forEach((cell, idx) => {
    cell.classList.remove('is-win-bot', 'is-win-human');
    cell.innerHTML = '';
    renderCell(idx);
  });

  if (starter === BOT) {
    triggerBotMove();
  } else {
    setStatus('Your move. Take any square.', 'human');
    syncBoardInteractivity();
  }
}

function setStarter(nextStarter) {
  if (starter === nextStarter) return;
  starter = nextStarter;

  const isHumanFirst = starter === HUMAN;
  btnHumanFirst.classList.toggle('is-active', isHumanFirst);
  btnHumanFirst.setAttribute('aria-pressed', String(isHumanFirst));
  btnBotFirst.classList.toggle('is-active', !isHumanFirst);
  btnBotFirst.setAttribute('aria-pressed', String(!isHumanFirst));

  resetGame();
}

cells.forEach((cell) => {
  cell.addEventListener('click', handleCellClick);
});

btnHumanFirst.addEventListener('click', () => setStarter(HUMAN));
btnBotFirst.addEventListener('click', () => setStarter(BOT));
btnReset.addEventListener('click', resetGame);

resetGame();
