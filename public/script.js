const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

let expression = '';

function updateDisplay(value) {
  display.textContent = value || '0';
}

function isOperator(char) {
  return ['+', '-', '×', '÷'].includes(char);
}

function appendSymbol(symbol) {
  if (symbol === 'AC') {
    expression = '';
    updateDisplay('0');
    return;
  }

  if (symbol === '⌫') {
    expression = expression.slice(0, -1);
    updateDisplay(expression || '0');
    return;
  }

  if (symbol === '=') {
    evaluateExpression();
    return;
  }

  if (symbol === '×') symbol = '*';
  if (symbol === '÷') symbol = '/';

  const lastChar = expression.slice(-1);

  if (symbol === '.' ) {
    const parts = expression.split(/[-+*/]/);
    const current = parts[parts.length - 1];
    if (current.includes('.')) return;
    if (expression === '' || isOperator(lastChar)) {
      expression += '0.';
      updateDisplay(expression);
      return;
    }
  }

  if (symbol === '*' || symbol === '/') {
    if (expression === '' || isOperator(lastChar)) return;
  }

  if (['+', '-', '*', '/'].includes(symbol)) {
    if (expression === '' && symbol !== '-') return;
    if (isOperator(lastChar) && symbol !== '-') {
      expression = expression.slice(0, -1) + symbol;
      updateDisplay(expression);
      return;
    }
    if (isOperator(lastChar) && symbol === '-') {
      if (lastChar === '-') return;
    }
  }

  expression += symbol;
  updateDisplay(expression);
}

function evaluateExpression() {
  if (!expression) return;

  const sanitized = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/');

  if (!/^[\d.+\-*/]+$/.test(sanitized)) {
    updateDisplay('Error');
    expression = '';
    return;
  }

  try {
    const result = Function(`'use strict'; return (${sanitized})`)();

    if (!Number.isFinite(result)) {
      throw new Error('Invalid calculation');
    }

    const formatted = Number.isInteger(result) ? String(result) : result.toFixed(2).replace(/\.00$/, '');
    expression = formatted;
    updateDisplay(formatted);
  } catch (error) {
    updateDisplay('Error');
    expression = '';
  }
}

buttons.forEach((button) => {
  button.addEventListener('click', () => appendSymbol(button.dataset.value));
});

document.addEventListener('keydown', (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key) || ['+', '-', '*', '/', '.', 'Enter', 'Backspace', 'Escape'].includes(key)) {
    event.preventDefault();
  }

  if (/^[0-9]$/.test(key)) {
    appendSymbol(key);
    return;
  }

  if (key === '+') appendSymbol('+');
  if (key === '-') appendSymbol('-');
  if (key === '*') appendSymbol('×');
  if (key === '/') appendSymbol('÷');
  if (key === '.') appendSymbol('.');
  if (key === 'Enter') appendSymbol('=');
  if (key === 'Backspace') appendSymbol('⌫');
  if (key === 'Escape') appendSymbol('AC');
});
