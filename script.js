const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score-val');
const questionBox = document.getElementById('question-box');
const bgMusic = document.getElementById('bgMusic');
const correctSound = document.getElementById('correctSound');
const buzzerSound = document.getElementById('buzzerSound');
const pauseScreen = document.getElementById('pause-screen');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0, currentQ = 0, progress = 0, gameActive = false, isPaused = false;
let lane = 0, visualX = canvas.width / 2;
let roadScroll = 0;
let feedback = { type: '', alpha: 0 };

const questions = [
    { q: "What do you use to see?", a1: "Your eyes", a2: "Your nose", correct: -1 },
    { q: "What do you use to hear?", a1: "Your ears", a2: "Your eyes", correct: -1 },
    { q: "What color is the sky on a clear day?", a1: "Blue", a2: "Pink", correct: -1 },
    { q: "How many days are in a week?", a1: "7", a2: "14", correct: -1 },
    { q: "What do you drink when you are thirsty?", a1: "Water", a2: "Coke", correct: 0 },
    { q: "Where do fish live?", a1: "In water", a2: "In land", correct: -1 },
    { q: "What do you wear on your feet?", a1: "Hat", a2: "Shoes", correct: 1 },
    { q: "What shines at night in the sky?", a1: "Moon", a2: "Sun", correct: -1 },
    { q: "Cute ba ako?", a1: "Yes", a2: "Si", correct: 0 }
];

document.getElementById('start-btn').onclick = startGame;
document.getElementById('restart-btn').onclick = startGame;
document.getElementById('pause-btn').onclick = togglePause;
document.getElementById('resume-btn').onclick = togglePause;
document.getElementById('btn-left').onclick = () => { if(!isPaused) lane = -1; };
document.getElementById('btn-right').onclick = () => { if(!isPaused) lane = 1; };

function stopAllAudio() {
    bgMusic.pause();
    bgMusic.currentTime = 0;
    correctSound.pause();
    correctSound.currentTime = 0;
    buzzerSound.pause();
    buzzerSound.currentTime = 0;
}

function startGame() {
    score = 0; currentQ = 0; progress = 0; isPaused = false;
    scoreEl.innerText = score;
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    stopAllAudio();
    bgMusic.play();
    gameActive = true;
    animate();
}

function togglePause() {
    if (!gameActive) return;
    isPaused = !isPaused;
    pauseScreen.style.display = isPaused ? 'flex' : 'none';
    if (isPaused) {
        bgMusic.pause();
    } else {
        bgMusic.play();
        animate();
    }
}

function drawRoad() {
    const horizon = canvas.height * 0.45;
    ctx.fillStyle = "#0a000a";
    ctx.fillRect(0, 0, canvas.width, horizon);
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.48, horizon);
    ctx.lineTo(canvas.width * 0.52, horizon);
    ctx.lineTo(canvas.width * 1.5, canvas.height);
    ctx.lineTo(-canvas.width * 0.5, canvas.height);
    ctx.fill();

    if (!isPaused) roadScroll += 18; 
    if (roadScroll > 200) roadScroll = 0;
    
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    for (let i = 0; i < 15; i++) {
        let z = (i * 100 + roadScroll) % 1500;
        let p = z / 1500;
        let y = horizon + (p * (canvas.height - horizon));
        let h = 30 * p * 6; 
        let w = 6 * p * 4;  
        ctx.fillRect(canvas.width / 2 - w / 2, y, w, h);
    }
}

function drawCar() {
    const targetX = canvas.width / 2 + (lane * (canvas.width * 0.25));
    if(!isPaused) visualX += (targetX - visualX) * 0.12;
    const x = visualX, y = canvas.height * 0.8;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath(); ctx.ellipse(x, y + 65, 80, 20, 0, 0, Math.PI * 2); ctx.fill();
    let bodyGrad = ctx.createLinearGradient(x, y, x, y + 80);
    bodyGrad.addColorStop(0, "#ff85c2"); bodyGrad.addColorStop(0.5, "#ff69b4"); bodyGrad.addColorStop(1, "#8b0e50");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath(); ctx.roundRect(x - 85, y, 170, 75, 20); ctx.fill();
    ctx.fillStyle = "#050505";
    ctx.beginPath(); ctx.moveTo(x - 70, y + 5); ctx.lineTo(x + 70, y + 5);
    ctx.lineTo(x + 80, y + 35); ctx.lineTo(x - 80, y + 35); ctx.fill();
    ctx.shadowBlur = 20; ctx.shadowColor = "red"; ctx.fillStyle = "#ff0000";
    ctx.fillRect(x - 75, y + 15, 35, 15); ctx.fillRect(x + 40, y + 15, 35, 15);
    ctx.restore();
}

function drawGates() {
    if (progress < 0.1) return;
    const q = questions[currentQ];
    const horizon = canvas.height * 0.45;
    const y = horizon + (Math.pow(progress, 2) * (canvas.height - horizon));
    const scale = progress * 7.5;
    const offset = (canvas.width * 0.38) * progress;
    const boxWidth = 160 * scale;
    const boxHeight = 65 * scale;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle"; 
    ctx.font = `bold ${18 + 40 * progress}px Segoe UI`;

    const lx = canvas.width / 2 - offset;
    ctx.fillStyle = "rgba(0, 242, 255, 0.5)";
    ctx.fillRect(lx - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight);
    ctx.fillStyle = "white";
    ctx.fillText(q.a1, lx, y);

    const rx = canvas.width / 2 + offset;
    ctx.fillStyle = "rgba(255, 105, 180, 0.5)";
    ctx.fillRect(rx - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight);
    ctx.fillStyle = "white";
    ctx.fillText(q.a2, rx, y);
    ctx.restore();
}

function drawFeedback() {
    if (feedback.alpha > 0) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 250px Segoe UI";
        ctx.globalAlpha = Math.min(feedback.alpha, 1);
        ctx.fillStyle = feedback.type === 'check' ? "#00ff00" : "#ff0000";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 30;
        ctx.fillText(feedback.type === 'check' ? "✔" : "✘", canvas.width / 2, canvas.height / 2);
        if(!isPaused) feedback.alpha -= 0.015;
        ctx.restore();
    }
}

function animate() {
    if (!gameActive || isPaused) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRoad(); drawGates(); drawCar(); drawFeedback();
    
    progress += 1 / 440; 
    questionBox.innerText = questions[currentQ].q;
    
    if (progress >= 1) {
        const q = questions[currentQ];
        const isCorrect = (q.correct === 0 || lane === q.correct);
        if (isCorrect) {
            score++; scoreEl.innerText = score;
            correctSound.currentTime = 0; correctSound.play();
            feedback = { type: 'check', alpha: 1.5 };
        } else {
            buzzerSound.currentTime = 0; buzzerSound.play();
            feedback = { type: 'cross', alpha: 1.5 };
        }
        progress = 0; currentQ++;
        if (currentQ >= questions.length) {
            gameActive = false;
            stopAllAudio(); // Kills music and any playing buzzer/chime
            document.getElementById('end-screen').style.display = 'flex';
            document.getElementById('final-res').innerText = `RACE OVER! SCORE: ${score}/${questions.length}`;
        }
    }
    requestAnimationFrame(animate);
}