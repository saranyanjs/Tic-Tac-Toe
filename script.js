const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.querySelector('.status-text');
const resetBtn = document.getElementById('reset-btn');
const strikeLine = document.getElementById('strike-line');

// Modal Elements
const modalOverlay = document.getElementById('game-over-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalBtn = document.getElementById('modal-btn');

// Score Elements
const scorePlayerEl = document.getElementById('score-player');
const scoreAiEl = document.getElementById('score-ai');
const scoreTiesEl = document.getElementById('score-ties');

// Game State
const PLAYER = 'x'; // Human
const AI = 'o';     // Computer
let board = Array(9).fill('');
let gameActive = true;
let isPlayerTurn = true; // Player always starts first for simplicity, or we can randomize

// Scores
let scores = {
    player: 0,
    ai: 0,
    ties: 0
};

// Winning combinations
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Initialize Game
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });
    resetBtn.addEventListener('click', resetGame);
    modalBtn.addEventListener('click', resetGame);
    
    // Background particle generation (simple representation)
    createParticles();
}

// Handle cell clicks
function handleCellClick(e) {
    const cell = e.target;
    const index = parseInt(cell.getAttribute('data-index'));

    // Check if cell is filled or game is over or it's not player's turn
    if (board[index] !== '' || !gameActive || !isPlayerTurn) {
        return;
    }

    // Player move
    makeMove(index, PLAYER);

    // Check if player won or drew (unlikely with perfect AI, but need to check draw)
    if (checkWinOrDraw(board, PLAYER)) return;

    // AI Turn
    isPlayerTurn = false;
    updateStatusText();
    
    // Small delay to make AI feel more natural
    setTimeout(() => {
        const bestMove = getBestMove(board);
        if (bestMove !== -1) {
            makeMove(bestMove, AI);
            checkWinOrDraw(board, AI);
        }
        isPlayerTurn = true;
        if (gameActive) updateStatusText();
    }, 500);
}

// Make a move on the board
function makeMove(index, player) {
    board[index] = player;
    cells[index].classList.add(player);
}

// Update status text
function updateStatusText() {
    if (isPlayerTurn) {
        statusText.textContent = "Your Turn (X)";
        statusText.className = "status-text x-turn";
    } else {
        statusText.textContent = "AI is thinking...";
        statusText.className = "status-text o-turn";
    }
}

// Check for win or draw
function checkWinOrDraw(currentBoard, player) {
    const winData = checkWin(currentBoard, player);
    if (winData) {
        handleWin(player, winData.combo);
        return true;
    }
    
    if (checkDraw(currentBoard)) {
        handleDraw();
        return true;
    }
    
    return false;
}

// Check for a win (returns winning combo if true)
function checkWin(currentBoard, player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (currentBoard[a] === player && currentBoard[b] === player && currentBoard[c] === player) {
            return { player, combo: winningConditions[i] };
        }
    }
    return null;
}

// Check for draw
function checkDraw(currentBoard) {
    return currentBoard.every(cell => cell !== '');
}

// Handle Game Over - Win
function handleWin(winner, combo) {
    gameActive = false;
    
    // Draw strike line
    drawStrikeLine(combo, winner);
    
    setTimeout(() => {
        if (winner === PLAYER) {
            scores.player++;
            scorePlayerEl.textContent = scores.player;
            showModal("YOU WIN!", "Impossible! The AI must be malfunctioning.", "win-x");
        } else {
            scores.ai++;
            scoreAiEl.textContent = scores.ai;
            showModal("GAME OVER", "The AI has predicted your every move.", "win-o");
        }
    }, 800);
}

// Handle Game Over - Draw
function handleDraw() {
    gameActive = false;
    setTimeout(() => {
        scores.ties++;
        scoreTiesEl.textContent = scores.ties;
        showModal("DRAW", "A perfect game from both sides.", "draw");
    }, 500);
}

// Draw strike through line
function drawStrikeLine(combo, winner) {
    // Determine type of win to draw line
    const [a, b, c] = combo;
    
    strikeLine.className = 'strike-line show';
    strikeLine.classList.add(winner === PLAYER ? 'x-win' : 'o-win');
    
    // Determine position based on winning combo
    // Rows
    if (a === 0 && c === 2) { setStrikeLine(0, 16.66, 100); }
    else if (a === 3 && c === 5) { setStrikeLine(0, 50, 100); }
    else if (a === 6 && c === 8) { setStrikeLine(0, 83.33, 100); }
    // Columns
    else if (a === 0 && c === 6) { setStrikeLine(16.66, 0, 100, 90); }
    else if (a === 1 && c === 7) { setStrikeLine(50, 0, 100, 90); }
    else if (a === 2 && c === 8) { setStrikeLine(83.33, 0, 100, 90); }
    // Diagonals
    else if (a === 0 && c === 8) { setStrikeLine(0, 0, 141.4, 45); }
    else if (a === 2 && c === 6) { setStrikeLine(100, 0, 141.4, 135); }
}

