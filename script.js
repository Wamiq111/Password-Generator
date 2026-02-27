const resultEl = document.getElementById('password-display');
const lengthEl = document.getElementById('length-slider');
const lengthValEl = document.getElementById('length-val');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const generateBtn = document.getElementById('generate-btn');
const refreshBtn = document.getElementById('refresh-btn');
const copyBtn = document.getElementById('copy-btn');
const strengthBadge = document.getElementById('strength-badge');
const strengthText = document.getElementById('strength-text');

const randomFunc = {
    lower: getRandomLower,
    upper: getRandomUpper,
    number: getRandomNumber,
    symbol: getRandomSymbol
};

// Update length display
if (lengthEl && lengthValEl) {
    lengthEl.addEventListener('input', (e) => {
        lengthValEl.innerText = e.target.value;
        generatePassword(); // Generate on every slider change for better UX
    });
}

// Copy password to clipboard
if (copyBtn && resultEl) {
    copyBtn.addEventListener('click', () => {
        const password = resultEl.value;
        if (!password) return;

        navigator.clipboard.writeText(password).then(() => {
            const originalSvg = copyBtn.innerHTML;
            copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
            copyBtn.style.background = 'var(--accent-green)';

            setTimeout(() => {
                copyBtn.innerHTML = originalSvg;
                copyBtn.style.background = 'var(--accent-cyan)';
            }, 2000);
        });
    });
}

// Generate button click
if (generateBtn) {
    generateBtn.addEventListener('click', () => {
        generatePassword();
    });
}

// Refresh/Reset button click
if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
        generatePassword();
    });
}

// Initialization
window.onload = () => {
    if (generateBtn && resultEl) {
        generatePassword();
    }
};

function generatePassword() {
    if (!lengthEl) return;
    const length = +lengthEl.value;
    const hasLower = lowercaseEl.checked;
    const hasUpper = uppercaseEl.checked;
    const hasNumber = numbersEl.checked;
    const hasSymbol = symbolsEl.checked;

    resultEl.value = createPassword(hasLower, hasUpper, hasNumber, hasSymbol, length);
    updateStrength(resultEl.value);
}

function createPassword(lower, upper, number, symbol, length) {
    let generatedPassword = '';
    const typesCount = lower + upper + number + symbol;
    const typesArr = [{ lower }, { upper }, { number }, { symbol }].filter(item => Object.values(item)[0]);

    if (typesCount === 0) {
        return '';
    }

    for (let i = 0; i < length; i += typesCount) {
        typesArr.forEach(type => {
            const funcName = Object.keys(type)[0];
            generatedPassword += randomFunc[funcName]();
        });
    }

    const finalPassword = generatedPassword.slice(0, length);

    // Shuffle the result for better randomness
    return shuffleString(finalPassword);
}

function shuffleString(str) {
    const array = str.split('');
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array.join('');
}

// Cryptographically secure random values
function getRandomLower() {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return String.fromCharCode((array[0] % 26) + 97);
}

function getRandomUpper() {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return String.fromCharCode((array[0] % 26) + 65);
}

function getRandomNumber() {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return String.fromCharCode((array[0] % 10) + 48);
}

function getRandomSymbol() {
    const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return symbols[array[0] % symbols.length];
}

function updateStrength(password) {
    if (!strengthBadge || !strengthText) return;

    let score = 0;
    if (!password) {
        setStrength('weak', 'Too Short');
        return;
    }

    if (password.length > 8) score++;
    if (password.length > 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score < 2) {
        setStrength('weak', 'Weak');
    } else if (score < 4) {
        setStrength('moderate', 'Moderate');
    } else if (score < 5) {
        setStrength('strong', 'Strong');
    } else {
        setStrength('secure', 'Very Secure');
    }
}

function setStrength(className, text) {
    strengthBadge.className = `strength-badge ${className}`;
    strengthText.innerText = `Strength: ${text}`;
}
