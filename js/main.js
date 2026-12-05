"use strict";

// Coordenadas em unidades de tecla mantêm os quatro blocos na mesma escala.
const keys = [];
function addKey(code, label, x, y, width = 1, height = 1, extraClass = "") {
  keys.push({ code, label, x, y, width, height, extraClass });
}
function addRow(items, x, y) {
  for (const [code, label, width = 1] of items) {
    addKey(code, label, x, y, width);
    x += width;
  }
}

addKey("Escape", "Esc", 0, 0);
for (let i = 1; i <= 12; i++) {
  addKey(`F${i}`, `F${i}`, 1.5 + i + Math.floor((i - 1) / 4) * .25, 0);
}
addRow([["PrintScreen", "PrtSc"], ["ScrollLock", "ScrLk"], ["Pause", "Pause"]], 15.5, 0);
// Alguns teclados enviam NumpadComma por uma tecla numérica adicional.
addKey("NumpadComma", "Num ,", 19, 0);
addRow([
  ["Backquote", "'\n\""], ["Digit1", "1\n!"], ["Digit2", "2\n@"], ["Digit3", "3\n#"],
  ["Digit4", "4\n$"], ["Digit5", "5\n%"], ["Digit6", "6\n¨"], ["Digit7", "7\n&"],
  ["Digit8", "8\n*"], ["Digit9", "9\n("], ["Digit0", "0\n)"], ["Minus", "-\n_"],
  ["Equal", "=\n+"], ["Backspace", "Backspace", 2]
], 0, 1.25);
addRow([
  ["Tab", "Tab", 1.5], ["KeyQ", "Q"], ["KeyW", "W"], ["KeyE", "E"], ["KeyR", "R"],
  ["KeyT", "T"], ["KeyY", "Y"], ["KeyU", "U"], ["KeyI", "I"], ["KeyO", "O"], ["KeyP", "P"],
  ["BracketLeft", "´\n`"], ["BracketRight", "[\n{"]
], 0, 2.25);
addKey("Enter", "Enter", 13.5, 2.25, 1.5, 2, "iso-enter");
addRow([
  ["CapsLock", "Caps Lock", 1.75], ["KeyA", "A"], ["KeyS", "S"], ["KeyD", "D"],
  ["KeyF", "F"], ["KeyG", "G"], ["KeyH", "H"], ["KeyJ", "J"], ["KeyK", "K"],
  ["KeyL", "L"], ["Semicolon", "Ç"], ["Quote", "~\n^"], ["Backslash", "]\n}"]
], 0, 3.25);
addRow([
  ["ShiftLeft", "Shift", 1.25], ["IntlBackslash", "\\\n|"], ["KeyZ", "Z"], ["KeyX", "X"],
  ["KeyC", "C"], ["KeyV", "V"], ["KeyB", "B"], ["KeyN", "N"], ["KeyM", "M"],
  ["Comma", ",\n<"], ["Period", ".\n>"], ["Slash", ";\n:"], ["IntlRo", "/\n?"],
  ["ShiftRight", "Shift", 1.75]
], 0, 4.25);
addRow([
  ["ControlLeft", "Ctrl", 1.25], ["MetaLeft", "Win", 1.25], ["AltLeft", "Alt", 1.25],
  ["Space", "Espaço", 6.25], ["AltRight", "AltGr", 1.25], ["MetaRight", "Win", 1.25],
  ["ContextMenu", "Menu", 1.25], ["ControlRight", "Ctrl", 1.25]
], 0, 5.25);
addRow([["Insert", "Ins"], ["Home", "Home"], ["PageUp", "PgUp"]], 15.5, 1.25);
addRow([["Delete", "Del"], ["End", "End"], ["PageDown", "PgDn"]], 15.5, 2.25);
addKey("ArrowUp", "↑", 16.5, 4.25);
addRow([["ArrowLeft", "←"], ["ArrowDown", "↓"], ["ArrowRight", "→"]], 15.5, 5.25);
addRow([["NumLock", "Num\nLock"], ["NumpadDivide", "/"], ["NumpadMultiply", "*"], ["NumpadSubtract", "-"]], 19, 1.25);
addRow([["Numpad7", "7"], ["Numpad8", "8"], ["Numpad9", "9"]], 19, 2.25);
addKey("NumpadAdd", "+", 22, 2.25, 1, 2);
addRow([["Numpad4", "4"], ["Numpad5", "5"], ["Numpad6", "6"]], 19, 3.25);
addRow([["Numpad1", "1"], ["Numpad2", "2"], ["Numpad3", "3"]], 19, 4.25);
addKey("NumpadEnter", "Enter", 22, 4.25, 1, 2);
addRow([["Numpad0", "0", 2], ["NumpadDecimal", ".\n,"]], 19, 5.25);