function setStrikeLine(left, top, width, rotation = 0) {
    strikeLine.style.left = `${left}%`;
    strikeLine.style.top = `${top}%`;
    strikeLine.style.width = `${width}%`;
    strikeLine.style.transform = `translateY(-50%) rotate(${rotation}deg)`;
    
    // If diagonal, adjust origin and position slightly for better visual fit
    if (rotation === 45) {
        strikeLine.style.transformOrigin = "top left";
        strikeLine.style.top = "0";
        strikeLine.style.left = "0";
    } else if (rotation === 135) {
        strikeLine.style.transformOrigin = "top right";
        strikeLine.style.top = "0";
        strikeLine.style.left = "100%";
    } else {
        strikeLine.style.transformOrigin = "left center";
    }
}

// Show Modal
function showModal(title, message, type) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    
    modalContent = document.querySelector('.modal-content');
    modalContent.className = 'modal-content glass-panel';
    modalContent.classList.add(type);
    
    modalOverlay.classList.add('show');
}

// Reset Game
function resetGame() {
    board = Array(9).fill('');
    gameActive = true;
    isPlayerTurn = true; // Player always starts first
    
    cells.forEach(cell => {
        cell.className = 'cell';
    });
    
    strikeLine.className = 'strike-line';
    modalOverlay.classList.remove('show');
    
    updateStatusText();
}

// ==========================================
// MINIMAX ALGORITHM WITH ALPHA-BETA PRUNING
// ==========================================

function getBestMove(currentBoard) {
    let bestScore = -Infinity;
    let move = -1;
    
    for (let i = 0; i < currentBoard.length; i++) {
        if (currentBoard[i] === '') {
            currentBoard[i] = AI;
            let score = minimax(currentBoard, 0, false, -Infinity, Infinity);
            currentBoard[i] = ''; // Undo move
            
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    
    return move;
}

// Scores map for terminal states
const scoresMap = {
    [AI]: 10,
    [PLAYER]: -10,
    'tie': 0
};

function minimax(currentBoard, depth, isMaximizing, alpha, beta) {
    // Base cases: check terminal states
    if (checkWin(currentBoard, AI)) return scoresMap[AI] - depth; // Prefer faster wins
    if (checkWin(currentBoard, PLAYER)) return scoresMap[PLAYER] + depth; // Prefer slower losses
    if (checkDraw(currentBoard)) return scoresMap['tie'];

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < currentBoard.length; i++) {
            if (currentBoard[i] === '') {
                currentBoard[i] = AI;
                let score = minimax(currentBoard, depth + 1, false, alpha, beta);
                currentBoard[i] = ''; // Undo move
                bestScore = Math.max(score, bestScore);
                
                // Alpha-Beta Pruning
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break;
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < currentBoard.length; i++) {
            if (currentBoard[i] === '') {
                currentBoard[i] = PLAYER;
                let score = minimax(currentBoard, depth + 1, true, alpha, beta);
                currentBoard[i] = ''; // Undo move
                bestScore = Math.min(score, bestScore);
                
                // Alpha-Beta Pruning
                beta = Math.min(beta, score);
                if (beta <= alpha) break;
            }
        }
        return bestScore;
    }
}

// Background Particle simple implementation
function createParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 3 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = Math.random() > 0.5 ? 'rgba(0, 255, 204, 0.5)' : 'rgba(255, 0, 85, 0.5)';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + 'vw';
        particle.style.top = Math.random() * 100 + 'vh';
        particle.style.animation = `float ${Math.random() * 10 + 5}s linear infinite`;
        particle.style.opacity = Math.random() * 0.5;
        container.appendChild(particle);
    }
}

// Add keyframe for particles dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes float {
        0% { transform: translateY(0) translateX(0); }
        50% { transform: translateY(-100px) translateX(20px); }
        100% { transform: translateY(0) translateX(0); }
    }
`;
document.head.appendChild(style);

// Start game
initGame();
