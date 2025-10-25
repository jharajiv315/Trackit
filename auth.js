// Authentication logic for Trackit

// DOM Elements
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const logoutBtn = document.getElementById('logout-btn');

// Initialize auth
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (isLoggedIn()) {
        // Redirect to dashboard if on login/signup page
        if (window.location.pathname.includes('login.html') || 
            window.location.pathname.includes('signup.html')) {
            window.location.href = 'dashboard.html';
        }
    } else {
        // Redirect to login if not on login/signup/index page
        if (!window.location.pathname.includes('login.html') && 
            !window.location.pathname.includes('signup.html') &&
            !window.location.pathname.includes('index.html')) {
            window.location.href = 'login.html';
        }
    }
    
    // Add event listeners
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
});

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    // Clear previous errors
    clearFormErrors();
    
    // Validate
    let isValid = true;
    
    if (!validateEmail(email)) {
        showFormError('email-error', 'Please enter a valid email');
        isValid = false;
    }
    
    if (password.length < 6) {
        showFormError('password-error', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Show loading state
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Logging in...';
    submitBtn.disabled = true;
    
    try {
        // Attempt login
        const result = await loginUser(email, password, rememberMe);
        
        if (result.success) {
            showNotification('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showFormError('password-error', result.message);
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const agreeTerms = document.getElementById('agree-terms').checked;
    
    // Clear previous errors
    clearFormErrors();
    
    // Validate
    let isValid = true;
    
    if (username.length < 3) {
        showFormError('username-error', 'Username must be at least 3 characters');
        isValid = false;
    }
    
    if (!validateEmail(email)) {
        showFormError('email-error', 'Please enter a valid email');
        isValid = false;
    }
    
    if (password.length < 8) {
        showFormError('password-error', 'Password must be at least 8 characters');
        isValid = false;
    }
    
    if (password !== confirmPassword) {
        showFormError('confirm-password-error', 'Passwords do not match');
        isValid = false;
    }
    
    if (!agreeTerms) {
        showNotification('Please agree to the terms and conditions', 'error');
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Show loading state
    const submitBtn = signupForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Creating account...';
    submitBtn.disabled = true;
    
    try {
        // Attempt signup
        const result = await signupUser(username, email, password);
        
        if (result.success) {
            showNotification('Account created successfully! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showFormError('email-error', result.message);
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        showNotification('An error occurred. Please try again.', 'error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Handle logout
function handleLogout() {
    logoutUser();
    window.location.href = 'login.html';
}

// Login user
async function loginUser(email, password, rememberMe = false) {
    try {
        // Hash password
        const hashedPassword = await hashPassword(password);
        
        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('trackit:users') || '[]');
        
        // Find user
        const user = users.find(u => u.email === email);
        
        if (!user) {
            return { success: false, message: 'User not found' };
        }
        
        // Check password
        const isPasswordValid = await verifyPassword(password, user.password);
        
        if (!isPasswordValid) {
            // Check for failed attempts
            const failedAttempts = parseInt(localStorage.getItem(`trackit:failed:${email}`) || '0');
            
            if (failedAttempts >= 4) {
                // Lock account for 30 minutes
                const lockUntil = new Date();
                lockUntil.setMinutes(lockUntil.getMinutes() + 30);
                localStorage.setItem(`trackit:lock:${email}`, lockUntil.toISOString());
                
                return { success: false, message: 'Account locked due to too many failed attempts. Try again later.' };
            }
            
            // Increment failed attempts
            localStorage.setItem(`trackit:failed:${email}`, failedAttempts + 1);
            
            return { success: false, message: 'Invalid password' };
        }
        
        // Check if account is locked
        const lockUntil = localStorage.getItem(`trackit:lock:${email}`);
        if (lockUntil) {
            const lockTime = new Date(lockUntil);
            if (lockTime > new Date()) {
                return { success: false, message: 'Account locked. Try again later.' };
            } else {
                // Lock expired, remove it
                localStorage.removeItem(`trackit:lock:${email}`);
            }
        }
        
        // Clear failed attempts
        localStorage.removeItem(`trackit:failed:${email}`);
        
        // Set current user
        const currentUser = {
            username: user.username,
            email: user.email,
            createdAt: user.createdAt
        };
        
        if (rememberMe) {
            localStorage.setItem('trackit:currentUser', JSON.stringify(currentUser));
        } else {
            sessionStorage.setItem('trackit:currentUser', JSON.stringify(currentUser));
        }
        
        return { success: true };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'An error occurred during login' };
    }
}

// Signup user
async function signupUser(username, email, password) {
    try {
        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('trackit:users') || '[]');
        
        if (users.some(u => u.email === email)) {
            return { success: false, message: 'User with this email already exists' };
        }
        
        if (users.some(u => u.username === username)) {
            return { success: false, message: 'Username already taken' };
        }
        
        // Hash password
        const hashedPassword = await hashPassword(password);
        
        // Create new user
        const newUser = {
            username,
            email,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        };
        
        // Add to users
        users.push(newUser);
        localStorage.setItem('trackit:users', JSON.stringify(users));
        
        // Set current user
        const currentUser = {
            username: newUser.username,
            email: newUser.email,
            createdAt: newUser.createdAt
        };
        
        localStorage.setItem('trackit:currentUser', JSON.stringify(currentUser));
        
        // Initialize user data
        initializeUserData(username);
        
        return { success: true };
    } catch (error) {
        console.error('Signup error:', error);
        return { success: false, message: 'An error occurred during signup' };
    }
}

// Logout user
function logoutUser() {
    localStorage.removeItem('trackit:currentUser');
    sessionStorage.removeItem('trackit:currentUser');
}

// Check if user is logged in
function isLoggedIn() {
    const currentUser = getCurrentUser();
    return currentUser !== null;
}

// Get current user
function getCurrentUser() {
    try {
        // Try localStorage first
        let currentUser = localStorage.getItem('trackit:currentUser');
        
        // If not in localStorage, try sessionStorage
        if (!currentUser) {
            currentUser = sessionStorage.getItem('trackit:currentUser');
        }
        
        return currentUser ? JSON.parse(currentUser) : null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// Save current user
function saveCurrentUser(user) {
    try {
        localStorage.setItem('trackit:currentUser', JSON.stringify(user));
    } catch (error) {
        console.error('Error saving current user:', error);
    }
}

// Initialize user data
function initializeUserData(username) {
    // Initialize empty habits array
    localStorage.setItem(`trackit:${username}:habits`, JSON.stringify([]));
    
    // Initialize user metadata
    const metadata = {
        theme: 'dark',
        notifications: true,
        createdAt: new Date().toISOString()
    };
    
    localStorage.setItem(`trackit:${username}:meta`, JSON.stringify(metadata));
}

// Hash password using SHA-256
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

// Verify password
async function verifyPassword(password, hashedPassword) {
    const inputHash = await hashPassword(password);
    return inputHash === hashedPassword;
}

// Validate email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Show form error
function showFormError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

// Clear form errors
function clearFormErrors() {
    const errorElements = document.querySelectorAll('.form-error');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
}