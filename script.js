// State
let currentCourseIndex = 0;
let currentLessonIndex = 0;
let currentTextIndex = 0;
let textToType = "";
let charIndex = 0;
let errors = 0;
let typedChars = 0;
let timer = 0;
let interval = null;
let isTestStarted = false;
let timerMode = "up"; // 'up' or 'down'
let timeLimit = 60;
let errorMap = {}; // { 'expectedKey': {'typedKey': count} }

// DOM
const courseList = document.getElementById('course-list');
const textDisplay = document.getElementById('text-display');
const timerEl = document.getElementById('timer');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const errorsEl = document.getElementById('errors');
const bestWpmEl = document.getElementById('best-wpm');
const currentLessonName = document.getElementById('current-lesson-name');
const resultModal = document.getElementById('result-modal');
const errorList = document.getElementById('error-list');

// Keyboard Layout
const keyboardLayout = [
    ['q','w','e','r','t','y','u','i','o','p'],
    ['a','s','d','f','g','h','j','k','l'],
    ['z','x','c','v','b','n','m'],
    [' ']
];

function renderKeyboard() {
    const kb = document.getElementById('keyboard');
    kb.innerHTML = '';
    keyboardLayout.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'keyboard-row';
        row.forEach(key => {
            const keyDiv = document.createElement('div');
            keyDiv.className = 'key' + (key === ' ' ? ' space' : '');
            keyDiv.textContent = key === ' ' ? 'Space' : key;
            keyDiv.id = `key-${key}`;
            rowDiv.appendChild(keyDiv);
        });
        kb.appendChild(rowDiv);
    });
}

function renderSidebar() {
    courseList.innerHTML = '';
    let completedCount = 0;
    let totalLessons = 0;

    courses.forEach((course, cIndex) => {
        const courseDiv = document.createElement('div');
        courseDiv.className = 'course-item';
        
        const courseTitle = document.createElement('div');
        courseTitle.className = 'course-title';
        courseTitle.innerHTML = `<span>📁</span> ${course.title}`;
        courseDiv.appendChild(courseTitle);

        const lessonUl = document.createElement('ul');
        lessonUl.className = 'lesson-list';

        course.lessons.forEach((lesson, lIndex) => {
            totalLessons++;
            const lessonLi = document.createElement('li');
            lessonLi.className = 'lesson-item';
            
            // Check if completed in localStorage
            const progressKey = `p-${cIndex}-${lIndex}`;
            if(localStorage.getItem(progressKey)) {
                lessonLi.classList.add('completed');
                completedCount++;
            }
            
            // Best Score
            const bestKey = `best-${cIndex}-${lIndex}`;
            const bestScore = localStorage.getItem(bestKey) || '-';

            lessonLi.innerHTML = `<span>${lesson.name}</span> <span style="font-size:10px; color:#38bdf8">${bestScore} WPM</span>`;
            
            lessonLi.onclick = () => loadLesson(cIndex, lIndex);
            lessonUl.appendChild(lessonLi);
        });

        courseDiv.appendChild(lessonUl);
        courseList.appendChild(courseDiv);
    });

    // Update Progress
    const progressPercent = Math.round((completedCount / totalLessons) * 100);
    document.getElementById('overall-progress').style.width = `${progressPercent}%`;
    document.getElementById('progress-text').textContent = `${progressPercent}% Completed`;
}

function loadLesson(cIndex, lIndex) {
    currentCourseIndex = cIndex;
    currentLessonIndex = lIndex;
    
    // Randomly pick a text from the lesson's array to ensure variety on multiple attempts
    const lessonTexts = courses[cIndex].lessons[lIndex].texts;
    currentTextIndex = Math.floor(Math.random() * lessonTexts.length);
    textToType = lessonTexts[currentTextIndex];

    charIndex = 0; errors = 0; typedChars = 0; timer = 0; isTestStarted = false; errorMap = {};
    clearInterval(interval);
    
    currentLessonName.textContent = courses[cIndex].lessons[lIndex].name;
    timerEl.textContent = timerMode === 'down' ? `${timeLimit}s` : '0s';
    wpmEl.textContent = '0';
    accuracyEl.textContent = '100%';
    errorsEl.textContent = '0';

    // Load Best WPM
    const bestKey = `best-${cIndex}-${lIndex}`;
    bestWpmEl.textContent = localStorage.getItem(bestKey) || '-';

    textDisplay.innerHTML = textToType.split('').map(char => `<span class="char">${char}</span>`).join('');
    if(document.querySelectorAll('.char')[0]) document.querySelectorAll('.char')[0].classList.add('current');
    
    // Active lesson in sidebar
    document.querySelectorAll('.lesson-item').forEach(el => el.classList.remove('active'));
    // This is a bit hacky to select the right one, better to re-render or match indices
    const allLessons = document.querySelectorAll('.lesson-item');
    let index = 0;
    for(let i=0; i<cIndex; i++) index += courses[i].lessons.length;
    index += lIndex;
    if(allLessons[index]) allLessons[index].classList.add('active');

    textDisplay.focus();
}

