const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const opColors = {
  "+": "lime",
  "-": "yellow",
  "*": "orange",
  "/": "aqua"
};

let enemies = [];
let score = 0;
let level = 1;
let lives = 3;
let animationId;
let gameOverHandled = false;
let droppedEnemy = null;

document.getElementById("startGameBtn").addEventListener("click", () => {
  resetGame();
  gameLoop();
  document.getElementById("startGameBtn").style.display = "none";
});

document.getElementById("correctZone").ondragover = (e) => e.preventDefault();
document.getElementById("incorrectZone").ondragover = (e) => e.preventDefault();

document.getElementById("correctZone").ondrop = (e) => handleDrop(e, "correct");
document.getElementById("incorrectZone").ondrop = (e) => handleDrop(e, "incorrect");


function generateOperation(level){
  const opsByLevel = {
    1: ['+'],
    2: ['+', '-'],
    3: ['+', '-', '*'],
    4: ['+', '-', '*', '/'],
    5: ['+', '-', '*', '/']
  };

  const ops = opsByLevel[Math.min(level, 5)];
  const op = ops[Math.floor(Math.random() * ops.length)];

  let a, b;

  if(op === '*'){
    a = Math.floor(Math.random()*10) + 1;
    b = Math.floor(Math.random()*10) + 1;
  } else if(op === '/'){
    b = Math.floor(Math.random()*10) + 1;
    let maxResult = Math.floor(100/b);
    maxResult = Math.max(maxResult, 1);
    let result = Math.floor(Math.random()*maxResult) + 1;
    a = b*result;
  } else{
    const maxNum = level*5 + 5;
    a = Math.floor(Math.random()*maxNum + 1);
    b = Math.floor(Math.random()*maxNum + 1);
  }

  if(op === '-' && a < b) [a, b] = [b, a];

  const correctResult = eval(`${a} ${op} ${b}`);
  const isCorrect = Math.random() > 0.3;
  const result = isCorrect ? correctResult : correctResult + Math.floor(Math.random()*3 + 1);
  const text = `${a} ${op} ${b} = ${result}`;
  return{text, result, op, isCorrect};
}

// function createEnemy() {
//   const op = generateOperation(level);
//   const padding = 80;      // margen desde los bordes
//   const step = 100;        // separación base entre posiciones
//   const minXDistance = 100; // 🔹 separación mínima horizontal
//   const minYDistance = 60;  // 🔹 separación mínima vertical

//   let x, valid = false;

//   // Intentar hasta encontrar una posición válida
//   for (let i = 0; i < 30 && !valid; i++) {
//     const positions = Math.floor((canvas.width - padding * 2) / step);
//     const randomSlot = Math.floor(Math.random() * positions);
//     x = padding + randomSlot * step;

//     // Revisar distancia con enemigos existentes
//     valid = !enemies.some(e => {
//       return (Math.abs(e.x - x) < minXDistance && Math.abs(e.y - 0) < minYDistance);
//     });
//   }

//   const id = Date.now() + Math.random();

//   enemies.push({ x, y: 0, ...op, id });

//   const div = document.createElement("div");
//   div.className = "enemy-div";
//   div.id = "enemy-" + id;
//   div.textContent = op.text;
//   div.style.color = opColors[op.op];
//   div.style.fontSize = "22px";
//   div.style.fontWeight = "bold";
//   div.style.position = "absolute";
//   div.draggable = true;
//   div.ondragstart = (e) => {
//     e.dataTransfer.setData("text/plain", id);
//   };
//   document.body.appendChild(div);
// }
function createEnemy() {
  const op = generateOperation(level);
  const padding = 80;
  const step = 100;
  const minXDistance = 100;
  const minYDistance = 60;

  let x, valid = false;

  for (let i = 0; i < 30 && !valid; i++) {
    const positions = Math.floor((canvas.width - padding * 2) / step);
    const randomSlot = Math.floor(Math.random() * positions);
    x = padding + randomSlot * step;
    valid = !enemies.some(e => {
      return (Math.abs(e.x - x) < minXDistance && Math.abs(e.y - 0) < minYDistance);
    });
  }

  const id = Date.now() + Math.random();
  enemies.push({ x, y: 0, ...op, id });

  const div = document.createElement("div");
  div.className = `enemy-div enemy-${op.op}`;
  div.id = "enemy-" + id;
  div.textContent = op.text;
  div.draggable = true;

  div.ondragstart = (e) => {
    e.dataTransfer.setData("text/plain", id);
  };
  document.body.appendChild(div);
}

