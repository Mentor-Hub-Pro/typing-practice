// DOM Elements
const textDisplay = document.getElementById('text-display');
const caret = document.getElementById('caret');
const timerElement = document.getElementById('timer');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const keyboardElement = document.getElementById('keyboard');
const heatmapKeyboard = document.getElementById('heatmap-keyboard');
const sectionSelector = document.getElementById('section-selector');
const resultModal = document.getElementById('result-modal');
const historyModal = document.getElementById('history-modal');
const historyList = document.getElementById('history-list');
const soundBtn = document.getElementById('sound-btn');
const blindBtn = document.getElementById('blind-btn');

// State
let currentSection = 'basic';
let currentTestIndex = 0;
let textToType = "";
let charIndex = 0;
let errors = 0;
let timer = 0;
let interval = null;
let isTestStarted = false;
let typedChars = 0;
let soundOn = true;
let blindMode = false;
let wpmHistory = [];
let errorMap = {}; // For Heatmap

// Audio
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(frequency, duration, type = 'sine') {
    if (!soundOn) return;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode); gainNode.connect(audioCtx.destination);
    oscillator.type = type; oscillator.frequency.value = frequency;
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    oscillator.start(audioCtx.currentTime); oscillator.stop(audioCtx.currentTime + duration);
}

// Keyboard Layout
const keyboardLayout = [
    [ {key: 'q', finger: 'l-pinky'}, {key: 'w', finger: 'l-ring'}, {key: 'e', finger: 'l-middle'}, {key: 'r', finger: 'l-index'}, {key: 't', finger: 'l-index'}, {key: 'y', finger: 'r-index'}, {key: 'u', finger: 'r-index'}, {key: 'i', finger: 'r-middle'}, {key: 'o', finger: 'r-ring'}, {key: 'p', finger: 'r-pinky'} ],
    [ {key: 'a', finger: 'l-pinky'}, {key: 's', finger: 'l-ring'}, {key: 'd', finger: 'l-middle'}, {key: 'f', finger: 'l-index'}, {key: 'g', finger: 'l-index'}, {key: 'h', finger: 'r-index'}, {key: 'j', finger: 'r-index'}, {key: 'k', finger: 'r-middle'}, {key: 'l', finger: 'r-ring'} ],
    [ {key: 'z', finger: 'l-pinky'}, {key: 'x', finger: 'l-ring'}, {key: 'c', finger: 'l-middle'}, {key: 'v', finger: 'l-index'}, {key: 'b', finger: 'l-index'}, {key: 'n', finger: 'r-index'}, {key: 'm', finger: 'r-index'} ],
    [ {key: ' ', finger: 'space', display: 'Space', width: '300px'} ]
];

function renderKeyboard(targetElement, isHeatmap = false) {
    targetElement.innerHTML = '';
    keyboardLayout.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'keyboard-row';
        row.forEach(item => {
            const keyDiv = document.createElement('div');
            keyDiv.className = `key ${item.finger}`;
            if (item.width) keyDiv.style.width = item.width;
            keyDiv.textContent = item.display || item.key;
            keyDiv.id = `${isHeatmap ? 'heat-' : ''}key-${item.key}`;
            rowDiv.appendChild(keyDiv);
        });
        targetElement.appendChild(rowDiv);
    });
}

// Load Test
function loadTest() {
    const tests = typingTests[currentSection];
    textToType = tests[currentTestIndex % tests.length]; // Loop through tests
    
    charIndex = 0; errors = 0; timer = 0; typedChars = 0; isTestStarted = false; wpmHistory = []; errorMap = {};
    clearInterval(interval);
    
    timerElement.textContent = '0s'; wpmElement.textContent = '0'; accuracyElement.textContent = '100%';
    
    textDisplay.innerHTML = `<div id="caret"></div>` + textToType.split('').map(char => `<span class="char">${char}</span>`).join('');
    updateCaretPosition();
    textDisplay.focus();
    
    if (window.wpmChart) window.wpmChart.destroy();
    initGraph();
}

// Caret Position
function updateCaretPosition() {
    const chars = document.querySelectorAll('.char');
    const displayRect = textDisplay.getBoundingClientRect();
    
    if (charIndex < chars.length) {
        const charRect = chars[charIndex].getBoundingClientRect();
        const newCaret = document.getElementById('caret');
        newCaret.style.left = `${charRect.left - displayRect.left}px`;
        newCaret.style.top = `${charRect.top - displayRect.top}px`;
        newCaret.classList.add('active');
    } else {
        document.getElementById('caret').classList.remove('active');
    }
}

// Graph
function initGraph() {
    const ctx = document.getElementById('wpm-graph').getContext('2d');
    window.wpmChart = new Chart(ctx, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: '#38bdf8', backgroundColor: 'rgba(56, 189, 248, 0.2)', fill: true, tension: 0.4 }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { x: { display: false }, y: { display: false, beginAtZero: true } }, plugins: { legend: { display: false } } }
    });
}

