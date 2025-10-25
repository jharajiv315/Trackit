// Main application logic for Trackit

// DOM Elements
const habitsContainer = document.getElementById('habits-container');
const emptyState = document.getElementById('empty-state');
const addHabitBtn = document.getElementById('add-habit-btn');
const addHabitModal = document.getElementById('add-habit-modal');
const closeModalBtn = document.querySelectorAll('.modal-close');
const addHabitForm = document.getElementById('add-habit-form');
const categoryFilter = document.getElementById('category-filter');
const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importFileInput = document.getElementById('import-file-input');

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load user data
    loadUserData();
    
    // Initialize UI
    initializeUI();
    
    // Load habits
    loadHabits();
    
    // Update stats
    updateStats();
    
    // Request notification permission
    requestNotificationPermission();
});

// Initialize UI elements
function initializeUI() {
    // Add event listeners
    if (addHabitBtn) {
        addHabitBtn.addEventListener('click', openAddHabitModal);
    }
    
    if (closeModalBtn) {
        closeModalBtn.forEach(btn => {
            btn.addEventListener('click', closeAllModals);
        });
    }
    
    if (addHabitForm) {
        addHabitForm.addEventListener('submit', handleAddHabit);
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => {
            loadHabits(categoryFilter.value);
        });
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }
    
    if (importBtn) {
        importBtn.addEventListener('click', () => {
            importFileInput.click();
        });
    }
    
    if (importFileInput) {
        importFileInput.addEventListener('change', handleImportData);
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// Load user data
function loadUserData() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Update UI with user data
    const usernameElements = document.querySelectorAll('.username');
    usernameElements.forEach(el => {
        el.textContent = user.username;
    });
    
    const emailElements = document.querySelectorAll('.user-email');
    emailElements.forEach(el => {
        el.textContent = user.email;
    });
}

// Load habits from localStorage
function loadHabits(filter = 'all') {
    const habits = getHabits();
    
    // Filter habits if needed
    const filteredHabits = filter === 'all' 
        ? habits 
        : habits.filter(habit => habit.category === filter);
    
    // Clear container
    if (habitsContainer) {
        habitsContainer.innerHTML = '';
    }
    
    // Show empty state if no habits
    if (filteredHabits.length === 0) {
        if (habitsContainer) habitsContainer.style.display = 'none';
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }
    
    if (habitsContainer) habitsContainer.style.display = 'grid';
    if (emptyState) emptyState.style.display = 'none';
    
    // Create habit cards
    filteredHabits.forEach(habit => {
        const habitCard = createHabitCard(habit);
        if (habitsContainer) habitsContainer.appendChild(habitCard);
    });
}

// Create a habit card element
function createHabitCard(habit) {
    const card = document.createElement('div');
    card.className = 'habit-card card-float glass-morphism';
    card.dataset.id = habit.id;
    
    // Calculate progress
    const today = new Date().toDateString();
    const isCompletedToday = habit.completedDates && habit.completedDates.includes(today);
    const streak = calculateStreak(habit);
    
    card.innerHTML = `
        <div class="habit-header">
            <div class="habit-info">
                <h3 class="habit-name">${habit.name}</h3>
                <div class="habit-category">${habit.category}</div>
            </div>
            <div class="habit-actions">
                <button class="btn-icon edit-habit" data-id="${habit.id}">✏️</button>
                <button class="btn-icon delete-habit" data-id="${habit.id}">🗑️</button>
            </div>
        </div>
        <div class="habit-body">
            <div class="habit-goal">${habit.goal}</div>
            <div class="habit-frequency">${habit.frequency}</div>
        </div>
        <div class="habit-footer">
            <div class="habit-progress">
                <div class="progress-circle ${isCompletedToday ? 'completed' : ''}" data-id="${habit.id}">
                    <svg width="60" height="60">
                        <circle cx="30" cy="30" r="25" stroke="#2a2d3a" stroke-width="5" fill="none"></circle>
                        <circle cx="30" cy="30" r="25" stroke="${habit.color}" stroke-width="5" fill="none"
                            stroke-dasharray="${calculateProgress(habit) * 157} 157"
                            stroke-dashoffset="0"
                            transform="rotate(-90 30 30)"></circle>
                    </svg>
                    <div class="progress-text">${Math.round(calculateProgress(habit) * 100)}%</div>
                </div>
            </div>
            <div class="habit-streak">
                <div class="streak-icon ${streak > 0 ? 'active' : ''}">🔥</div>
                <div class="streak-count">${streak} day${streak !== 1 ? 's' : ''}</div>
            </div>
            <button class="btn ${isCompletedToday ? 'btn-completed' : 'btn-complete'}" data-id="${habit.id}">
                ${isCompletedToday ? 'Completed ✓' : 'Mark Complete'}
            </button>
        </div>
    `;
    
    // Add event listeners
    const completeBtn = card.querySelector('.btn-complete, .btn-completed');
    completeBtn.addEventListener('click', () => {
        toggleHabitComplete(habit.id);
    });
    
    const editBtn = card.querySelector('.edit-habit');
    editBtn.addEventListener('click', () => {
        // Edit functionality would go here
        showNotification('Edit feature coming soon!', 'info');
    });
    
    const deleteBtn = card.querySelector('.delete-habit');
    deleteBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this habit?')) {
            deleteHabit(habit.id);
        }
    });
    
    return card;
}

