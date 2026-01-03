// App State
const state = {
    user: {
        name: 'Student',
        class: '',
        studyGoal: 2,
    },
    planner: [],
    stats: {
        tasksCompleted: 0,
        focusMinutes: 0,
        mood: 'Normal'
    }
};

const quotes = [
    { text: "Your stress levels are just a reminder that you're alive and that what you're doing matters.", author: "Unknown" },
    { text: "Take a deep breath. It's just a bad day, not a bad life.", author: "Unknown" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" }
];

// Navigation
function navigateTo(sectionId) {
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-item, .mobile-item');

    sections.forEach(s => {
        s.classList.remove('active');
        s.classList.add('hidden');
    });

    const activeSection = document.getElementById(sectionId);
    activeSection.classList.remove('hidden');
    setTimeout(() => activeSection.classList.add('active'), 10);

    navItems.forEach(item => {
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Specific module inits if needed
    if (sectionId === 'planner') initPlanner();
    if (sectionId === 'stress') initStress();
    if (sectionId === 'timer') initTimer();
    if (sectionId === 'profile') initProfile();
    if (sectionId === 'progress') initProgress();
}

// Global UI Updates
function updateStatsUI() {
    document.getElementById('stat-tasks-done').textContent = state.stats.tasksCompleted;
    document.getElementById('stat-focus-time').textContent = state.stats.focusMinutes + 'm';
    document.getElementById('stat-mood').textContent = state.stats.mood;
    document.getElementById('user-display-name').textContent = state.user.name;
}

function setRandomQuote() {
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    document.getElementById('daily-quote').textContent = `"${quote.text}"`;
    document.getElementById('quote-author').textContent = `- ${quote.author}`;
}

// Initializers
document.addEventListener('DOMContentLoaded', () => {
    // Nav Click Handlers
    document.querySelectorAll('.nav-item, .mobile-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            navigateTo(section);
        });
    });

    setRandomQuote();
    setInterval(setRandomQuote, 30000); // Change quote every 30s

    // Load state from localStorage if exists
    const savedState = localStorage.getItem('academy-stress-state');
    if (savedState) {
        Object.assign(state, JSON.parse(savedState));
    }
    updateStatsUI();
});

// Helper for saving
function saveData() {
    localStorage.setItem('academy-stress-state', JSON.stringify(state));
    updateStatsUI();
}

// Module: Profile
function initProfile() {
    document.getElementById('profile-name').value = state.user.name;
    document.getElementById('profile-class').value = state.user.class;
    document.getElementById('profile-goal').value = state.user.studyGoal;
}

function saveProfile() {
    state.user.name = document.getElementById('profile-name').value || 'Student';
    state.user.class = document.getElementById('profile-class').value;
    state.user.studyGoal = document.getElementById('profile-goal').value;
    saveData();
    alert('Profile saved!');
    navigateTo('home');
}

// Module: Planner
function initPlanner() {
    renderTasks();
}

function addTask() {
    const input = document.getElementById('task-input');
    const priority = document.getElementById('task-priority');
    if (!input.value) return;

    const task = {
        id: Date.now(),
        text: input.value,
        priority: priority.value,
        completed: false
    };

    state.planner.push(task);
    input.value = '';
    renderTasks();
    saveData();
}

function toggleTask(id) {
    const task = state.planner.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        state.stats.tasksCompleted += task.completed ? 1 : -1;
        renderTasks();
        saveData();
    }
}

function deleteTask(id) {
    state.planner = state.planner.filter(t => t.id !== id);
    renderTasks();
    saveData();
}

