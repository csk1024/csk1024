class Calculator {
  constructor() {
    this.expressionEl = document.getElementById('expression');
    this.resultEl = document.getElementById('result');
    this.currentInput = '0';
    this.previousInput = '';
    this.operator = null;
    this.shouldResetInput = false;
    this.lastResult = null;

    this.init();
  }

  init() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => this.handleButton(btn));
    });

    document.addEventListener('keydown', e => this.handleKeyboard(e));
  }

  handleButton(btn) {
    if (btn.dataset.value !== undefined) {
      this.inputNumber(btn.dataset.value);
    } else if (btn.dataset.action) {
      this.handleAction(btn.dataset.action);
    }
  }

  handleKeyboard(e) {
    const key = e.key;
    if (key >= '0' && key <= '9') {
      e.preventDefault();
      this.inputNumber(key);
    } else if (key === '.') {
      e.preventDefault();
      this.handleAction('decimal');
    } else if (key === '+') {
      e.preventDefault();
      this.handleAction('add');
    } else if (key === '-') {
      e.preventDefault();
      this.handleAction('subtract');
    } else if (key === '*') {
      e.preventDefault();
      this.handleAction('multiply');
    } else if (key === '/') {
      e.preventDefault();
      this.handleAction('divide');
    } else if (key === '%') {
      e.preventDefault();
      this.handleAction('percent');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      this.handleAction('equals');
    } else if (key === 'Backspace') {
      e.preventDefault();
      this.handleAction('backspace');
    } else if (key === 'Escape' || key === 'Delete') {
      e.preventDefault();
      this.handleAction('clear');
    }
  }

  handleAction(action) {
    switch (action) {
      case 'clear':
        this.clear();
        break;
      case 'backspace':
        this.backspace();
        break;
      case 'percent':
        this.percent();
        break;
      case 'decimal':
        this.decimal();
        break;
      case 'equals':
        this.calculate();
        break;
      case 'add':
      case 'subtract':
      case 'multiply':
      case 'divide':
        this.setOperator(action);
        break;
    }
  }

  inputNumber(num) {
    if (this.shouldResetInput) {
      this.currentInput = num;
      this.shouldResetInput = false;
    } else {
      if (this.currentInput === '0' && num !== '0') {
        this.currentInput = num;
      } else if (this.currentInput !== '0') {
        this.currentInput += num;
      }
    }
    this.updateDisplay();
  }

  decimal() {
    if (this.shouldResetInput) {
      this.currentInput = '0.';
      this.shouldResetInput = false;
    } else if (!this.currentInput.includes('.')) {
      this.currentInput += '.';
    }
    this.updateDisplay();
  }

  clear() {
    this.currentInput = '0';
    this.previousInput = '';
    this.operator = null;
    this.shouldResetInput = false;
    this.lastResult = null;
    this.expressionEl.textContent = '';
    this.clearActiveOperator();
    this.updateDisplay();
  }

  backspace() {
    if (this.shouldResetInput) return;
    if (this.currentInput.length > 1) {
      this.currentInput = this.currentInput.slice(0, -1);
    } else {
      this.currentInput = '0';
    }
    this.updateDisplay();
  }

  percent() {
    const value = parseFloat(this.currentInput);
    this.currentInput = String(value / 100);
    this.updateDisplay();
  }

  setOperator(op) {
    if (this.operator && !this.shouldResetInput) {
      this.calculate(true);
    }

    this.previousInput = this.currentInput;
    this.operator = op;
    this.shouldResetInput = true;

    this.clearActiveOperator();
    const opMap = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
    this.expressionEl.textContent = `${this.formatNumber(this.previousInput)} ${opMap[op]}`;

    document.querySelectorAll(`.btn.operator[data-action="${op}"]`).forEach(btn => {
      btn.classList.add('active');
    });
  }

  calculate(isChained) {
    if (!this.operator || !this.previousInput) return;

    const prev = parseFloat(this.previousInput);
    const curr = parseFloat(this.currentInput);
    let result;

    switch (this.operator) {
      case 'add':
        result = prev + curr;
        break;
      case 'subtract':
        result = prev - curr;
        break;
      case 'multiply':
        result = prev * curr;
        break;
      case 'divide':
        if (curr === 0) {
          this.expressionEl.textContent = '错误：不能除以零';
          this.resultEl.textContent = 'Error';
          this.currentInput = '0';
          this.previousInput = '';
          this.operator = null;
          this.shouldResetInput = true;
          this.clearActiveOperator();
          return;
        }
        result = prev / curr;
        break;
    }

    result = Math.round(result * 1e12) / 1e12;

    const opMap = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
    if (!isChained) {
      this.expressionEl.textContent =
        `${this.formatNumber(this.previousInput)} ${opMap[this.operator]} ${this.formatNumber(this.currentInput)} =`;
    }

    this.currentInput = String(result);
    this.previousInput = '';
    this.operator = null;
    this.shouldResetInput = true;
    this.lastResult = result;
    this.clearActiveOperator();
    this.updateDisplay();
  }

  clearActiveOperator() {
    document.querySelectorAll('.btn.operator').forEach(btn => {
      btn.classList.remove('active');
    });
  }

  formatNumber(numStr) {
    const num = parseFloat(numStr);
    if (isNaN(num)) return numStr;
    if (numStr.endsWith('.')) return numStr;

    if (Number.isInteger(num) && !numStr.includes('.')) {
      return num.toLocaleString('en-US');
    }

    const parts = numStr.split('.');
    const intPart = parseInt(parts[0]).toLocaleString('en-US');
    return parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
  }

  updateDisplay() {
    const displayText = this.formatNumber(this.currentInput);
    this.resultEl.textContent = displayText;

    if (displayText.length > 10) {
      this.resultEl.classList.add('small');
    } else {
      this.resultEl.classList.remove('small');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Calculator();
});
