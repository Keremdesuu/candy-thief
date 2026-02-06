// ===== Game Configuration =====
const CONFIG = {
    candyTypes: [
        { image: 'candy_simple.png', clicks: 1, points: 1, name: 'Şeker' },
        { image: 'candy_lollipop.png', clicks: 3, points: 5, name: 'Lolipop' },
        { image: 'candy_chocolate.png', clicks: 5, points: 10, name: 'Çikolata' },
        { image: 'candy_cupcake.png', clicks: 7, points: 20, name: 'Cupcake' },
        { image: 'candy_cake.png', clicks: 10, points: 50, name: 'Pasta' }
    ],
    powerUps: [
        { emoji: '⚡', name: 'Hız', duration: 5000, effect: 'speed' },
        { emoji: '🛡️', name: 'Kalkan', duration: 3000, effect: 'shield' },
        { emoji: '❄️', name: 'Dondur', duration: 4000, effect: 'freeze' },
        { emoji: '✨', name: '2x Puan', duration: 6000, effect: 'double' }
    ],
    levels: [
        { lookAwayTime: 4000, lookTime: 2000, candyCount: 4, powerUpChance: 0.1 },
        { lookAwayTime: 3500, lookTime: 2200, candyCount: 5, powerUpChance: 0.12 },
        { lookAwayTime: 3000, lookTime: 2400, candyCount: 5, powerUpChance: 0.15 },
        { lookAwayTime: 2500, lookTime: 2600, candyCount: 6, powerUpChance: 0.18 },
        { lookAwayTime: 2000, lookTime: 2800, candyCount: 6, powerUpChance: 0.2 },
        { lookAwayTime: 1800, lookTime: 3000, candyCount: 7, powerUpChance: 0.22 },
        { lookAwayTime: 1500, lookTime: 3000, candyCount: 7, powerUpChance: 0.25 },
        { lookAwayTime: 1200, lookTime: 3200, candyCount: 8, powerUpChance: 0.3 }
    ],
    scorePerLevel: 100,
    warningTime: 500
};

// ===== Game State =====
let gameState = {
    score: 0,
    level: 1,
    combo: 1,
    maxCombo: 1,
    isLooking: false,
    isPaused: false,
    isGameOver: false,
    candies: [],
    activePowerUps: {},
    highScore: parseInt(localStorage.getItem('candyThiefHighScore')) || 0,
    lookTimer: null,
    warningTimer: null,
    candySpawnTimer: null,
    powerUpTimer: null,
    comboTimer: null
};

// ===== DOM Elements =====
const elements = {
    screens: {
        start: document.getElementById('start-screen'),
        howToPlay: document.getElementById('how-to-play-screen'),
        game: document.getElementById('game-screen'),
        pause: document.getElementById('pause-screen'),
        gameOver: document.getElementById('game-over-screen')
    },
    buttons: {
        start: document.getElementById('start-btn'),
        howToPlay: document.getElementById('how-to-play-btn'),
        back: document.getElementById('back-btn'),
        pause: document.getElementById('pause-btn'),
        resume: document.getElementById('resume-btn'),
        quit: document.getElementById('quit-btn'),
        retry: document.getElementById('retry-btn'),
        menu: document.getElementById('menu-btn')
    },
    game: {
        score: document.getElementById('score'),
        level: document.getElementById('level'),
        combo: document.getElementById('combo'),
        comboDisplay: document.getElementById('combo-display'),
        grandma: document.getElementById('grandma'),
        warningIndicator: document.getElementById('warning-indicator'),
        candyArea: document.getElementById('candy-area'),
        powerUpArea: document.getElementById('power-up-area'),
        powerUpBar: document.getElementById('power-up-bar')
    },
    gameOver: {
        finalScore: document.getElementById('final-score'),
        finalLevel: document.getElementById('final-level'),
        finalCombo: document.getElementById('final-combo'),
        highScore: document.getElementById('high-score')
    },
    levelUp: {
        popup: document.getElementById('level-up-popup'),
        display: document.getElementById('new-level-display')
    }
};