function renderTasks() {
    const list = document.getElementById('planner-list');
    list.innerHTML = '';

    state.planner.forEach(task => {
        const div = document.createElement('div');
        div.className = `task-card priority-${task.priority} ${task.completed ? 'completed' : ''}`;
        div.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">
            <span class="task-text">${task.text}</span>
            <div class="task-actions">
                <button onclick="deleteTask(${task.id})" class="btn-icon"><i class="fas fa-trash"></i></button>
            </div>
        `;
        list.appendChild(div);
    });
}

// Module: Timer
let timerInterval;
let timeLeft = 25 * 60;
let isRunning = false;
let isBreak = false;

function initTimer() {
    updateTimerDisplay();
}

function toggleTimer() {
    if (isRunning) {
        clearInterval(timerInterval);
        document.getElementById('timer-toggle').textContent = 'Start';
        isRunning = false;
    } else {
        isRunning = true;
        document.getElementById('timer-toggle').textContent = 'Pause';
        timerInterval = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                finishSession();
            }
            updateTimerDisplay();
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    isBreak = false;
    timeLeft = 25 * 60;
    document.getElementById('timer-toggle').textContent = 'Start';
    document.getElementById('timer-status').textContent = 'Ready to Focus?';
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const display = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    document.getElementById('time-left').textContent = display;

    const circle = document.querySelector('.progress-ring__circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (timeLeft / (isBreak ? 5 * 60 : 25 * 60)) * circumference;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = offset;
}

function finishSession() {
    if (!isBreak) {
        state.stats.focusMinutes += 25;
        state.stats.sessionCount = (state.stats.sessionCount || 0) + 1;
        document.getElementById('session-count').textContent = state.stats.sessionCount;
        alert('Focus session complete! Take a 5-minute break.');
        isBreak = true;
        timeLeft = 5 * 60;
        document.getElementById('timer-status').textContent = 'Break Time!';
    } else {
        alert('Break ended! Ready to focus again?');
        isBreak = false;
        timeLeft = 25 * 60;
        document.getElementById('timer-status').textContent = 'Ready to Focus?';
    }
    isRunning = false;
    document.getElementById('timer-toggle').textContent = 'Start';
    saveData();
    updateTimerDisplay();
}

// Module: Stress Check
function initStress() {
    // Reset to mood selection
    document.getElementById('stress-content').innerHTML = `
        <div class="mood-selection">
            <h3>Select your current mood:</h3>
            <div class="mood-options">
                <button onclick="selectMood('Happy', '😊')" class="mood-btn"><span class="emoji">😊</span><br>Happy</button>
                <button onclick="selectMood('Neutral', '😐')" class="mood-btn"><span class="emoji">😐</span><br>Neutral</button>
                <button onclick="selectMood('Stressed', '😫')" class="mood-btn"><span class="emoji">😫</span><br>Stressed</button>
                <button onclick="selectMood('Overwhelmed', '🤯')" class="mood-btn"><span class="emoji">🤯</span><br>Overwhelmed</button>
                <button onclick="selectMood('Sad', '😢')" class="mood-btn"><span class="emoji">😢</span><br>Sad</button>
            </div>
        </div>
    `;
}

function selectMood(mood, emoji) {
    state.stats.mood = mood;
    saveData();

    let result = '';
    let suggestion = '';

    if (mood === 'Happy') {
        result = 'Low Stress';
        suggestion = 'You are doing great! Keep up the positive momentum. Maybe treat yourself to a small break?';
    } else if (mood === 'Neutral') {
        result = 'Moderate Stress';
        suggestion = 'You seem stable. Remember to stay hydrated and take short breaks between study sessions.';
    } else {
        result = 'High Stress';
        suggestion = 'It\'s okay to feel overwhelmed. Close your eyes, take 5 deep breaths, and focus on just one small task.';
    }

    document.getElementById('stress-content').innerHTML = `
        <div class="stress-result">
            <h3>Mood: ${emoji} ${mood}</h3>
            <h4>Result: ${result}</h4>
            <p>${suggestion}</p>
            <button onclick="initStress()" class="btn btn-secondary" style="margin-top: 1rem">Check Again</button>
        </div>
    `;
}

// Module: Progress
function initProgress() {
    const totalTasks = state.planner.length;
    const completedTasks = state.planner.filter(t => t.completed).length;
    const taskPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    document.getElementById('task-progress-bar').style.width = taskPercent + '%';
    document.getElementById('task-stat-text').textContent = `${completedTasks}/${totalTasks} Tasks Completed`;

    const focusGoalMins = (state.user.studyGoal || 4) * 60;
    const focusPercent = Math.min((state.stats.focusMinutes / focusGoalMins) * 100, 100);

    document.getElementById('focus-progress-text').textContent = Math.round(focusPercent) + '%';
    document.getElementById('focus-stat-text').textContent = `${(state.stats.focusMinutes / 60).toFixed(1)} / ${state.user.studyGoal} Hours Goal`;

    updatePerformanceSummary();
}

function updatePerformanceSummary() {
    const list = document.getElementById('performance-summary-list');
    const mood = state.stats.mood || 'Not tracked';
    const focus = state.stats.focusMinutes || 0;

    let insight = '';
    if (focus > 120) insight = "Excellent focus session! You're in the flow zone.";
    else if (focus > 0) insight = "Good start! Consistency is key to academic success.";
    else insight = "Ready to start? Use the focus timer to track your sessions!";

    list.innerHTML = `
        <p><strong>Current Mood:</strong> ${mood}</p>
        <p><strong>Total Focus Time:</strong> ${focus} minutes</p>
        <p><strong>Task Completion Rate:</strong> ${state.planner.length > 0 ? Math.round((state.planner.filter(t => t.completed).length / state.planner.length) * 100) : 0}%</p>
        <p style="margin-top: 1rem; color: var(--primary-color);"><strong>Insight:</strong> ${insight}</p>
    `;
}
