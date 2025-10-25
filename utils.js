// Utility functions for Trackit

// Get habits from localStorage
function getHabits() {
    const user = getCurrentUser();
    if (!user) return [];
    
    try {
        const habits = JSON.parse(localStorage.getItem(`trackit:${user.username}:habits`) || '[]');
        return habits;
    } catch (error) {
        console.error('Error getting habits:', error);
        return [];
    }
}

// Save habits to localStorage
function saveHabits(habits) {
    const user = getCurrentUser();
    if (!user) return;
    
    try {
        localStorage.setItem(`trackit:${user.username}:habits`, JSON.stringify(habits));
    } catch (error) {
        console.error('Error saving habits:', error);
    }
}

// Get user metadata from localStorage
function getUserMeta() {
    const user = getCurrentUser();
    if (!user) return {};
    
    try {
        const meta = JSON.parse(localStorage.getItem(`trackit:${user.username}:meta`) || '{}');
        return meta;
    } catch (error) {
        console.error('Error getting user metadata:', error);
        return {};
    }
}

// Save user metadata to localStorage
function saveUserMeta(meta) {
    const user = getCurrentUser();
    if (!user) return;
    
    try {
        localStorage.setItem(`trackit:${user.username}:meta`, JSON.stringify(meta));
    } catch (error) {
        console.error('Error saving user metadata:', error);
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const notificationContainer = document.getElementById('notification-container');
    if (!notificationContainer) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notificationContainer.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        
        // Remove notification from DOM after animation
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format date
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString(undefined, options);
}

// Format time
function formatTime(time) {
    const options = { hour: 'numeric', minute: 'numeric' };
    return new Date(time).toLocaleTimeString(undefined, options);
}

// Get days difference between two dates
function getDaysDifference(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((new Date(date1) - new Date(date2)) / oneDay));
}

// Check if date is today
function isToday(date) {
    const today = new Date();
    const checkDate = new Date(date);
    return today.toDateString() === checkDate.toDateString();
}

// Check if date is yesterday
function isYesterday(date) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const checkDate = new Date(date);
    return yesterday.toDateString() === checkDate.toDateString();
}

// Get start of day
function getStartOfDay(date) {
    const newDate = new Date(date);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
}

// Get end of day
function getEndOfDay(date) {
    const newDate = new Date(date);
    newDate.setHours(23, 59, 59, 999);
    return newDate;
}

// Get date range for the last N days
function getLastNDays(days) {
    const dates = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(date.toDateString());
    }
    
    return dates;
}

// Get date range for the last N weeks
function getLastNWeeks(weeks) {
    const dates = [];
    const today = new Date();
    
    for (let i = weeks - 1; i >= 0; i--) {
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - (i * 7 + today.getDay()));
        dates.push(weekStart.toDateString());
    }
    
    return dates;
}

// Get date range for the last N months
function getLastNMonths(months) {
    const dates = [];
    const today = new Date();
    
    for (let i = months - 1; i >= 0; i--) {
        const monthStart = new Date(today.getFullYear(), today.getMonth() - i, 1);
        dates.push(monthStart.toDateString());
    }
    
    return dates;
}

// Get day of week
function getDayOfWeek(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date(date).getDay()];
}

// Get month name
function getMonthName(date) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[new Date(date).getMonth()];
}

// Get week number
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

// Calculate percentage
function calculatePercentage(value, total) {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
}

// Clamp number between min and max
function clamp(number, min, max) {
    return Math.min(Math.max(number, min), max);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Deep clone object
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    
    if (obj instanceof Date) {
        return new Date(obj.getTime());
    }
    
    if (obj instanceof Array) {
        return obj.map(item => deepClone(item));
    }
    
    const clonedObj = {};
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            clonedObj[key] = deepClone(obj[key]);
        }
    }
    
    return clonedObj;
}

// Check if object is empty
function isEmpty(obj) {
    return Object.keys(obj).length === 0 && obj.constructor === Object;
}

