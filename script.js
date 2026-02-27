// ===== DOM References =====
const displayCurrent = document.getElementById('current');
const displayExpression = document.getElementById('expression');
const displayBox = document.getElementById('display');
const allButtons = document.querySelectorAll('.btn');

// ===== Calculator State =====
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;

// ===== Initialise Event Listeners =====
allButtons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    handleButton(btn);
    createRipple(e, btn);
  });
});

// ===== Keyboard Support =====
document.addEventListener('keydown', (e) => {
  const key = e.key;

  // Prevent default behaviour for calculator keys
  if (
    '0123456789.+-*/%'.includes(key) ||
    key === 'Enter' ||
    key === 'Backspace' ||
    key === 'Escape' ||
    key === 'Delete'
  ) {
    e.preventDefault();
  }

  // Map keyboard key to the matching button
  let targetBtn = null;

  if (key >= '0' && key <= '9') {
    targetBtn = document.querySelector(`.btn[data-value="${key}"]`);
  } else if (key === '.') {
    targetBtn = document.querySelector('.btn[data-action="decimal"]');
  } else if (key === '+') {
    targetBtn = document.querySelector('.btn[data-value="+"]');
  } else if (key === '-') {
    targetBtn = document.querySelector('.btn[data-value="-"]');
  } else if (key === '*') {
    targetBtn = document.querySelector('.btn[data-value="×"]');
  } else if (key === '/') {
    targetBtn = document.querySelector('.btn[data-value="÷"]');
  } else if (key === '%') {
    targetBtn = document.querySelector('.btn[data-action="percent"]');
  } else if (key === 'Enter' || key === '=') {
    targetBtn = document.querySelector('.btn[data-action="equals"]');
  } else if (key === 'Backspace') {
    targetBtn = document.querySelector('.btn[data-action="backspace"]');
  } else if (key === 'Escape' || key === 'Delete') {
    targetBtn = document.querySelector('.btn[data-action="clear"]');
  }

  if (targetBtn) {
    handleButton(targetBtn);
    // Visual feedback for keyboard press
    targetBtn.classList.add('active');
    setTimeout(() => targetBtn.classList.remove('active'), 150);
  }
});

// ===== Button Handler =====
function handleButton(btn) {
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  // Clear any previous error state
  displayBox.classList.remove('error');

  if (action === 'number') {
    handleNumber(value);
  } else if (action === 'operator') {
    handleOperator(value);
  } else if (action === 'decimal') {
    handleDecimal();
  } else if (action === 'equals') {
    handleEquals();
  } else if (action === 'clear') {
    handleClear();
  } else if (action === 'backspace') {
    handleBackspace();
  } else if (action === 'percent') {
    handlePercent();
  }

  updateDisplay();
}

// ===== Number Input =====
function handleNumber(num) {
  if (shouldResetDisplay) {
    currentInput = num;
    shouldResetDisplay = false;
  } else if (currentInput === '0') {
    currentInput = num;
  } else {
    // Limit input length to prevent overflow
    if (currentInput.length >= 15) return;
    currentInput += num;
  }
}

// ===== Operator Input =====
function handleOperator(op) {
  if (operator && !shouldResetDisplay) {
    // Chain calculations: evaluate the pending operation first
    calculate();
  }

  previousInput = currentInput;
  operator = op;
  shouldResetDisplay = true;

  displayExpression.textContent = `${formatNumber(previousInput)} ${operator}`;
}

// ===== Decimal Point =====
function handleDecimal() {
  if (shouldResetDisplay) {
    currentInput = '0.';
    shouldResetDisplay = false;
    return;
  }
  // Prevent multiple decimal points
  if (!currentInput.includes('.')) {
    currentInput += '.';
  }
}

// ===== Equals / Calculate =====
function handleEquals() {
  if (operator === null || shouldResetDisplay) return;

  displayExpression.textContent = `${formatNumber(previousInput)} ${operator} ${formatNumber(currentInput)} =`;
  calculate();
  operator = null;
}

// ===== Clear =====
function handleClear() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetDisplay = false;
  displayExpression.textContent = '';
}

// ===== Backspace =====
function handleBackspace() {
  if (shouldResetDisplay) return;

  if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
    currentInput = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
}

// ===== Percent =====
function handlePercent() {
  const num = parseFloat(currentInput);
  if (isNaN(num)) return;
  currentInput = String(num / 100);
}

// ===== Core Calculation =====
function calculate() {
  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  let result;

  if (isNaN(a) || isNaN(b)) return;

  if (operator === '+') {
    result = a + b;
  } else if (operator === '-' || operator === '−') {
    result = a - b;
  } else if (operator === '×') {
    result = a * b;
  } else if (operator === '÷') {
    // Handle division by zero
    if (b === 0) {
      showError('Can\'t divide by 0');
      return;
    }
    result = a / b;
  } else {
    return;
  }

  // Round to avoid floating-point precision issues
  result = Math.round(result * 1e12) / 1e12;

  currentInput = String(result);
  previousInput = '';
  shouldResetDisplay = true;
}

// ===== Error Display =====
function showError(message) {
  currentInput = message;
  previousInput = '';
  operator = null;
  shouldResetDisplay = true;
  displayBox.classList.add('error');
  updateDisplay();
}

// ===== Update Display =====
function updateDisplay() {
  // Shrink font if content is long
  if (currentInput.length > 10) {
    displayCurrent.classList.add('shrink');
  } else {
    displayCurrent.classList.remove('shrink');
  }

  // Format number for display (show commas), but leave error messages as-is
  if (isNaN(parseFloat(currentInput)) && currentInput !== '-') {
    displayCurrent.textContent = currentInput;
  } else {
    displayCurrent.textContent = formatNumber(currentInput);
  }
}

// ===== Number Formatting =====
function formatNumber(numStr) {
  if (numStr === '' || numStr === '-') return numStr;
  const num = parseFloat(numStr);
  if (isNaN(num)) return numStr;

  // Keep trailing decimal or trailing zeros after decimal (while typing)
  if (numStr.includes('.')) {
    const [intPart, decPart] = numStr.split('.');
    const formattedInt = parseInt(intPart, 10).toLocaleString('en-US');
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  }

  return num.toLocaleString('en-US');
}

// ===== Ripple Animation =====
function createRipple(event, button) {
  // Remove existing ripple
  const existingRipple = button.querySelector('.ripple');
  if (existingRipple) existingRipple.remove();

  const ripple = document.createElement('span');
  ripple.classList.add('ripple');

  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = `${size}px`;

  // Position ripple at click point
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  button.appendChild(ripple);

  // Clean up after animation
  ripple.addEventListener('animationend', () => ripple.remove());
}