// ===== Screen Management =====
function showScreen(screenName) {
    // First, hide all screens
    Object.values(elements.screens).forEach(screen => {
        screen.classList.remove('active');
    });

    // For overlay screens (pause, gameOver), keep game screen visible underneath
    if (screenName === 'pause' || screenName === 'gameOver') {
        elements.screens.game.classList.add('active');
    }

    // Show the requested screen
    elements.screens[screenName].classList.add('active');
}

// ===== Game Initialization =====
function initGame() {
    resetGameState();
    showScreen('game');
    updateHUD();
    startGrandmaLoop();
    startCandySpawning();
    startPowerUpSpawning();
}

function resetGameState() {
    clearAllTimers();
    gameState = {
        score: 0, level: 1, combo: 1, maxCombo: 1,
        isLooking: false, isPaused: false, isGameOver: false,
        candies: [], activePowerUps: {},
        highScore: gameState.highScore,
        lookTimer: null, warningTimer: null, candySpawnTimer: null,
        powerUpTimer: null, comboTimer: null
    };
    elements.game.candyArea.innerHTML = '';
    elements.game.powerUpArea.innerHTML = '';
    elements.game.powerUpBar.innerHTML = '';
    elements.game.grandma.classList.remove('looking', 'looking-away');
    elements.game.warningIndicator.classList.remove('show');
    elements.game.comboDisplay.classList.remove('active');
}

function clearAllTimers() {
    clearTimeout(gameState.lookTimer);
    clearTimeout(gameState.warningTimer);
    clearTimeout(gameState.candySpawnTimer);
    clearTimeout(gameState.powerUpTimer);
    clearTimeout(gameState.comboTimer);
}

// ===== HUD Updates =====
function updateHUD() {
    elements.game.score.textContent = gameState.score;
    elements.game.level.textContent = gameState.level;
    elements.game.combo.textContent = gameState.combo;
    if (gameState.combo > 1) {
        elements.game.comboDisplay.classList.add('active');
    } else {
        elements.game.comboDisplay.classList.remove('active');
    }
}

// ===== Grandma Logic =====
function getCurrentLevel() {
    const idx = Math.min(gameState.level - 1, CONFIG.levels.length - 1);
    return CONFIG.levels[idx];
}

function startGrandmaLoop() {
    if (gameState.isPaused || gameState.isGameOver) return;
    grandmaLookAway();
}

function grandmaLookAway() {
    if (gameState.isPaused || gameState.isGameOver) return;
    gameState.isLooking = false;
    elements.game.grandma.classList.add('looking-away');
    elements.game.grandma.classList.remove('looking');
    elements.game.warningIndicator.classList.remove('show');

    const levelConfig = getCurrentLevel();
    const variation = Math.random() * 1000 - 500;
    const lookAwayDuration = Math.max(800, levelConfig.lookAwayTime + variation);

    // Warning before looking
    const warningDuration = lookAwayDuration - CONFIG.warningTime;
    if (warningDuration > 0) {
        gameState.warningTimer = setTimeout(() => {
            if (!gameState.isPaused && !gameState.isGameOver && !gameState.activePowerUps.freeze) {
                elements.game.warningIndicator.classList.add('show');
            }
        }, warningDuration);
    }

    gameState.lookTimer = setTimeout(() => {
        if (!gameState.activePowerUps.freeze) {
            grandmaLook();
        } else {
            grandmaLookAway();
        }
    }, lookAwayDuration);
}

function grandmaLook() {
    if (gameState.isPaused || gameState.isGameOver) return;
    gameState.isLooking = true;
    elements.game.grandma.classList.remove('looking-away');
    elements.game.grandma.classList.add('looking');
    elements.game.warningIndicator.classList.remove('show');

    const levelConfig = getCurrentLevel();
    const variation = Math.random() * 500 - 250;
    const lookDuration = Math.max(500, levelConfig.lookTime + variation);

    gameState.lookTimer = setTimeout(grandmaLookAway, lookDuration);
}