// Calculate habit progress
function calculateProgress(habit) {
    // Simple progress calculation based on completion rate
    if (!habit.completedDates || habit.completedDates.length === 0) return 0;
    
    // For simplicity, we'll calculate based on the last 7 days
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    
    const completedInLastWeek = habit.completedDates.filter(date => {
        const completedDate = new Date(date);
        return completedDate >= sevenDaysAgo;
    }).length;
    
    return Math.min(completedInLastWeek / 7, 1);
}

// Calculate habit streak
function calculateStreak(habit) {
    if (!habit.completedDates || habit.completedDates.length === 0) return 0;
    
    // Sort dates in descending order
    const sortedDates = [...habit.completedDates].sort((a, b) => new Date(b) - new Date(a));
    
    // Check if today is completed
    const today = new Date().toDateString();
    const isCompletedToday = sortedDates[0] === today;
    
    // If not completed today, check if yesterday was completed
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toDateString();
    const isCompletedYesterday = sortedDates[0] === yesterdayString;
    
    if (!isCompletedToday && !isCompletedYesterday) return 0;
    
    // Calculate streak
    let streak = isCompletedToday ? 1 : 0;
    let currentDate = isCompletedToday ? new Date(today) : new Date(yesterdayString);
    
    for (let i = isCompletedToday ? 1 : 0; i < sortedDates.length; i++) {
        currentDate.setDate(currentDate.getDate() - 1);
        const expectedDate = currentDate.toDateString();
        
        if (sortedDates[i] === expectedDate) {
            streak++;
        } else {
            break;
        }
    }
    
    return streak;
}

// Toggle habit completion
function toggleHabitComplete(habitId) {
    const habits = getHabits();
    const habitIndex = habits.findIndex(h => h.id === habitId);
    
    if (habitIndex === -1) return;
    
    const habit = habits[habitIndex];
    const today = new Date().toDateString();
    
    if (!habit.completedDates) {
        habit.completedDates = [];
    }
    
    const isCompletedToday = habit.completedDates.includes(today);
    
    if (isCompletedToday) {
        // Remove today from completed dates
        habit.completedDates = habit.completedDates.filter(date => date !== today);
        showNotification(`Marked "${habit.name}" as incomplete`, 'info');
    } else {
        // Add today to completed dates
        habit.completedDates.push(today);
        showNotification(`Great job! "${habit.name}" completed!`, 'success');
        
        // Check for milestone
        const streak = calculateStreak(habit);
        if (streak === 7) {
            showNotification(`🔥 Amazing! You've completed "${habit.name}" for 7 days in a row!`, 'success');
        } else if (streak === 30) {
            showNotification(`🏆 Incredible! You've completed "${habit.name}" for 30 days in a row!`, 'success');
        }
    }
    
    // Update habit in localStorage
    habits[habitIndex] = habit;
    saveHabits(habits);
    
    // Reload habits and update stats
    loadHabits();
    updateStats();
}

// Delete a habit
function deleteHabit(habitId) {
    const habits = getHabits();
    const filteredHabits = habits.filter(h => h.id !== habitId);
    saveHabits(filteredHabits);
    
    loadHabits();
    updateStats();
    
    showNotification('Habit deleted successfully', 'info');
}

// Update statistics
function updateStats() {
    const habits = getHabits();
    const today = new Date().toDateString();
    
    // Calculate current streak (longest streak across all habits)
    let currentStreak = 0;
    habits.forEach(habit => {
        const streak = calculateStreak(habit);
        if (streak > currentStreak) {
            currentStreak = streak;
        }
    });
    
    // Calculate completed today
    let completedToday = 0;
    habits.forEach(habit => {
        if (habit.completedDates && habit.completedDates.includes(today)) {
            completedToday++;
        }
    });
    
    // Calculate completion rate (last 7 days)
    let totalPossible = habits.length * 7;
    let totalCompleted = 0;
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    habits.forEach(habit => {
        if (habit.completedDates) {
            const completedInLastWeek = habit.completedDates.filter(date => {
                const completedDate = new Date(date);
                return completedDate >= sevenDaysAgo;
            }).length;
            totalCompleted += completedInLastWeek;
        }
    });
    
    const completionRate = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
    
    // Update DOM
    const currentStreakEl = document.getElementById('current-streak');
    if (currentStreakEl) currentStreakEl.textContent = currentStreak;
    
    const completedTodayEl = document.getElementById('completed-today');
    if (completedTodayEl) completedTodayEl.textContent = completedToday;
    
    const completionRateEl = document.getElementById('completion-rate');
    if (completionRateEl) completionRateEl.textContent = `${completionRate}%`;
    
    const totalHabitsEl = document.getElementById('total-habits');
    if (totalHabitsEl) totalHabitsEl.textContent = habits.length;
    
    // Update profile stats if on profile page
    const longestStreakEl = document.getElementById('longest-streak');
    if (longestStreakEl) longestStreakEl.textContent = currentStreak;
    
    const totalHabitsProfileEl = document.getElementById('total-habits');
    if (totalHabitsProfileEl && totalHabitsProfileEl !== totalHabitsEl) {
        totalHabitsProfileEl.textContent = habits.length;
    }
    
    // Calculate total completions
    let totalCompletions = 0;
    habits.forEach(habit => {
        if (habit.completedDates) {
            totalCompletions += habit.completedDates.length;
        }
    });
    
    const totalCompletionsEl = document.getElementById('total-completions');
    if (totalCompletionsEl) totalCompletionsEl.textContent = totalCompletions;
    
    const completionRateProfileEl = document.getElementById('completion-rate');
    if (completionRateProfileEl && completionRateProfileEl !== completionRateEl) {
        completionRateProfileEl.textContent = `${completionRate}%`;
    }
}