const keyboard = document.getElementById("keyboard");
const viewport = document.getElementById("keyboard-viewport");
const layoutSelect = document.getElementById("layout");
const sizeSelect = document.getElementById("size");
const keyboardTitle = document.getElementById("keyboard-title");
const elements = new Map();
const labels = {
  us: {
    Backquote: "`\n~", Digit6: "6\n^", Minus: "-\n_", Equal: "=\n+",
    BracketLeft: "[\n{", BracketRight: "]\n}", Semicolon: ";\n:",
    Quote: "'\n\"", Backslash: "\\\n|", Slash: "/\n?", AltRight: "Alt", NumpadDecimal: "."
  },
  uk: {
    Backquote: "`\n¬", Digit2: "2\n\"", Digit3: "3\n£", Digit6: "6\n^",
    Minus: "-\n_", Equal: "=\n+", BracketLeft: "[\n{", BracketRight: "]\n}",
    Semicolon: ";\n:", Quote: "'\n@", Backslash: "#\n~", Slash: "/\n?", NumpadDecimal: "."
  },
  pt: {
    Backquote: "\\\n|", Digit2: "2\n\"", Digit3: "3\n#", Digit6: "6\n&",
    Digit7: "7\n/", Digit8: "8\n(", Digit9: "9\n)", Digit0: "0\n=",
    Minus: "'\n?", Equal: "«\n»", BracketLeft: "+\n*", BracketRight: "´\n`",
    Semicolon: "Ç", Quote: "º\nª", Backslash: "~\n^", IntlBackslash: "<\n>",
    Comma: ",\n;", Period: ".\n:", Slash: "-\n_", NumpadDecimal: ","
  }
};
let keyboardWidth = 1104;
let keyboardHeight = 300;

const currentCount = document.getElementById("current-count");
const maxCount = document.getElementById("max-count");
const totalCount = document.getElementById("total-count");
const lastKey = document.getElementById("last-key");
const lastDetails = document.getElementById("last-details");
const chatterStatus = document.getElementById("chatter-status");
const warning = document.getElementById("warning");
const historyList = document.getElementById("history-list");
const historyEmpty = document.getElementById("history-empty");
const captureButton = document.getElementById("capture");
const soundButton = document.getElementById("sound");
const themeButton = document.getElementById("theme");
const pressed = new Set();
const lastReleased = new Map();
const history = [];
let maximum = 0;
let total = 0;
let capturing = true;
let soundEnabled = false;
let audioContext;

function resizeKeyboard() {
  const scale = Math.min(1, viewport.clientWidth / keyboardWidth);
  keyboard.style.transform = `scale(${scale})`;
  viewport.style.height = `${keyboardHeight * scale}px`;
}

function renderKeyboard() {
  const layout = layoutSelect.value;
  const size = sizeSelect.value;
  const layoutName = layoutSelect.options[layoutSelect.selectedIndex].text;
  const sizeName = sizeSelect.options[sizeSelect.selectedIndex].text;
  const selectedKeys = keys.map(key => ({ ...key }));

  if (layout !== "abnt2") {
    for (const key of selectedKeys) {
      if (labels[layout][key.code] !== undefined) key.label = labels[layout][key.code];
      if (key.code === "ShiftRight") {
        key.x = 12.25;
        key.width = 2.75;
      }
      if (layout === "us" && key.code === "ShiftLeft") key.width = 2.25;
      if (layout === "us" && key.code === "Backslash") {
        key.x = 13.5;
        key.y = 2.25;
        key.width = 1.5;
      }
      if (layout === "us" && key.code === "Enter") {
        key.x = 12.75;
        key.y = 3.25;
        key.width = 2.25;
        key.height = 1;
        key.extraClass = "";
      }
    }
  }

  const visibleKeys = selectedKeys.filter(key => {
    if (layout !== "abnt2" && (key.code === "IntlRo" || key.code === "NumpadComma")) return false;
    if (layout === "us" && key.code === "IntlBackslash") return false;
    if (size === "tkl" && key.x >= 19) return false;
    if (size === "60" && (key.x >= 15 || (key.y === 0 && key.code !== "Escape") || key.code === "Backquote")) return false;
    return true;
  });

  keyboardWidth = (size === "100" ? 23 : size === "tkl" ? 18.5 : 15) * 48;
  keyboardHeight = size === "60" ? 240 : 300;
  keyboard.style.width = `${keyboardWidth}px`;
  keyboard.style.height = `${keyboardHeight}px`;
  keyboardTitle.textContent = `Teclado ${layoutName} · ${sizeName}`;
  keyboard.setAttribute("aria-label", `Representação visual do teclado ${layoutName}, tamanho ${sizeName}`);
  keyboard.replaceChildren();
  elements.clear();
  for (const key of visibleKeys) {
    const element = document.createElement("div");
    element.className = `key ${key.extraClass}`.trim();
    element.dataset.code = key.code;
    element.textContent = key.label;
    element.style.setProperty("--x", key.x);
    element.style.setProperty("--y", size === "60" && key.code !== "Escape" ? key.y - 1.25 : key.y);
    element.style.setProperty("--w", key.width);
    element.style.setProperty("--h", key.height);
    keyboard.appendChild(element);
    elements.set(key.code, element);
  }
  resizeKeyboard();
}

