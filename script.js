const STATES = [
  { name: "MERAH", duration: 30, selector: ".lamp-red" },
  { name: "KUNING", duration: 5, selector: ".lamp-yellow" },
  { name: "HIJAU", duration: 25, selector: ".lamp-green" },
  { name: "KUNING", duration: 5, selector: ".lamp-yellow" },
];

const timerEl = document.getElementById("timer");
const modeSwitchBtn = document.getElementById("modeSwitch");
const nextStateBtn = document.getElementById("nextStateBtn");
const emergencyBtn = document.getElementById("emergencyBtn");
const logList = document.getElementById("logList");

let currentIndex = 0;
let remainingTime = STATES[0].duration;
let isAutoMode = true;
let timerId = null;

function setActiveLamp() {
  document.querySelectorAll(".lamp").forEach((lamp) => {
    lamp.classList.remove("active");
  });
  const activeSelector = STATES[currentIndex].selector;
  const activeLamp = document.querySelector(activeSelector);
  if (activeLamp) {
    activeLamp.classList.add("active");
  }
}

function updateModeUI() {
  modeSwitchBtn.setAttribute("aria-pressed", String(isAutoMode));
  modeSwitchBtn.textContent = isAutoMode ? "Otomatis" : "Manual";
  nextStateBtn.disabled = isAutoMode;
  nextStateBtn.title = isAutoMode
    ? "Aktifkan mode manual untuk mengontrol state."
    : "";
}

function updateTimerDisplay() {
  timerEl.textContent = remainingTime.toString().padStart(2, "0");
}

function logTransition(from, to, reason = "") {
  const li = document.createElement("li");
  const timestamp = new Date().toLocaleTimeString("id-ID", {
    hour12: false,
  });
  let message = `State berubah dari ${from} → ${to}`;
  if (reason) {
    message += ` (${reason})`;
  }
  li.textContent = message;
  const timeSpan = document.createElement("span");
  timeSpan.textContent = timestamp;
  li.appendChild(timeSpan);
  logList.prepend(li);
}

function startTimer() {
  clearInterval(timerId);
  if (!isAutoMode) {
    return;
  }
  timerId = setInterval(() => {
    if (remainingTime > 0) {
      remainingTime -= 1;
      updateTimerDisplay();
    } else {
      goToNextState("Auto timer");
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function setState(index, reason) {
  const previousState = STATES[currentIndex].name;
  currentIndex = index;
  remainingTime = STATES[currentIndex].duration;
  setActiveLamp();
  updateTimerDisplay();
  if (previousState !== STATES[currentIndex].name || reason) {
    logTransition(previousState, STATES[currentIndex].name, reason);
  }
  if (isAutoMode) {
    startTimer();
  }
}

function goToNextState(reason) {
  const nextIndex = (currentIndex + 1) % STATES.length;
  setState(nextIndex, reason);
}

function toggleMode() {
  isAutoMode = !isAutoMode;
  updateModeUI();
  if (isAutoMode) {
    startTimer();
  } else {
    stopTimer();
  }
}

function handleNextState() {
  if (isAutoMode) {
    return;
  }
  goToNextState("Manual");
  stopTimer();
}

function handleEmergency() {
  if (STATES[currentIndex].name === "MERAH") {
    remainingTime = STATES[currentIndex].duration;
    updateTimerDisplay();
    return;
  }
  stopTimer();
  setState(0, "Emergency");
  if (!isAutoMode) {
    // keep timer paused in manual after emergency
    stopTimer();
  }
}

modeSwitchBtn.addEventListener("click", toggleMode);
nextStateBtn.addEventListener("click", handleNextState);
emergencyBtn.addEventListener("click", handleEmergency);

// Initialize UI
setActiveLamp();
updateTimerDisplay();
updateModeUI();
startTimer();
logTransition("—", STATES[currentIndex].name, "State awal");

