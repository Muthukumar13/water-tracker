// Constants
const DEFAULT_GOAL = 2000; // ml
const REMINDER_INTERVAL = 60 * 60 * 1000; // 1 hour in ms
const QUOTES = [
    "Water is the driving force of all nature.",
    "Stay hydrated, stay happy!",
    "Drink water like your life depends on it (it does).",
    "Hydration is key to concentration.",
    "Your brain is 73% water. Keep it filled!",
    "Water: The original energy drink.",
    "Don't wait until you're thirsty to drink.",
    "Clear skin starts with water.",
    "Water flushes out toxins. Drink up!",
    "A hydrated body is a happy body."
];

// State
let state = {
    currentIntake: 0,
    dailyGoal: DEFAULT_GOAL,
    lastDrinkTime: Date.now(),
    remindersEnabled: false
};

// DOM Elements
const waterFill = document.getElementById('waterFill');
const currentIntakeDisplay = document.getElementById('currentIntake');
const dailyGoalDisplay = document.getElementById('dailyGoal');
const dateDisplay = document.getElementById('dateDisplay');
const mouthHappy = document.getElementById('mouthHappy');
const mouthTired = document.getElementById('mouthTired');
const sweatDrop = document.getElementById('sweatDrop');
const quoteText = document.getElementById('quoteText');
const reminderToggle = document.getElementById('reminderToggle');

// Initialization
function init() {
    loadState();
    updateUI();
    setupDate();
    setupReminders();
    
    // Check for day reset
    const lastDate = localStorage.getItem('waterTrackerDate');
    const today = new Date().toDateString();
    if (lastDate !== today) {
        resetDay();
    }
    localStorage.setItem('waterTrackerDate', today);
}

// State Management
function loadState() {
    const savedState = localStorage.getItem('waterTrackerState');
    if (savedState) {
        state = JSON.parse(savedState);
    }
    // Sync checkbox
    reminderToggle.checked = state.remindersEnabled;
}

function saveState() {
    localStorage.setItem('waterTrackerState', JSON.stringify(state));
}

function addWater(amount) {
    state.currentIntake += amount;
    state.lastDrinkTime = Date.now();
    saveState();
    updateUI();
    showRandomQuote();
    checkGoalReached();
}

function resetDay() {
    state.currentIntake = 0;
    state.lastDrinkTime = Date.now();
    saveState();
    updateUI();
}

// UI Updates
function updateUI() {
    // Update text
    currentIntakeDisplay.textContent = state.currentIntake;
    dailyGoalDisplay.textContent = state.dailyGoal;

    // Update Water Fill Height
    // Cap visual fill at 100% but allow number to go higher
    const percentage = Math.min((state.currentIntake / state.dailyGoal) * 100, 100);
    waterFill.style.height = `${percentage}%`;

    // Update Character
    updateCharacter(percentage);
}

function updateCharacter(percentage) {
    // Logic: 
    // < 30% : Tired (Straight mouth, sweat drop)
    // >= 30% && < 80% : Neutral/Okay (Straight mouth, no sweat)
    // >= 80% : Happy (Smile, no sweat)

    if (percentage >= 80) {
        mouthHappy.style.display = 'block';
        mouthTired.style.display = 'none';
        sweatDrop.style.display = 'none';
    } else if (percentage >= 30) {
        mouthHappy.style.display = 'none';
        mouthTired.style.display = 'block';
        sweatDrop.style.display = 'none';
    } else {
        mouthHappy.style.display = 'none';
        mouthTired.style.display = 'block';
        sweatDrop.style.display = 'block';
    }
}

function setupDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
}

function showRandomQuote() {
    const randomIndex = Math.floor(Math.random() * QUOTES.length);
    quoteText.textContent = QUOTES[randomIndex];
}

function checkGoalReached() {
    if (state.currentIntake >= state.dailyGoal && state.currentIntake - 250 < state.dailyGoal) {
        // Just crossed the threshold
        alert("🎉 Goal Reached! Great job staying hydrated!");
    }
}

// Reminders
function setupReminders() {
    reminderToggle.addEventListener('change', (e) => {
        state.remindersEnabled = e.target.checked;
        saveState();
        
        if (state.remindersEnabled) {
            requestNotificationPermission();
        }
    });

    // Check every minute
    setInterval(checkReminder, 60000);
}

function requestNotificationPermission() {
    if (!("Notification" in window)) {
        alert("This browser does not support desktop notification");
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission();
    }
}

function checkReminder() {
    if (!state.remindersEnabled) return;
    if (Notification.permission !== "granted") return;

    const timeSinceLastDrink = Date.now() - state.lastDrinkTime;
    
    // If it's been more than interval and we haven't reached goal
    if (timeSinceLastDrink > REMINDER_INTERVAL && state.currentIntake < state.dailyGoal) {
        new Notification("Time to drink water!", {
            body: "Your body needs hydration. Take a sip!",
            icon: "https://cdn-icons-png.flaticon.com/512/3105/3105807.png" // Generic water icon
        });
    }
}

// Start
init();