document.addEventListener('keydown', (e) => {
    if(resultModal.style.display === 'flex') return;
    const key = e.key;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    // Start timer on first valid keypress
    if (!isTestStarted && key.length === 1) {
        isTestStarted = true;
        startTimer();
    }

    if (key === 'Backspace') {
        if (charIndex > 0) {
            charIndex--;
            const chars = document.querySelectorAll('.char');
            if(chars[charIndex].classList.contains('incorrect')) errors--;
            chars[charIndex].classList.remove('correct', 'incorrect', 'current');
            if(chars[charIndex+1]) chars[charIndex+1].classList.remove('current');
            chars[charIndex].classList.add('current');
            updateStats();
        }
        e.preventDefault();
        return;
    }

    if (key.length !== 1) return;

    const expectedChar = textToType[charIndex];
    const charSpan = document.querySelectorAll('.char')[charIndex];
    typedChars++;

    if (key === expectedChar) {
        charSpan.classList.add('correct');
    } else {
        charSpan.classList.add('incorrect');
        errors++;
        
        // Error Mapping
        if(!errorMap[expectedChar]) errorMap[expectedChar] = {};
        errorMap[expectedChar][key] = (errorMap[expectedChar][key] || 0) + 1;
    }
    
    charSpan.classList.remove('current');
    if(charIndex + 1 < textToType.length) {
        document.querySelectorAll('.char')[charIndex + 1].classList.add('current');
    }
    
    // Highlight Keyboard
    const keyEl = document.getElementById(`key-${key.toLowerCase()}`);
    if(keyEl) {
        keyEl.classList.add('active');
        setTimeout(() => keyEl.classList.remove('active'), 100);
    }

    charIndex++;
    updateStats();

    if (charIndex === textToType.length) {
        endTest(true);
    }
    e.preventDefault();
});

function startTimer() {
    if(timerMode === 'up') {
        interval = setInterval(() => {
            timer++;
            timerEl.textContent = `${timer}s`;
            updateStats();
        }, 1000);
    } else {
        timer = timeLimit;
        timerEl.textContent = `${timer}s`;
        interval = setInterval(() => {
            timer--;
            timerEl.textContent = `${timer}s`;
            if(timer <= 0) endTest(false); // Time up
        }, 1000);
    }
}

function updateStats() {
    const correctChars = charIndex - errors;
    const minutes = (timerMode === 'up' ? timer : (timeLimit - timer)) / 60;
    const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    wpmEl.textContent = wpm > 0 ? wpm : 0;
    errorsEl.textContent = errors;
    const accuracy = typedChars > 0 ? Math.max(0, Math.round((correctChars / typedChars) * 100)) : 100;
    accuracyEl.textContent = `${accuracy}%`;
}

function endTest(isCompleted) {
    clearInterval(interval);
    const correctChars = charIndex - errors;
    const timeTaken = timerMode === 'up' ? timer : (timeLimit - timer);
    const finalWpm = timeTaken > 0 ? Math.round((correctChars / 5) / (timeTaken / 60)) : 0;
    const finalAccuracy = typedChars > 0 ? Math.max(0, Math.round((correctChars / typedChars) * 100)) : 100;

    document.getElementById('final-wpm').textContent = finalWpm;
    document.getElementById('final-accuracy').textContent = `${finalAccuracy}%`;

    // Save Best Score & Mark Complete
    if(isCompleted || finalWpm > 0) {
        const progressKey = `p-${currentCourseIndex}-${currentLessonIndex}`;
        localStorage.setItem(progressKey, 'completed');

        const bestKey = `best-${currentCourseIndex}-${currentLessonIndex}`;
        const prevBest = parseInt(localStorage.getItem(bestKey)) || 0;
        if(finalWpm > prevBest) localStorage.setItem(bestKey, finalWpm);
    }

    // Render Error Analysis
    errorList.innerHTML = '';
    let hasErrors = false;
    for(const expected in errorMap) {
        for(const typed in errorMap[expected]) {
            hasErrors = true;
            const li = document.createElement('li');
            li.innerHTML = `<span class="error-key">${typed}</span> instead of <span class="correct-key">${expected == ' ' ? 'Space' : expected}</span> (${errorMap[expected][typed]}x)`;
            errorList.appendChild(li);
        }
    }
    if(!hasErrors) {
        errorList.innerHTML = '<li style="grid-column: span 2; text-align: center; color: #4ade80;">Perfect! No mistakes made.</li>';
    }

    document.getElementById('result-title').textContent = isCompleted ? "Lesson Completed!" : "Time's Up!";
    resultModal.style.display = 'flex';
    renderSidebar(); // Update sidebar ticks
}

function retryTest() {
    resultModal.style.display = 'none';
    loadLesson(currentCourseIndex, currentLessonIndex);
}

function nextLesson() {
    resultModal.style.display = 'none';
    let nextC = currentCourseIndex;
    let nextL = currentLessonIndex + 1;
    
    if(nextL >= courses[nextC].lessons.length) {
        nextC++;
        nextL = 0;
        if(nextC >= courses.length) {
            alert("Congratulations! You have completed all courses.");
            return;
        }
    }
    loadLesson(nextC, nextL);
}

// Timer Mode Controls
document.getElementById('mode-up').addEventListener('click', () => {
    timerMode = 'up'; timeLimit = 0;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('mode-up').classList.add('active');
    loadLesson(currentCourseIndex, currentLessonIndex);
});
document.getElementById('mode-down').addEventListener('click', () => {
    timerMode = 'down'; timeLimit = 60;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('mode-down').classList.add('active');
    loadLesson(currentCourseIndex, currentLessonIndex);
});
document.getElementById('mode-down-3').addEventListener('click', () => {
    timerMode = 'down'; timeLimit = 180;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('mode-down-3').classList.add('active');
    loadLesson(currentCourseIndex, currentLessonIndex);
});

// Init
renderKeyboard();
renderSidebar();
loadLesson(0, 0);
