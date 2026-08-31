/**
 * Calculator class manages the state and logic of the calculator application.
 * Utilizes OOP principles to encapsulate computation data and UI state.
 */
class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.history = [];
        this.shouldResetScreen = false;
        this.pendingScientificFunc = null;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.pendingScientificFunc = null;
    }

    delete() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } 
	else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '0';
            this.shouldResetScreen = false;
        }

        if (this.currentOperand === 'Error') this.currentOperand = '0';
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } 
	else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }

        if (this.pendingScientificFunc) {
            this.updateScientificDisplay();
        }
    }

    chooseOperation(operation) {
        if (this.pendingScientificFunc) {
            this.executePendingScientific();
        }

        if (this.shouldResetScreen) {
            this.shouldResetScreen = false;
        }

        if (this.currentOperand === 'Error') return;
        
        if (this.currentOperand === '' && this.previousOperand !== '') {
            this.operation = operation;
            return;
        }

        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    setScientific(func) {
        this.pendingScientificFunc = func;
        this.currentOperand = '0';
        this.updateScientificDisplay();
    }

    updateScientificDisplay() {
        let symbol = '';
        switch (this.pendingScientificFunc) {
            case 'sqrt': symbol = '√'; break;
            case 'sin': symbol = 'sin'; break;
            case 'cos': symbol = 'cos'; break;
            case 'tan': symbol = 'tan'; break;
            case 'log': symbol = 'log'; break;
            case 'pow': symbol = 'pow'; break;
        }
        this.previousOperandTextElement.innerText = `${symbol}(${this.currentOperand}`;
        this.currentOperandTextElement.innerText = this.currentOperand;
    }

    executePendingScientific() {
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        let computation, expr;
        let func = this.pendingScientificFunc;

        switch (func) {
            case 'sqrt':
                computation = current < 0 ? 'Error' : Math.sqrt(current);
                expr = `√(${current})`;
                break;
            case 'sin':
                computation = Math.sin(current * (Math.PI / 180));
                expr = `sin(${current}°)`;
                break;
            case 'cos':
                computation = Math.cos(current * (Math.PI / 180));
                expr = `cos(${current}°)`;
                break;
            case 'tan':
                computation = Math.tan(current * (Math.PI / 180));
                expr = `tan(${current}°)`;
                break;
            case 'log':
                computation = current <= 0 ? 'Error' : Math.log10(current);
                expr = `log(${current})`;
                break;
            case 'pow':
                this.operation = '^';
                this.previousOperand = current;
                this.currentOperand = '';
                this.pendingScientificFunc = null;
                return;
        }

        if (computation !== 'Error') {
            computation = Math.round(computation * 100000000) / 100000000;
            this.history.unshift({ expr: `${expr} = ${computation}`, result: computation });
            if (this.history.length > 15) this.history.pop();
        }

        this.currentOperand = computation;
        this.pendingScientificFunc = null;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        updateHistoryUI();
    }

    compute() {
        if (this.pendingScientificFunc) {
            this.executePendingScientific();
            return;
        }

        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        let expression = `${prev} ${this.operation} ${current}`;

        switch (this.operation) {
            case '+': computation = prev + current; break;
            case '−': computation = prev - current; break;
            case '×': computation = prev * current; break;
            case '÷': computation = current === 0 ? 'Error' : prev / current; break;
            case '%': computation = prev % current; break;
            case '^': computation = Math.pow(prev, current); break;
            default: return;
        }

        if (computation !== 'Error') {
            computation = Math.round(computation * 100000000) / 100000000;
            this.history.unshift({ expr: `${expression} = ${computation}`, result: computation });
            if (this.history.length > 15) this.history.pop();
        }

        this.currentOperand = computation;
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        updateHistoryUI();
    }

    getDisplayNumber(number) {
        if (number === 'Error') return 'Error';
        const stringNumber = number.toString();
        const [integerDigits, decimalDigits] = stringNumber.split('.');
        const integerDisplay = isNaN(parseFloat(integerDigits)) ? '' : parseFloat(integerDigits).toLocaleString('en', { maximumFractionDigits: 0 });
        return decimalDigits != null ? `${integerDisplay}.${decimalDigits}` : integerDisplay;
    }

    updateDisplay() {
        if (this.pendingScientificFunc) {
            this.updateScientificDisplay();
            return;
        }
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        this.previousOperandTextElement.innerText = this.operation != null ? `${this.getDisplayNumber(this.previousOperand)} ${this.operation}` : '';
    }
}

// Web Audio API Sound Generator (No external files needed)
function playClickSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(450, audioCtx.currentTime); // Pitch
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime); // Volume
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.05);
    } catch (e) {
        // Fallback if audio context is restricted by browser policy
    }
}

// DOM Setup
const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Attach event listeners with sound integration
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        playClickSound();
    });
});

document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', () => { calculator.appendNumber(button.innerText); calculator.updateDisplay(); });
});

document.querySelectorAll('[data-operator]').forEach(button => {
    button.addEventListener('click', () => { calculator.chooseOperation(button.innerText); calculator.updateDisplay(); });
});

document.querySelectorAll('[data-scientific]').forEach(button => {
    button.addEventListener('click', () => {
        const sci = button.getAttribute('data-scientific');
        calculator.setScientific(sci === 'pow' ? 'pow' : sci);
        calculator.updateDisplay();
    });
});

document.querySelector('[data-action="equals"]').addEventListener('click', () => { 
    if (calculator.pendingScientificFunc) {
        calculator.executePendingScientific();
    } else {
        calculator.compute(); 
    }
    calculator.updateDisplay(); 
});

document.querySelector('[data-action="clear"]').addEventListener('click', () => { calculator.clear(); calculator.updateDisplay(); });
document.querySelector('[data-action="delete"]').addEventListener('click', () => { calculator.delete(); calculator.updateDisplay(); });

// History Sidebar Logic with Click-to-Restore Feature
const historyToggle = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
const closeHistoryBtn = document.getElementById('close-history');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

historyToggle.addEventListener('click', () => historyPanel.classList.toggle('hidden'));
closeHistoryBtn.addEventListener('click', () => historyPanel.classList.add('hidden'));
clearHistoryBtn.addEventListener('click', () => {
    calculator.history = [];
    updateHistoryUI();
});

function updateHistoryUI() {
    if (calculator.history.length === 0) {
        historyList.innerHTML = `<p class="no-history">No history yet</p>`;
        return;
    }
    
    historyList.innerHTML = '';
    calculator.history.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerText = item.expr;
        
        // Click-to-Restore functionality
        div.addEventListener('click', () => {
            calculator.currentOperand = item.result.toString();
            calculator.shouldResetScreen = true;
            calculator.updateDisplay();
            playClickSound();
        });
        
        historyList.appendChild(div);
    });
}

document.addEventListener('keydown', e => {
    if ((e.key >= 0 && e.key <= 9) || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
        playClickSound();
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        calculator.pendingScientificFunc ? calculator.executePendingScientific() : calculator.compute();
        calculator.updateDisplay();
        playClickSound();
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
        playClickSound();
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
        playClickSound();
    }
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        // Map keyboard operators to match the UI's innerText symbols
        const operatorMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
        calculator.chooseOperation(operatorMap[e.key]);
        calculator.updateDisplay();
        playClickSound();
    }
});