function drawEnemies() {
  enemies.forEach(enemy => {
    enemy.y += 0.1 + level * 0.05;

    const div = document.getElementById("enemy-" + enemy.id);
    if (div) {
      div.style.position = "absolute";
      div.style.left = (canvas.offsetLeft + enemy.x) + "px";
      div.style.top = (canvas.offsetTop + enemy.y) + "px";
    }
  });
}

function handleDrop(event, zoneType) {
  event.preventDefault();
  const id = event.dataTransfer.getData("text/plain");
  const dropped = enemies.find(e => e.id == id);
  if (!dropped) return;

  const userSaysCorrect = (zoneType === "correct");
  const userIsRight = (userSaysCorrect === dropped.isCorrect);

  if (userIsRight) {
    score += 10;
    if (score % 50 === 0 && level < 5) level++;
  } else {
    lives--;
    if (lives <= 0 && !gameOverHandled) {
      // gameOverHandled = true;
      // cancelAnimationFrame(animationId);
      // alert("Game Over! Your score: " + score);
      // setTimeout(() => location.reload(), 100);
      // return;
      gameOverHandled = true;
        cancelAnimationFrame(animationId);

        document.getElementById("finalScore").innerText = "Tu puntaje: " + score;
        document.getElementById("gameOverOverlay").classList.remove("hidden");
    }
  }

  enemies = enemies.filter(e => e.id !== dropped.id);
  const div = document.getElementById("enemy-" + dropped.id);
  if (div) div.remove();

  document.getElementById("droppedOperation").textContent =
    `${dropped.text} fue marcada como "${zoneType === 'correct' ? 'Correcta' : 'Incorrecta'}" - ${userIsRight ? '✅ Bien hecho!' : '❌ Incorrecto'}`;
}


function checkIfCorrect(userSaysCorrect) {
  if (!droppedEnemy) return;
  const userIsRight = (userSaysCorrect === droppedEnemy.isCorrect);

  if (userIsRight) {
    score += 10;
    if (score % 50 === 0 && level < 5) level++;
  } else {
    lives--;
    if (lives <= 0 && !gameOverHandled) {
      gameOverHandled = true;
      cancelAnimationFrame(animationId);
      alert("Game Over! Your score: " + score);
      setTimeout(() => location.reload(), 100);
      return;
    }
  }

  enemies = enemies.filter(e => e.id !== droppedEnemy.id);
  const div = document.getElementById("enemy-" + droppedEnemy.id);
  if (div) div.remove();
  droppedEnemy = null;
  document.getElementById("droppedOperation").textContent = "";
}


function detectFailure() {
  enemies = enemies.filter(enemy => {
    const div = document.getElementById("enemy-" + enemy.id);
    const divHeight = div ? div.offsetHeight : 20;

    if (enemy.y + divHeight >= canvas.height) {
      lives--;

      if (lives <= 0 && !gameOverHandled) {
        gameOverHandled = true;
        cancelAnimationFrame(animationId);

        // Mostrar overlay estilizado
        document.getElementById("finalScore").innerText = "Tu puntaje: " + score;
        document.getElementById("gameOverOverlay").classList.remove("hidden");
      }

      if (div) div.remove();
      return false;
    }
    return true;
  });
}

function restartGame() {
  // Reinicia el juego
  location.reload();
}


function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawEnemies();
  detectFailure();

  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.fillText(`Score: ${score}`, 10, 20);
  ctx.fillText(`Lives: ${lives}`, 10, 40);
  ctx.fillText(`Level: ${level}`, 10, 60);

  if (Math.random() < 0.002 + level * 0.002) {
    createEnemy();
  }

  animationId = requestAnimationFrame(gameLoop);
}

function resetGame() {
  enemies.forEach(e => {
    const div = document.getElementById("enemy-" + e.id);
    if (div) div.remove();
  });
  enemies = [];
  score = 0;
  level = 1;
  lives = 3;
  gameOverHandled = false;
  droppedEnemy = null;
  document.getElementById("droppedOperation").textContent = "";
}