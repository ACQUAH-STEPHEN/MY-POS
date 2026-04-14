// Demo credentials (in production, this should be server-side verification)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

const form = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');
const togglePasswordBtn = document.getElementById('togglePassword');

// Password toggle functionality
togglePasswordBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    togglePasswordBtn.textContent = type === 'password' ? 'Show' : 'Hide';
});

// Form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Clear previous messages
    errorMessage.classList.remove('show');
    successMessage.classList.remove('show');

    // Validate inputs
    if (!username || !password) {
        showError('Please enter both username and password');
        return;
    }

    // Disable button during login
    loginBtn.disabled = true;
    loginBtn.textContent = 'Logging in...';

    // Simulate server delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Verify credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Successful login
        showSuccess('Login successful! Redirecting...');

        // Store session token
        sessionStorage.setItem('adminToken', 'token_' + Date.now());
        sessionStorage.setItem('adminUsername', username);

        // Redirect after 1 second
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 1000);
    } else {
        // Failed login
        showError('Invalid username or password. Please try again.');
        passwordInput.value = '';
        loginBtn.disabled = false;
        loginBtn.textContent = 'Login to Dashboard';
        usernameInput.focus();
    }
});

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.classList.add('show');
}

// Focus on first input
window.addEventListener('load', () => {
    usernameInput.focus();
});