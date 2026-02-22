let secret = "", hint = "", len = 0, currentRow = 0, currentCol = 0, guess = "", over = false, deck = [];

async function initGame() {
    const wins = localStorage.getItem('codeunit_wins') || 0;
    document.getElementById("win-count").innerText = wins;
    try {
        const response = await fetch('data.json');
        deck = await response.json();
        startNewRound();
    } catch (e) { console.error("Error en el acceso de CodeUnit.", e); }
}

function startNewRound() {
    currentRow = 0; currentCol = 0; guess = ""; over = false;
    document.getElementById("msg").innerText = "";
    document.getElementById("hint-text").classList.add("hidden");
    document.getElementById("reset-btn").classList.add("hidden");
    
    const selected = deck[Math.floor(Math.random() * deck.length)];
    secret = selected.w.toUpperCase();
    hint = selected.h;
    len = secret.length;

    renderBoard();
    renderKeyboard();
}

function renderBoard() {
    const board = document.getElementById("board");
    board.innerHTML = "";
    for (let i = 0; i < 6; i++) {
        const div = document.createElement("div");
        div.className = "row";
        for (let j = 0; j < len; j++) {
            const tile = document.createElement("div");
            tile.className = "tile";
            tile.id = `r-${i}-c-${j}`;
            
            //sSelección por clic
            tile.onclick = () => {
                if (!over && i === currentRow) {
                    currentCol = j;
                    updateSelection();
                }
            };

            if (len > 8) { tile.style.width = tile.style.height = "30px"; tile.style.fontSize = "0.9rem"; }
            else if (len > 6) { tile.style.width = tile.style.height = "38px"; tile.style.fontSize = "1.2rem"; }
            div.appendChild(tile);
        }
        board.appendChild(div);
    }
    updateSelection();
}

function updateSelection() {
    // Quitar clases previas de selección en la fila actual
    for (let j = 0; j < len; j++) {
        document.getElementById(`r-${currentRow}-c-${j}`).classList.remove("selected");
    }
    // Resaltar la seleccionada
    const activeTile = document.getElementById(`r-${currentRow}-c-${currentCol}`);
    if (activeTile) activeTile.classList.add("selected");
}

function renderKeyboard() {
    const layout = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", ["Enter", "ZXCVBNM", "Del"]];
    const ids = ["row-n", "row-1", "row-2", "row-3"];
    layout.forEach((r, i) => {
        const cont = document.getElementById(ids[i]);
        cont.innerHTML = "";
        const keys = Array.isArray(r) ? r : r.split("");
        keys.forEach(k => {
            if (k.length > 6) k.split("").forEach(c => createKey(c, cont));
            else createKey(k, cont);
        });
    });
}

function createKey(k, cont) {
    const b = document.createElement("button");
    b.innerText = k;
    b.className = "key" + (k.length > 1 ? " wide" : "");
    b.onclick = () => handleInput(k === "Del" ? "Backspace" : k);
    cont.appendChild(b);
}

function handleInput(k) {
    if (over) return;

    if (k === "Enter") {
        updateGuessFromBoard();
        if (guess.length === len) check();
        else document.getElementById("msg").innerText = "FALTAN LETRAS";
    } 
    else if (k === "Backspace") {
        const tile = document.getElementById(`r-${currentRow}-c-${currentCol}`);
        // Si la casilla está vacía y no es la primera, retrocede
        if (tile.innerText === "" && currentCol > 0) {
            currentCol--;
        }
        const activeTile = document.getElementById(`r-${currentRow}-c-${currentCol}`);
        activeTile.innerText = "";
        updateSelection();
    } 
    else if (/^[A-Z0-9]$/i.test(k)) {
        const tile = document.getElementById(`r-${currentRow}-c-${currentCol}`);
        tile.innerText = k.toUpperCase();
        
        // Mover automáticamente a la derecha
        if (currentCol < len - 1) {
            currentCol++;
        }
        updateSelection();
    }
}

function updateGuessFromBoard() {
    let word = "";
    for (let j = 0; j < len; j++) {
        const val = document.getElementById(`r-${currentRow}-c-${j}`).innerText;
        if (val !== "") word += val;
    }
    guess = word;
}

function check() {
    let s = secret;
    const res = Array(len).fill("absent");
    const tiles = [];
    for(let i=0; i<len; i++) tiles.push(document.getElementById(`r-${currentRow}-c-${i}`));

    // Marcado de verdes
    for(let i=0; i<len; i++) {
        if(guess[i] === secret[i]) { res[i] = "correct"; s = s.replace(guess[i], "."); }
    }
    // Marcado de amarillos
    for(let i=0; i<len; i++) {
        if(res[i] === "absent" && s.includes(guess[i])) { res[i] = "present"; s = s.replace(guess[i], "."); }
    }

    res.forEach((st, i) => {
        tiles[i].classList.add(st);
        tiles[i].classList.remove("selected");
        tiles[i].onclick = null; // Desactivar clics en filas pasadas
    });

    if (guess === secret) {
        document.getElementById("msg").innerText = "Siniestramente brillante.";
        let w = parseInt(localStorage.getItem('codeunit_wins') || 0) + 1;
        localStorage.setItem('codeunit_wins', w);
        document.getElementById("win-count").innerText = w;
        over = true; document.getElementById("reset-btn").classList.remove("hidden");
    } else if (currentRow === 5) {
        document.getElementById("msg").innerText = `Culpable. Era: ${secret}`;
        over = true; document.getElementById("reset-btn").classList.remove("hidden");
    } else {
        currentRow++;
        currentCol = 0;
        guess = "";
        updateSelection();
    }
}

document.getElementById("hint-btn").onclick = () => {
    const p = document.getElementById("hint-text");
    p.innerText = hint; p.classList.toggle("hidden");
};
document.getElementById("reset-btn").onclick = startNewRound;
document.addEventListener("keydown", (e) => handleInput(e.key));
initGame();