// Typing Logic
document.addEventListener('keydown', (e) => {
    if (resultModal.style.display === 'flex') return;
    const key = e.key;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    if (key === 'Backspace') {
        if (charIndex > 0) {
            charIndex--;
            const chars = document.querySelectorAll('.char');
            if(chars[charIndex].classList.contains('incorrect')) errors--;
            chars[charIndex].classList.remove('correct', 'incorrect');
            updateCaretPosition();
            updateStats();
        }
        e.preventDefault(); return;
    }

    if (key.length !== 1) return;

    if (!isTestStarted) { isTestStarted = true; startTimer(); }

    const expectedChar = textToType[charIndex];
    const charSpan = document.querySelectorAll('.char')[charIndex];
    typedChars++;

    if (key === expectedChar) {
        charSpan.classList.add('correct');
        playSound(800, 0.05);
    } else {
        charSpan.classList.add('incorrect');
        errors++;
        errorMap[expectedChar.toLowerCase()] = (errorMap[expectedChar.toLowerCase()] || 0) + 1;
        playSound(150, 0.1, 'square');
    }
    
    highlightKey(key.toLowerCase());
    charIndex++;
    updateCaretPosition();
    updateStats();

    if (charIndex === textToType.length) endTest();
    e.preventDefault();
});

function highlightKey(key) {
    const keyElement = document.getElementById(`key-${key}`);
    if (keyElement) {
        keyElement.classList.add('active');
        setTimeout(() => keyElement.classList.remove('active'), 100);
    }
}

function startTimer() {
    interval = setInterval(() => {
        timer++;
        timerElement.textContent = `${timer}s`;
        updateStats();
        wpmHistory.push(parseInt(wpmElement.textContent));
        window.wpmChart.data.labels.push('');
        window.wpmChart.data.datasets[0].data = wpmHistory;
        window.wpmChart.update('none');
    }, 1000);
}

function updateStats() {
    const correctChars = charIndex - errors;
    const minutes = timer / 60;
    const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    wpmElement.textContent = wpm;
    const accuracy = typedChars > 0 ? Math.round((correctChars / typedChars) * 100) : 100;
    accuracyElement.textContent = `${accuracy}%`;
}

function endTest() {
    clearInterval(interval);
    const correctChars = charIndex - errors;
    const finalWpm = Math.round((correctChars / 5) / (timer / 60 || 1));
    const finalAccuracy = Math.round((correctChars / typedChars) * 100);
    
    document.getElementById('final-wpm').textContent = finalWpm || 0;
    document.getElementById('final-accuracy').textContent = `${finalAccuracy}%`;
    
    // Save to History
    let history = JSON.parse(localStorage.getItem('provakarHistory')) || [];
    history.unshift({ date: new Date().toLocaleString(), wpm: finalWpm, accuracy: finalAccuracy, section: currentSection });
    localStorage.setItem('provakarHistory', JSON.stringify(history));
    
    // Generate Heatmap
    renderKeyboard(heatmapKeyboard, true);
    const maxErrors = Math.max(...Object.values(errorMap), 1);
    for (const [key, count] of Object.entries(errorMap)) {
        const heatKey = document.getElementById(`heat-key-${key}`);
        if (heatKey) {
            const intensity = count / maxErrors;
            heatKey.style.backgroundColor = `rgba(255, 0, 0, ${0.3 + intensity * 0.7})`;
            heatKey.style.color = `white`;
        }
    }
    
    resultModal.style.display = 'flex';
}

function nextTest() {
    currentTestIndex++;
    closeModal();
    loadTest();
}

function closeModal() {
    resultModal.style.display = 'none';
}

// Section Change
document.querySelectorAll('.section-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.section-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentSection = btn.dataset.section;
        currentTestIndex = 0;
        loadTest();
    });
});

// Toggles
soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = `Sound: ${soundOn ? 'ON' : 'OFF'}`;
    soundBtn.classList.toggle('active', soundOn);
});

blindBtn.addEventListener('click', () => {
    blindMode = !blindMode;
    blindBtn.textContent = `Blind: ${blindMode ? 'ON' : 'OFF'}`;
    blindBtn.classList.toggle('active', blindMode);
    document.body.classList.toggle('blind-mode', blindMode);
});

// History View
document.getElementById('history-btn').addEventListener('click', () => {
    let history = JSON.parse(localStorage.getItem('provakarHistory')) || [];
    historyList.innerHTML = history.slice(0, 10).map(item => 
        `<li><span>${item.date}</span> <span>${item.section}</span> <span>${item.wpm} WPM</span> <span>${item.accuracy}%</span></li>`
    ).join('');
    historyModal.style.display = 'flex';
});

// Init
renderKeyboard(keyboardElement);
loadTest();
