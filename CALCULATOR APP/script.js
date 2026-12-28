const display = document.getElementById("display");
const buttons = document.querySelector(".buttons");

let expression = "";
let justCalculated = false;

function updateDisplay(value = expression) {
  display.value = value || "0";
}

function addValue(value) {
  const isOperator = ["+", "-", "*", "/", "%"].includes(value);

  if (justCalculated && !isOperator && value !== ".") {
    expression = "";
  }
  justCalculated = false;

  if (isOperator) {
    if (!expression && value !== "-") return;

    if (/[+\-*/%]$/.test(expression)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else if (value === ".") {
    const currentNumber = expression.split(/[+\-*/%]/).pop();
    if (!currentNumber.includes(".")) {
      expression += currentNumber ? "." : "0.";
    }
  } else {
    expression += value;
  }

  updateDisplay();
}

function calculate() {
  if (!expression || /[+\-*/%.]$/.test(expression)) return;

  try {
    // Only allow calculator digits and arithmetic operators.
    if (!/^[\d+\-*/%.() ]+$/.test(expression)) {
      throw new Error("Invalid expression");
    }

    const result = Function(`"use strict"; return (${expression})`)();

    if (!Number.isFinite(result)) {
      updateDisplay("Cannot divide by zero");
      expression = "";
      justCalculated = true;
      return;
    }

    expression = String(Number(result.toFixed(10)));
    updateDisplay();
    justCalculated = true;
  } catch {
    updateDisplay("Error");
    expression = "";
    justCalculated = true;
  }
}

buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { action, value } = button.dataset;

  if (action === "clear") {
    expression = "";
    justCalculated = false;
    updateDisplay();
  } else if (action === "delete") {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
  } else if (action === "calculate") {
    calculate();
  } else if (action === "sign") {
    if (expression) {
      expression = expression.startsWith("-")
        ? expression.slice(1)
        : "-" + expression;
      updateDisplay();
    }
  } else if (value) {
    addValue(value);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key) || ["+", "-", "*", "/", "%", "."].includes(event.key)) {
    addValue(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    expression = expression.slice(0, -1);
    updateDisplay();
  } else if (event.key === "Escape") {
    expression = "";
    updateDisplay();
  }
});