function clearPressed() {
  for (const code of pressed) {
    elements.get(code)?.classList.remove("pressed");
  }
  pressed.clear();
  currentCount.textContent = "0";
}

function setCapture(active) {
  capturing = active;
  if (!active) {
    clearPressed();
    lastReleased.clear();
  }
  captureButton.setAttribute("aria-pressed", String(active));
  captureButton.textContent = active ? "Captura ativa" : "Captura pausada";
}

function playClick() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    soundEnabled = false;
    soundButton.setAttribute("aria-pressed", "false");
    soundButton.textContent = "Som: indisponível";
    warning.textContent = "O áudio não é compatível com este navegador.";
    return;
  }
  audioContext ||= new AudioContext();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {
      warning.textContent = "Não foi possível iniciar o áudio. Verifique as permissões do navegador.";
    });
  }
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(900, now);
  oscillator.frequency.exponentialRampToValueAtTime(180, now + .025);
  gain.gain.setValueAtTime(.035, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .035);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + .035);
}

function updateHistory(label) {
  history.push(label);
  if (history.length > 15) history.shift();
  historyList.replaceChildren(...history.map(item => {
    const entry = document.createElement("li");
    entry.textContent = item;
    return entry;
  }));
  historyEmpty.hidden = history.length > 0;
}

document.addEventListener("keydown", event => {
  if (event.code === "KeyK" && event.ctrlKey && event.shiftKey && !event.repeat) {
    event.preventDefault();
    setCapture(!capturing);
    return;
  }
  if (!capturing) return;
  // Os controles continuam operáveis quando já estão em foco.
  if (event.target instanceof HTMLSelectElement ||
      (event.target instanceof HTMLButtonElement && ["Tab", "Enter", "Space"].includes(event.code))) return;
  event.preventDefault();
  if (event.repeat || pressed.has(event.code)) return;

  const now = performance.now();
  const releasedAt = lastReleased.get(event.code);
  const element = elements.get(event.code);
  if (releasedAt !== undefined && now - releasedAt < 50) {
    const interval = (now - releasedAt).toFixed(1);
    chatterStatus.textContent = `Possível defeito: ${event.code}`;
    warning.textContent = `Possível chattering em ${event.code}: ${interval} ms entre soltura e novo pressionamento.`;
    element?.classList.add("chatter");
  }
  pressed.add(event.code);
  element?.classList.add("pressed");
  maximum = Math.max(maximum, pressed.size);
  total++;
  currentCount.textContent = String(pressed.size);
  maxCount.textContent = String(maximum);
  totalCount.textContent = String(total);
  lastKey.textContent = event.key === " " ? "Espaço" : event.key;
  lastDetails.textContent = `code: ${event.code} · keyCode: ${event.keyCode}`;
  updateHistory(event.key === " " ? "Espaço" : event.key);
  if (soundEnabled) playClick();
});

document.addEventListener("keyup", event => {
  if (!pressed.has(event.code)) return;
  event.preventDefault();
  pressed.delete(event.code);
  lastReleased.set(event.code, performance.now());
  const element = elements.get(event.code);
  element?.classList.remove("pressed");
  element?.classList.add("tested");
  currentCount.textContent = String(pressed.size);
});

// Ao perder o foco, o navegador pode não receber os eventos de soltura.
window.addEventListener("blur", () => {
  clearPressed();
  lastReleased.clear();
});
window.addEventListener("resize", resizeKeyboard);
captureButton.addEventListener("click", () => setCapture(!capturing));
soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.textContent = soundEnabled ? "Som: ligado" : "Som: desligado";
  if (soundEnabled) playClick();
});
themeButton.addEventListener("click", () => {
  const light = document.documentElement.dataset.theme !== "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  themeButton.setAttribute("aria-pressed", String(light));
  themeButton.textContent = light ? "Tema: claro" : "Tema: escuro";
});
function resetTest() {
  clearPressed();
  lastReleased.clear();
  history.length = 0;
  maximum = 0;
  total = 0;
  for (const element of elements.values()) element.classList.remove("tested", "chatter");
  maxCount.textContent = "0";
  totalCount.textContent = "0";
  lastKey.textContent = "—";
  lastDetails.textContent = "code: — · keyCode: —";
  chatterStatus.textContent = "Nenhum alerta";
  warning.textContent = "";
  historyList.replaceChildren();
  historyEmpty.hidden = false;
}

function changeLayout() {
  resetTest();
  renderKeyboard();
}

document.getElementById("reset").addEventListener("click", resetTest);
layoutSelect.addEventListener("change", changeLayout);
sizeSelect.addEventListener("change", changeLayout);
renderKeyboard();
