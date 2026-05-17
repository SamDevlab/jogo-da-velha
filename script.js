const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusElement = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const modeBtn = document.getElementById('modeBtn'); 

let boardState = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isGameActive = true;
let isBotMode = false; 
let isBotThinking = false; 

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Linhas
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colunas
    [0, 4, 8], [2, 4, 6]             // Diagonais
];

function toggleMode() {
    isBotMode = !isBotMode;
    if (isBotMode) {
        modeBtn.textContent = "Alterar: 2 Jogadores 👥";
    } else {
        modeBtn.textContent = "Alterar: Contra Bot 🤖";
    }
    resetGame();
}

function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-cell-index'));

    if (boardState[clickedCellIndex] !== "" || !isGameActive || isBotThinking) {
        return;
    }

    updateCell(clickedCell, clickedCellIndex);
    const gameOver = checkForWinner();

    if (isBotMode && !gameOver && currentPlayer === "O") {
        isBotThinking = true;
        statusElement.textContent = "Bot pensando... 🤖";
        
        setTimeout(() => {
            makeBotMove();
        }, 600);
    }
}

function updateCell(cell, index) {
    boardState[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer);
}

function changePlayer() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusElement.textContent = `Vez do jogador ${currentPlayer}`;
    statusElement.className = currentPlayer === "X" ? "status vez-x" : "status vez-o";
}

function checkForWinner() {
    let roundWon = false;
    let winningLine = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let c1 = boardState[winCondition[0]];
        let c2 = boardState[winCondition[1]];
        let c3 = boardState[winCondition[2]];

        if (c1 === '' || c2 === '' || c3 === '') continue;
        
        if (c1 === c2 && c2 === c3) {
            roundWon = true;
            winningLine = winCondition;
            break;
        }
    }

    if (roundWon) {
        statusElement.textContent = `🏆 Jogador ${currentPlayer} Venceu!`;
        statusElement.className = "status vitoria";
        isGameActive = false;
        highlightWinner(winningLine);
        return true;
    }

    let roundDraw = !boardState.includes("");
    if (roundDraw) {
        statusElement.textContent = "🍁 Jogo Empatado! Velha.";
        statusElement.className = "status empate";
        isGameActive = false;
        return true;
    }

    changePlayer();
    return false;
}

function makeBotMove() {
    if (!isGameActive) return;

    let move = findCriticalMove("O");
    
    if (move === null) {
        move = findCriticalMove("X");
    }
    
    if (move === null && boardState[4] === "") {
        move = 4;
    }
    
    if (move === null) {
        const emptyCells = [];
        boardState.forEach((state, index) => {
            if (state === "") emptyCells.push(index);
        });
        const randomIndex = Math.floor(Math.random() * emptyCells.length);
        move = emptyCells[randomIndex];
    }

    // Executa a jogada do bot
    const targetCell = document.querySelector(`[data-cell-index="${move}"]`);
    updateCell(targetCell, move);
    
    isBotThinking = false;
    checkForWinner();
}

function findCriticalMove(playerSymbol) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        
        const matchCount = 
            (boardState[a] === playerSymbol ? 1 : 0) +
            (boardState[b] === playerSymbol ? 1 : 0) +
            (boardState[c] === playerSymbol ? 1 : 0);

        if (matchCount === 2) {
            if (boardState[a] === "") return a;
            if (boardState[b] === "") return b;
            if (boardState[c] === "") return c;
        }
    }
    return null;
}

function highlightWinner(winningLine) {
    winningLine.forEach(index => {
        cells[index].classList.add('winner');
    });
}

function resetGame() {
    boardState = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    isGameActive = true;
    isBotThinking = false;
    statusElement.textContent = `Vez do jogador ${currentPlayer}`;
    statusElement.className = "status vez-x";
    
    cells.forEach(cell => {
        cell.textContent = "";
        cell.className = "cell";
    });
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
modeBtn.addEventListener('click', toggleMode); // Ouvinte do novo botão