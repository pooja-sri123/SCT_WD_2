// ── Get display elements from HTML ──
const resultEl     = document.getElementById('result');
const expressionEl = document.getElementById('expression');

// ── State variables ──
let currentVal  = '0';   // what's currently shown
let prevVal     = '';    // the previous number
let operator    = null;  // current operator (+, -, *, /)
let shouldReset = false; // reset display on next digit?
let lastEqualed = false; // did we just press "="?
let repeatOp    = null;  // for repeating "=" 
let repeatVal   = null;

// ── Update the display ──
function updateDisplay(val, expr) {
  resultEl.className = 'result';
  resultEl.textContent = val;
  expressionEl.textContent = expr || '';
}

// ── Show error on display ──
function showError(msg) {
  resultEl.className = 'result error';
  resultEl.textContent = msg;
  expressionEl.textContent = '';
}

// ── Format number (fix floating point) ──
function formatNum(n) {
  if (!isFinite(n)) return null;
  return parseFloat(n.toPrecision(12)).toString();
}

// ── Operator symbol for display ──
function opSymbol(op) {
  return { '+': '+', '-': '−', '*': '×', '/': '÷' }[op] || op;
}

// ── Highlight active operator button ──
function highlightOp(op) {
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  if (op) {
    document.querySelectorAll('.btn-op').forEach(b => {
      if (b.dataset.value === op) b.classList.add('active');
    });
  }
}

// ── Calculate result ──
function calculate(a, op, b) {
  a = parseFloat(a);
  b = parseFloat(b);
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') {
    if (b === 0) return null; // division by zero!
    return a / b;
  }
}

// ── Handle number input ──
function inputNumber(val) {
  if (shouldReset) { currentVal = val; shouldReset = false; }
  else {
    if (currentVal === '0') currentVal = val;
    else if (currentVal.length < 15) currentVal += val;
  }
  lastEqualed = false;
  updateDisplay(currentVal, operator ? `${prevVal} ${opSymbol(operator)}` : '');
}

// ── Handle decimal point ──
function inputDecimal() {
  if (shouldReset) { currentVal = '0.'; shouldReset = false; return; }
  if (!currentVal.includes('.')) currentVal += '.';
  updateDisplay(currentVal, expressionEl.textContent);
}

// ── Handle operator (+, -, *, /) ──
function inputOperator(op) {
  if (operator && !shouldReset) {
    const res = calculate(prevVal, operator, currentVal);
    if (res === null) { showError('Cannot divide by zero'); reset(); return; }
    currentVal = formatNum(res);
  }
  prevVal     = currentVal;
  operator    = op;
  shouldReset = true;
  lastEqualed = false;
  repeatOp    = null;
  repeatVal   = null;
  highlightOp(op);
  updateDisplay(currentVal, `${prevVal} ${opSymbol(op)}`);
}

// ── Handle equals ──
function inputEquals() {
  if (!operator && !repeatOp) return;

  let a, op, b;
  if (lastEqualed && repeatOp !== null) {
    a = parseFloat(currentVal);
    op = repeatOp;
    b = parseFloat(repeatVal);
  } else {
    a = parseFloat(prevVal);
    op = operator;
    b = parseFloat(currentVal);
    repeatOp  = op;
    repeatVal = currentVal;
  }

  const expr = `${a} ${opSymbol(op)} ${b} =`;
  const res  = calculate(a, op, b);

  if (res === null) { showError('Cannot divide by zero'); reset(); return; }
  const formatted = formatNum(res);
  if (!formatted)  { showError('Math Error'); reset(); return; }

  currentVal  = formatted;
  prevVal     = '';
  operator    = null;
  shouldReset = true;
  lastEqualed = true;
  highlightOp(null);
  updateDisplay(currentVal, expr);
}

// ── Handle +/- sign toggle ──
function inputSign() {
  currentVal = String(parseFloat(currentVal) * -1);
  updateDisplay(currentVal, expressionEl.textContent);
}

// ── Handle % percentage ──
function inputPercent() {
  currentVal = String(parseFloat(currentVal) / 100);
  updateDisplay(currentVal, expressionEl.textContent);
}

// ── Handle backspace ──
function inputBackspace() {
  if (shouldReset || currentVal.length === 1) currentVal = '0';
  else currentVal = currentVal.slice(0, -1) || '0';
  updateDisplay(currentVal, expressionEl.textContent);
}

// ── Reset / AC ──
function reset() {
  currentVal  = '0';
  prevVal     = '';
  operator    = null;
  shouldReset = false;
  lastEqualed = false;
  repeatOp    = null;
  repeatVal   = null;
  highlightOp(null);
  updateDisplay('0', '');
}

// ── Handle any action ──
function handleAction(action, value) {
  switch (action) {
    case 'number':   inputNumber(value);   break;
    case 'decimal':  inputDecimal();       break;
    case 'operator': inputOperator(value); break;
    case 'equals':   inputEquals();        break;
    case 'clear':    reset();              break;
    case 'sign':     inputSign();          break;
    case 'percent':  inputPercent();       break;
  }
}

// ── Button click event listener ──
document.querySelector('.buttons').addEventListener('click', function(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  handleAction(btn.dataset.action, btn.dataset.value);
});

// ── Keyboard event listener ──
document.addEventListener('keydown', function(e) {
  if (e.key >= '0' && e.key <= '9') { handleAction('number', e.key); return; }
  switch (e.key) {
    case '.':        handleAction('decimal');           break;
    case '+':        handleAction('operator', '+');     break;
    case '-':        handleAction('operator', '-');     break;
    case '*':        handleAction('operator', '*');     break;
    case '/':        e.preventDefault();
                     handleAction('operator', '/');     break;
    case 'Enter':
    case '=':        handleAction('equals');            break;
    case 'Backspace':inputBackspace();                  break;
    case 'Escape':   reset();                          break;
    case '%':        handleAction('percent');           break;
  }
});

// ── Initialize display ──
updateDisplay('0');