// ===== Candy System =====
function spawnCandy() {
    if (gameState.isPaused || gameState.isGameOver) return;
    const levelConfig = getCurrentLevel();
    if (gameState.candies.length >= levelConfig.candyCount) return;

    // Choose candy type based on level
    const availableTypes = CONFIG.candyTypes.filter((_, i) => i <= Math.min(gameState.level, CONFIG.candyTypes.length - 1));
    const weights = availableTypes.map((_, i) => Math.pow(0.6, i));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let candyType = availableTypes[0];
    for (let i = 0; i < availableTypes.length; i++) {
        random -= weights[i];
        if (random <= 0) { candyType = availableTypes[i]; break; }
    }

    const candy = createCandyElement(candyType);
    gameState.candies.push(candy);
    elements.game.candyArea.appendChild(candy.element);
}

function createCandyElement(candyType) {
    const areaRect = elements.game.candyArea.getBoundingClientRect();
    const x = Math.random() * (areaRect.width - 60);
    const y = Math.random() * (areaRect.height - 60);

    const el = document.createElement('div');
    el.className = 'candy';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.innerHTML = `<img src="${candyType.image}" alt="${candyType.name}" class="candy-img"><div class="candy-progress"><div class="candy-progress-fill" style="width: 0%"></div></div>`;

    const candyData = {
        element: el, type: candyType,
        clicksRemaining: candyType.clicks,
        totalClicks: candyType.clicks
    };

    el.addEventListener('click', (e) => handleCandyClick(e, candyData));
    el.addEventListener('touchstart', (e) => { e.preventDefault(); handleCandyClick(e, candyData); }, { passive: false });

    return candyData;
}

function handleCandyClick(e, candyData) {
    if (gameState.isPaused || gameState.isGameOver) return;

    // Check if caught
    if (gameState.isLooking && !gameState.activePowerUps.shield) {
        gameOver();
        return;
    }

    // Process click
    const clickPower = gameState.activePowerUps.speed ? 2 : 1;
    candyData.clicksRemaining -= clickPower;

    // Update progress bar
    const progress = ((candyData.totalClicks - candyData.clicksRemaining) / candyData.totalClicks) * 100;
    candyData.element.querySelector('.candy-progress-fill').style.width = Math.min(100, progress) + '%';

    // Show click feedback
    showClickFeedback(candyData.element, candyData.clicksRemaining > 0 ? `${candyData.clicksRemaining}` : '+' + getPoints(candyData.type.points));
    candyData.element.classList.add('eating');
    setTimeout(() => candyData.element.classList.remove('eating'), 150);

    // Check if consumed
    if (candyData.clicksRemaining <= 0) {
        consumeCandy(candyData);
    }
}

function getPoints(basePoints) {
    let points = basePoints * gameState.combo;
    if (gameState.activePowerUps.double) points *= 2;
    return points;
}

function consumeCandy(candyData) {
    const points = getPoints(candyData.type.points);
    gameState.score += points;
    gameState.combo++;
    if (gameState.combo > gameState.maxCombo) gameState.maxCombo = gameState.combo;

    // Reset combo timer
    clearTimeout(gameState.comboTimer);
    gameState.comboTimer = setTimeout(() => { gameState.combo = 1; updateHUD(); }, 2000);

    candyData.element.classList.add('consumed');
    setTimeout(() => {
        candyData.element.remove();
        gameState.candies = gameState.candies.filter(c => c !== candyData);
    }, 300);

    updateHUD();
    checkLevelUp();
}

function showClickFeedback(element, text) {
    const feedback = document.createElement('div');
    feedback.className = 'click-feedback';
    feedback.textContent = text;
    const rect = element.getBoundingClientRect();
    const areaRect = elements.game.candyArea.getBoundingClientRect();
    feedback.style.left = (rect.left - areaRect.left + rect.width / 2) + 'px';
    feedback.style.top = (rect.top - areaRect.top) + 'px';
    elements.game.candyArea.appendChild(feedback);
    setTimeout(() => feedback.remove(), 500);
}

function startCandySpawning() {
    if (gameState.isPaused || gameState.isGameOver) return;
    spawnCandy();
    const interval = 1500 - gameState.level * 100;
    gameState.candySpawnTimer = setTimeout(startCandySpawning, Math.max(500, interval));
}

