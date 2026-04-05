const canvas = document.getElementById('starCanvas');
const ctx = canvas.getContext('2d');
const sky = document.getElementById('sky-gradient');
const cinematic = document.getElementById('cinematic');
const cinematicBg = document.getElementById('cinematic-bg');
const flash = document.getElementById('flash-overlay');
const intro = document.getElementById('intro');
const muteBtn = document.getElementById('mute-btn');
const skipIntroBtn = document.getElementById('skip-intro-btn');

// Audios
const introMusic = new Audio('Recursos/Música/Final Fantasy VII - Prelude Original Soundtrack.mp3');
introMusic.loop = true;
const aButtonSound = new Audio('Recursos/Efectos de sonido/Pokemon A Button - Sound Effect HD.mp3');

// Sistema Global de Sonido de Botones
document.addEventListener('click', (e) => {
    const target = e.target.closest('button, .game-card, #skip-intro-btn, #mute-btn');
    if (target) {
        aButtonSound.currentTime = 0;
        aButtonSound.play().catch(() => {});
    }
});

// Canvas el doble de alto para que las estrellas sean constantes
canvas.width = window.innerWidth / 2;
canvas.height = window.innerHeight; 

let stars = [];
for(let i=0; i<150; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() > 0.9 ? 2 : 1,
        blink: 0.02 + Math.random() * 0.05,
        twinkle: Math.random() > 0.8
    });
}

function drawStars() {
    ctx.clearRect(0,0, canvas.width, canvas.height);
    const isSkyBlue = sky.style.top === "-100%";
    stars.forEach(s => {
        let alpha = 0.3 + Math.abs(Math.sin(Date.now() * s.blink)) * 0.7;
        if (isSkyBlue && s.twinkle) {
            alpha += Math.random() * 0.2;
            ctx.fillStyle = "white"; ctx.globalAlpha = alpha;
            ctx.fillRect(s.x, s.y - 2, 1, 5); ctx.fillRect(s.x - 2, s.y, 5, 1);
        }
        ctx.fillStyle = "white"; ctx.globalAlpha = alpha;
        ctx.fillRect(s.x, s.y, s.size, s.size);
    });
    requestAnimationFrame(drawStars);
}

// Lógica de Arcoíris para el Logo
function createLogoArc() {
    const logo = document.querySelector('.floating');
    if (!logo) return;
    const text = "Poke-Arcade"; // Texto fijo para evitar duplicados
    logo.innerHTML = '';
    
    [...text].forEach((char, i) => {
        const span = document.createElement('span');
        span.innerText = char === ' ' ? '\u00A0' : char;
        
        // Curva de arcoíris: parábola invertida
        const distFromCenter = i - (text.length - 1) / 2;
        const yOffset = Math.pow(distFromCenter, 2) * 4; 
        const rotation = distFromCenter * 3; 
        
        span.style.display = 'inline-block';
        span.style.position = 'relative';
        span.style.transform = 'translateY(' + yOffset + 'px) rotate(' + rotation + 'deg)';
        logo.appendChild(span);
    });
}

let activeTimeouts = [];
function skipCinematic() {
    activeTimeouts.forEach(clearTimeout);
    flash.classList.add('flash-animation');
    setTimeout(() => { finishIntro(); }, 1000);
}

function finishIntro() {
    cinematic.style.display = 'none';
    skipIntroBtn.style.display = 'none';
    intro.style.display = 'flex';
    muteBtn.style.display = 'flex';
    setTimeout(() => {
        intro.classList.add('intro-visible');
        createLogoArc(); // Creamos el arco al mostrar la intro
        document.querySelectorAll('.fade-element').forEach((el, index) => {
            setTimeout(() => { el.classList.add('fade-in-active'); }, index * 400);
        });
    }, 100);
}

let isMuted = false;
let volumeInterval;
function toggleMute() {
    isMuted = !isMuted;
    muteBtn.classList.toggle('is-muted');
    clearInterval(volumeInterval);
    const targetVolume = isMuted ? 0 : 1;
    volumeInterval = setInterval(() => {
        if (introMusic.volume < targetVolume) { introMusic.volume = Math.min(introMusic.volume + 0.05, targetVolume); } 
        else { introMusic.volume = Math.max(introMusic.volume - 0.05, targetVolume); }
        if (introMusic.volume.toFixed(2) == targetVolume.toFixed(2)) clearInterval(volumeInterval);
    }, 50);
}

function startCinematic() {
    drawStars();
    const initAudio = () => { introMusic.play().catch(() => {}); document.removeEventListener('mousedown', initAudio); };
    document.addEventListener('mousedown', initAudio);

    const t1 = setTimeout(() => { 
        sky.style.top = "-100%"; 
        canvas.style.transform = "translateY(-50%)"; 
    }, 500);

    const t2 = setTimeout(() => {
        cinematicBg.style.top = "0";
        const t3 = setTimeout(() => {
            flash.classList.add('flash-animation');
            const t4 = setTimeout(finishIntro, 1500);
            activeTimeouts.push(t4);
        }, 12000);
        activeTimeouts.push(t3);
    }, 6000);

    activeTimeouts.push(t1, t2);
}

function startGame() {
    intro.style.display = 'none';
    document.getElementById('menu').style.display = 'block';
    introMusic.pause();
    introMusic.currentTime = 0;
    muteBtn.style.display = 'none';
}

window.onload = startCinematic;
