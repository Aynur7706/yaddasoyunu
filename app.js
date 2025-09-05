// --- OYUN DƏYİŞƏNLƏRİ ---
const board = document.getElementById("board");
const scoreEl = document.getElementById("score");
const movesEl = document.getElementById("moves");
const streakEl = document.getElementById("streak");
const resetBtn = document.getElementById("resetBtn");
const sizeSel = document.getElementById("size");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let score = 0;
let moves = 0;
let streak = 0;

// Simvollar (istəsən artır/əsrlə)
const ICONS = ["🍎","🍋","🍇","🍒","🍉","🥝","🍑","🥥","🍍","🥕","🌶️","🍪","🍩","🧀","🥨","🍔","🍟","🍕","🥐","🍗","🥚","🍫","🍰","🧁","☕","🍵","🍻","🎲","🎯","🎮"];

function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function setColsByCount(count){
  // 12 -> 4x3, 16 -> 4x4, 20 -> 5x4, default best-fit
  let cols = 4;
  if(count === 12) cols = 4;
  else if(count === 16) cols = 4;
  else if(count === 20) cols = 5;
  board.style.setProperty("--cols", cols);
}

function generateDeck(count){
  const pairs = count/2;
  const chosen = ICONS.slice(0, pairs);
  const deck = shuffle([...chosen, ...chosen]);
  return deck;
}

function createCard(symbol, idx){
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.symbol = symbol;
  card.dataset.index = idx;

  const inner = document.createElement("div");
  inner.className = "card-inner";

  const front = document.createElement("div");
  front.className = "face front";
  front.innerHTML = `<span class="symbol">❔</span>`;

  const back = document.createElement("div");
  back.className = "face back";
  back.innerHTML = `<span class="symbol">${symbol}</span>`;

  inner.appendChild(front);
  inner.appendChild(back);
  card.appendChild(inner);

  card.addEventListener("click", onCardClick);
  return card;
}

function onCardClick(e){
  const card = e.currentTarget;
  if(lockBoard) return;
  if(card === firstCard) return;
  if(card.classList.contains("matched")) return;

  card.classList.add("flipped");

  if(!firstCard){
    firstCard = card;
    return;
  }

  secondCard = card;
  moves++;
  movesEl.textContent = moves;

  checkMatch();
}

function checkMatch(){
  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if(isMatch){
    // Cüt tapıldı — xal və ardıcıl artır
    streak++;
    score++;
    applyMatch(firstCard, secondCard);
    updateHUD();

    resetTurn(true);

    // Uduşu yoxla
    if(isAllMatched()){
      // bir az "şirin" blok — istəsən sil
      setTimeout(()=>{
        if(isAllMatched()){
  setTimeout(()=>{
    showResult(moves, score, streak);
  }, 500);
}

      }, 400);
    }
  } else {
    // Səhv — ardıcıl sıfırlanır
    streak = 0;
    updateHUD();
    lockBoard = true;
    setTimeout(()=>{
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      resetTurn(false);
      lockBoard = false;
    }, 700);
  }
}

function applyMatch(c1, c2){
  c1.classList.add("matched");
  c2.classList.add("matched");
  // artıq kliklənməsinlər
  c1.classList.add("disabled");
  c2.classList.add("disabled");
}

function updateHUD(){
  scoreEl.textContent = score;
  streakEl.textContent = streak;
}

function resetTurn(keepFlipped){
  firstCard = null;
  secondCard = null;
}

function isAllMatched(){
  return [...board.children].every(c => c.classList.contains("matched"));
}

function buildBoard(count){
  board.innerHTML = "";
  setColsByCount(count);
  const deck = generateDeck(count);
  deck.forEach((sym, idx)=>{
    board.appendChild(createCard(sym, idx));
  });

  // sıfırla
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  score = 0;
  moves = 0;
  streak = 0;
  updateHUD();
  movesEl.textContent = moves;
}

resetBtn.addEventListener("click", ()=>{
  const count = Number(sizeSel.value);
  buildBoard(count);
});

sizeSel.addEventListener("change", ()=>{
  buildBoard(Number(sizeSel.value));
});

// ilk start
buildBoard(Number(sizeSel.value));

// --- MODAL FUNKSIYALARI ---
const modal = document.getElementById("resultModal");
const resultText = document.getElementById("resultText");
const closeModal = document.getElementById("closeModal");

function showResult(moves, score, streak){
  resultText.innerHTML = `
    Hərəkətlər: <strong>${moves}</strong><br>
    Xal: <strong>${score}</strong><br>
    Ardıcıl: <strong>${streak}</strong>
  `;
  modal.classList.remove("hidden");
}

closeModal.addEventListener("click", ()=>{
  modal.classList.add("hidden");
  buildBoard(Number(sizeSel.value)); // oyunu yenidən qur
});