// ===== Power-Up System =====
function startPowerUpSpawning() {
    if (gameState.isPaused || gameState.isGameOver) return;
    const levelConfig = getCurrentLevel();
    if (Math.random() < levelConfig.powerUpChance) spawnPowerUp();
    gameState.powerUpTimer = setTimeout(startPowerUpSpawning, 5000 + Math.random() * 5000);
}

function spawnPowerUp() {
    const powerUpType = CONFIG.powerUps[Math.floor(Math.random() * CONFIG.powerUps.length)];
    const areaRect = elements.game.powerUpArea.getBoundingClientRect();
    const x = Math.random() * (areaRect.width - 50);
    const y = Math.random() * (areaRect.height - 50);

    const el = document.createElement('div');
    el.className = 'power-up';
    el.textContent = powerUpType.emoji;
    el.style.left = x + 'px';
    el.style.top = y + 'px';

    const collect = (e) => { e.preventDefault(); collectPowerUp(powerUpType, el); };
    el.addEventListener('click', collect);
    el.addEventListener('touchstart', collect, { passive: false });

    elements.game.powerUpArea.appendChild(el);
    setTimeout(() => el.remove(), 4000);
}

function collectPowerUp(powerUpType, el) {
    el.remove();
    activatePowerUp(powerUpType);
}

function activatePowerUp(powerUpType) {
    gameState.activePowerUps[powerUpType.effect] = true;
    updatePowerUpBar();
    if (powerUpType.effect === 'freeze') {
        elements.game.grandmaStatus.textContent = '❄️';
    }
    setTimeout(() => {
        delete gameState.activePowerUps[powerUpType.effect];
        updatePowerUpBar();
    }, powerUpType.duration);
}

function updatePowerUpBar() {
    elements.game.powerUpBar.innerHTML = '';
    for (const effect in gameState.activePowerUps) {
        const pu = CONFIG.powerUps.find(p => p.effect === effect);
        if (pu) {
            const el = document.createElement('div');
            el.className = 'power-up-active';
            el.innerHTML = `${pu.emoji} ${pu.name}`;
            elements.game.powerUpBar.appendChild(el);
        }
    }
}

// ===== Level System =====
function checkLevelUp() {
    const newLevel = Math.floor(gameState.score / CONFIG.scorePerLevel) + 1;
    if (newLevel > gameState.level) {
        gameState.level = newLevel;
        showLevelUpPopup();
        updateHUD();
    }
}

function showLevelUpPopup() {
    elements.levelUp.display.textContent = gameState.level;
    elements.levelUp.popup.classList.add('show');
    setTimeout(() => elements.levelUp.popup.classList.remove('show'), 1500);
}

// ===== Game Over =====
function gameOver() {
    gameState.isGameOver = true;
    clearAllTimers();

    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('candyThiefHighScore', gameState.highScore);
    }

    elements.gameOver.finalScore.textContent = gameState.score;
    elements.gameOver.finalLevel.textContent = gameState.level;
    elements.gameOver.finalCombo.textContent = gameState.maxCombo;
    elements.gameOver.highScore.textContent = gameState.highScore;

    setTimeout(() => showScreen('gameOver'), 500);
}

// ===== Pause System =====
function pauseGame() {
    gameState.isPaused = true;
    showScreen('pause');
}

function resumeGame() {
    gameState.isPaused = false;
    showScreen('game');
    startGrandmaLoop();
    startCandySpawning();
    startPowerUpSpawning();
}

// ===== Event Listeners =====
elements.buttons.start.addEventListener('click', initGame);
elements.buttons.howToPlay.addEventListener('click', () => showScreen('howToPlay'));
elements.buttons.back.addEventListener('click', () => showScreen('start'));
elements.buttons.pause.addEventListener('click', pauseGame);
elements.buttons.resume.addEventListener('click', resumeGame);
elements.buttons.quit.addEventListener('click', () => { clearAllTimers(); showScreen('start'); });
elements.buttons.retry.addEventListener('click', initGame);
elements.buttons.menu.addEventListener('click', () => showScreen('start'));

// Prevent context menu on long press
document.addEventListener('contextmenu', e => e.preventDefault());