// Capitalize first letter
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Convert to title case
function toTitleCase(str) {
    return str.replace(/\w\S*/g, function(txt) {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
}

// Truncate string
function truncate(str, length, ending = '...') {
    if (str.length > length) {
        return str.substring(0, length - ending.length) + ending;
    }
    return str;
}

// Escape HTML
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Sanitize string
function sanitize(str) {
    return str.replace(/[^a-z0-9 ]/gi, '').toLowerCase();
}

// Random number between min and max
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random color
function randomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Get contrast color (black or white) based on background color
function getContrastColor(hexColor) {
    // Convert hex to RGB
    const r = parseInt(hexColor.substr(1, 2), 16);
    const g = parseInt(hexColor.substr(3, 2), 16);
    const b = parseInt(hexColor.substr(5, 2), 16);
    
    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Return black or white based on luminance
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
}

// Download data as file
function downloadFile(data, filename, type = 'application/json') {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Read file as text
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

// Read file as data URL
function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Check if online
function isOnline() {
    return navigator.onLine;
}

// Check if PWA is installed
function isPWAInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches;
}

// Check if device is mobile
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Check if device is tablet
function isTablet() {
    return /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/i.test(navigator.userAgent);
}

// Check if device is desktop
function isDesktop() {
    return !isMobile() && !isTablet();
}

// Get device type
function getDeviceType() {
    if (isMobile()) return 'mobile';
    if (isTablet()) return 'tablet';
    return 'desktop';
}

// Get viewport width
function getViewportWidth() {
    return Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
}

// Get viewport height
function getViewportHeight() {
    return Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
}

// Scroll to element
function scrollToElement(element, offset = 0) {
    const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - offset;
    
    window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
    });
}

// Scroll to top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Copy text to clipboard
function copyToClipboard(text) {
    if (navigator.clipboard) {
        return navigator.clipboard.writeText(text);
    } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        return new Promise((resolve, reject) => {
            document.execCommand('copy') ? resolve() : reject();
            textArea.remove();
        });
    }
}

// Get URL parameters
function getUrlParams() {
    const params = {};
    const searchParams = new URLSearchParams(window.location.search);
    
    for (const [key, value] of searchParams) {
        params[key] = value;
    }
    
    return params;
}

// Set URL parameter
function setUrlParam(key, value) {
    const url = new URL(window.location);
    url.searchParams.set(key, value);
    window.history.replaceState({}, '', url);
}

// Remove URL parameter
function removeUrlParam(key) {
    const url = new URL(window.location);
    url.searchParams.delete(key);
    window.history.replaceState({}, '', url);
}

// LocalStorage wrapper with error handling
const storage = {
    get: function(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error getting item from localStorage: ${error}`);
            return defaultValue;
        }
    },
    
    set: function(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error setting item in localStorage: ${error}`);
            return false;
        }
    },
    
    remove: function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing item from localStorage: ${error}`);
            return false;
        }
    },
    
    clear: function() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error(`Error clearing localStorage: ${error}`);
            return false;
        }
    }
};

// SessionStorage wrapper with error handling
const sessionStorage = {
    get: function(key, defaultValue = null) {
        try {
            const item = window.sessionStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error getting item from sessionStorage: ${error}`);
            return defaultValue;
        }
    },
    
    set: function(key, value) {
        try {
            window.sessionStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error setting item in sessionStorage: ${error}`);
            return false;
        }
    },
    
    remove: function(key) {
        try {
            window.sessionStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing item from sessionStorage: ${error}`);
            return false;
        }
    },
    
    clear: function() {
        try {
            window.sessionStorage.clear();
            return true;
        } catch (error) {
            console.error(`Error clearing sessionStorage: ${error}`);
            return false;
        }
    }
};

// Export functions for use in other scripts
window.utils = {
    getHabits,
    saveHabits,
    getUserMeta,
    saveUserMeta,
    showNotification,
    generateId,
    formatDate,
    formatTime,
    getDaysDifference,
    isToday,
    isYesterday,
    getStartOfDay,
    getEndOfDay,
    getLastNDays,
    getLastNWeeks,
    getLastNMonths,
    getDayOfWeek,
    getMonthName,
    getWeekNumber,
    calculatePercentage,
    clamp,
    debounce,
    throttle,
    deepClone,
    isEmpty,
    capitalize,
    toTitleCase,
    truncate,
    escapeHtml,
    sanitize,
    randomBetween,
    randomColor,
    getContrastColor,
    downloadFile,
    readFileAsText,
    readFileAsDataURL,
    isOnline,
    isPWAInstalled,
    isMobile,
    isTablet,
    isDesktop,
    getDeviceType,
    getViewportWidth,
    getViewportHeight,
    scrollToElement,
    scrollToTop,
    copyToClipboard,
    getUrlParams,
    setUrlParam,
    removeUrlParam,
    storage,
    sessionStorage
};