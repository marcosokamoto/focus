
/* ========================================
   FOCUS 1.0
   Funcionamento principal
======================================== */

"use strict";

/* Elementos */

const timerDisplay = document.getElementById("timer-display");
const timerLabel = document.getElementById("timer-label");
const timerStatus = document.getElementById("timer-status");
const timerCircle = document.getElementById("timer-circle");

const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");

const themeButton = document.getElementById("theme-button");
const themeIcon = document.getElementById("theme-icon");

const sessionCount = document.getElementById("session-count");
const cycleLabel = document.getElementById("cycle-label");
const cycleProgress = document.getElementById("cycle-progress");
const progressFill = document.getElementById("progress-fill");

const cycleIndicators = document.querySelectorAll(".cycle-dot");
const completionMessage = document.getElementById("completion-message");
const modeButtons = document.querySelectorAll(".mode-button");

/* Configurações */

const modes = {
  focus: {
    duration: 25 * 60,
    label: "TEMPO DE FOCO"
  },

  short: {
    duration: 5 * 60,
    label: "PAUSA CURTA"
  },

  long: {
    duration: 15 * 60,
    label: "PAUSA LONGA"
  }
};

/* Estado temporário */

let currentMode = "focus";
let remainingTime = modes.focus.duration;

let timerInterval = null;
let endTime = null;

let isRunning = false;

let completedSessions = 0;
let focusInCycle = 0;

/* Formatação do tempo */

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remainingSeconds).padStart(2, "0")
  );
}

/* Atualização do temporizador */

function updateTimer() {
  const totalTime = modes[currentMode].duration;

  const progress = (remainingTime / totalTime) * 100;

  timerDisplay.textContent = formatTime(remainingTime);
  timerLabel.textContent = modes[currentMode].label;

  timerCircle.style.setProperty(
    "--progress",
    progress + "%"
  );

  timerCircle.setAttribute(
    "aria-label",
    "Tempo restante: " + formatTime(remainingTime)
  );
}

/* Atualização dos controles */

function updateControls() {
  startButton.disabled = isRunning;
  pauseButton.disabled = !isRunning;

  startButton.textContent = isRunning
    ? "Em andamento"
    : remainingTime < modes[currentMode].duration
      ? "Continuar"
      : "Iniciar";
}

/* Atualização do progresso */

function updateProgress() {
  sessionCount.textContent = completedSessions;

  cycleLabel.textContent =
    focusInCycle + " de 4 sessões";

  progressFill.style.width =
    (focusInCycle / 4) * 100 + "%";

  cycleProgress.setAttribute(
    "aria-valuenow",
    focusInCycle
  );

  cycleIndicators.forEach((dot, index) => {
    dot.classList.toggle(
      "completed",
      index < focusInCycle
    );
  });
}

/* Seleção de modalidade */

function selectMode(mode) {
  if (!modes[mode]) return;

  stopTimer();

  currentMode = mode;
  remainingTime = modes[mode].duration;

  timerStatus.textContent = "Pronto para começar";
  completionMessage.textContent = "";

  modeButtons.forEach(button => {
    const selected = button.dataset.mode === mode;

    button.classList.toggle("active", selected);

    button.setAttribute(
      "aria-pressed",
      String(selected)
    );
  });

  updateTimer();
  updateControls();
}

/* Iniciar */

function startTimer() {
  if (isRunning || remainingTime <= 0) return;

  isRunning = true;
  endTime = Date.now() + remainingTime * 1000;

  timerStatus.textContent = "Mantenha o foco";
  completionMessage.textContent = "";

  updateControls();

  timerInterval = setInterval(() => {
    remainingTime = Math.max(
      0,
      Math.ceil((endTime - Date.now()) / 1000)
    );

    updateTimer();

    if (remainingTime <= 0) {
      finishTimer();
    }
  }, 200);
}

/* Pausar */

function pauseTimer() {
  if (!isRunning) return;

  remainingTime = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  stopTimer();

  timerStatus.textContent = "Temporizador pausado";

  updateTimer();
  updateControls();
}

/* Parar */

function stopTimer() {
  clearInterval(timerInterval);

  timerInterval = null;
  endTime = null;

  isRunning = false;
}

/* Reiniciar */

function resetTimer() {
  stopTimer();

  remainingTime = modes[currentMode].duration;

  timerStatus.textContent = "Pronto para começar";
  completionMessage.textContent = "";

  updateTimer();
  updateControls();
}

/* Conclusão */

function finishTimer() {
  stopTimer();

  remainingTime = 0;

  updateTimer();
  updateControls();

  let nextMode;
  let message;
  let status;

  if (currentMode === "focus") {
    completedSessions++;
    focusInCycle++;

    nextMode = focusInCycle === 4 ? "long" : "short";

    status = "Sessão de foco concluída";

    message = nextMode === "long"
      ? "Excelente! Você concluiu quatro sessões. Hora de uma pausa longa."
      : "Muito bem! Sua sessão foi concluída. Hora de descansar.";

  } else {
    if (currentMode === "long") {
      focusInCycle = 0;
    }

    nextMode = "focus";

    status = "Pausa concluída";

    message = "Pausa finalizada! Você já pode iniciar uma nova sessão de foco.";
  }

  updateProgress();

  selectMode(nextMode);

  // Preserva a mensagem após a troca de modalidade.
  timerStatus.textContent = status;
  completionMessage.textContent = message;
}

/* Alternância de tema */

function setTheme(isLight) {
  document.body.classList.toggle("light-theme", isLight);

  themeIcon.textContent = isLight ? "☾" : "☀";

  themeButton.setAttribute(
    "aria-label",
    isLight ? "Ativar tema escuro" : "Ativar tema claro"
  );

  themeButton.setAttribute(
    "aria-pressed",
    String(isLight)
  );

  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute(
      "content",
      isLight ? "#f5f7f8" : "#0b1014"
    );
}

function toggleTheme() {
  const isLight = !document.body.classList.contains("light-theme");

  setTheme(isLight);
}

/* Eventos */

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", pauseTimer);
resetButton.addEventListener("click", resetTimer);
themeButton.addEventListener("click", toggleTheme);

modeButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectMode(button.dataset.mode);
  });
});

/* Inicialização */

setTheme(false);

updateTimer();
updateControls();
updateProgress();