// Open add habit modal
function openAddHabitModal() {
    if (addHabitModal) {
        addHabitModal.classList.add('active');
    }
}

// Close all modals
function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.classList.remove('active');
    });
}

// Handle add habit form submission
function handleAddHabit(e) {
    e.preventDefault();
    
    const name = document.getElementById('habit-name').value;
    const category = document.getElementById('habit-category').value;
    const goal = document.getElementById('habit-goal').value;
    const frequency = document.getElementById('habit-frequency').value;
    const color = document.querySelector('input[name="habit-color"]:checked').value;
    const reminder = document.getElementById('habit-reminder').value;
    
    // Create new habit
    const newHabit = {
        id: generateId(),
        name,
        category,
        goal,
        frequency,
        color,
        reminder,
        completedDates: [],
        createdAt: new Date().toISOString()
    };
    
    // Add to habits
    const habits = getHabits();
    habits.push(newHabit);
    saveHabits(habits);
    
    // Set reminder if provided
    if (reminder) {
        setReminder(newHabit.id, name, reminder);
    }
    
    // Close modal and reload habits
    closeAllModals();
    loadHabits();
    updateStats();
    
    // Reset form
    if (addHabitForm) {
        addHabitForm.reset();
    }
    
    showNotification(`Habit "${name}" added successfully!`, 'success');
}

// Export data
function exportData() {
    const user = getCurrentUser();
    if (!user) return;
    
    const habits = getHabits();
    const data = {
        user: {
            username: user.username,
            email: user.email,
            createdAt: user.createdAt
        },
        habits,
        exportedAt: new Date().toISOString()
    };
    
    // Create download link
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `trackit-data-${user.username}-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Data exported successfully', 'success');
}

// Handle import data
function handleImportData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            
            // Validate data structure
            if (!data.habits || !Array.isArray(data.habits)) {
                throw new Error('Invalid data format');
            }
            
            // Import habits
            const currentHabits = getHabits();
            
            // Check for duplicates
            const importedHabits = data.habits.filter(importedHabit => {
                return !currentHabits.some(currentHabit => currentHabit.id === importedHabit.id);
            });
            
            // Add imported habits to current habits
            const updatedHabits = [...currentHabits, ...importedHabits];
            saveHabits(updatedHabits);
            
            // Reload habits and update stats
            loadHabits();
            updateStats();
            
            showNotification(`Successfully imported ${importedHabits.length} habits`, 'success');
        } catch (error) {
            showNotification('Failed to import data. Please check the file format.', 'error');
            console.error('Import error:', error);
        }
    };
    
    reader.readAsText(file);
    
    // Reset file input
    e.target.value = '';
}

// Set reminder for a habit
function setReminder(habitId, habitName, time) {
    // Parse time (HH:MM format)
    const [hours, minutes] = time.split(':').map(Number);
    
    // Calculate time until reminder
    const now = new Date();
    const reminderTime = new Date();
    reminderTime.setHours(hours, minutes, 0, 0);
    
    // If reminder time is earlier than current time, set for tomorrow
    if (reminderTime <= now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
    }
    
    const timeUntilReminder = reminderTime - now;
    
    // Set timeout for reminder
    setTimeout(() => {
        // Check if user is still logged in
        if (isLoggedIn()) {
            // Check if habit still exists
            const habits = getHabits();
            const habit = habits.find(h => h.id === habitId);
            
            if (habit) {
                // Send notification
                sendNotification(`Habit Reminder`, `Time to complete: ${habitName}`);
                
                // Set next day's reminder
                setReminder(habitId, habitName, time);
            }
        }
    }, timeUntilReminder);
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showNotification('Notifications enabled! You will receive reminders for your habits.', 'success');
            }
        });
    }
}

// Send notification
function sendNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🚀</text></svg>'
        });
    } else {
        // Fallback to in-app notification
        showNotification(`${title}: ${body}`, 'info');
    }
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}