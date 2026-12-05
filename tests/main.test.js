"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

class MockElement {
  constructor(tagName = "DIV") {
    this.tagName = tagName;
    this.children = [];
    this.dataset = {};
    this.attributes = new Map();
    this.listeners = new Map();
    this.style = { setProperty() {} };
    this.hidden = false;
    this.textContent = "";
    this._classes = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => this._classes.add(name)),
      remove: (...names) => names.forEach(name => this._classes.delete(name)),
      contains: name => this._classes.has(name)
    };
  }

  set className(value) {
    this._classes = new Set(value.split(/\s+/).filter(Boolean));
  }

  get className() {
    return Array.from(this._classes).join(" ");
  }

  appendChild(child) {
    this.children.push(child);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  dispatch(type, event = {}) {
    const dispatched = {
      target: this,
      repeat: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      ...event
    };
    this.listeners.get(type)?.(dispatched);
    return dispatched;
  }
}

function createApp() {
  let now = 0;
  const ids = new Map();
  for (const id of [
    "keyboard", "keyboard-viewport", "keyboard-title", "layout", "size",
    "current-count", "max-count", "total-count", "last-key", "last-details",
    "chatter-status", "chatter-list", "warning", "theme", "reset"
  ]) {
    ids.set(id, new MockElement());
  }
  ids.get("layout").options = [
    { text: "ABNT2 (Brasil)" }, { text: "ANSI (Estados Unidos)" },
    { text: "ISO (Reino Unido)" }, { text: "ISO (Portugal)" }
  ];
  ids.get("layout").value = "abnt2";
  ids.get("layout").selectedIndex = 0;
  ids.get("size").options = [
    { text: "100%" }, { text: "TKL" }, { text: "60%" }
  ];
  ids.get("size").value = "100";
  ids.get("size").selectedIndex = 0;
  ids.get("keyboard-viewport").clientWidth = 1104;
  ids.get("keyboard-viewport").clientHeight = 300;

  const document = {
    body: new MockElement("BODY"),
    documentElement: { dataset: { theme: "dark" } },
    getElementById: id => ids.get(id),
    createElement: tagName => new MockElement(tagName.toUpperCase()),
    addEventListener: MockElement.prototype.addEventListener,
    dispatch: MockElement.prototype.dispatch
  };
  document.listeners = new Map();
  const windowListeners = new Map();
  const window = {
    addEventListener: (type, listener) => windowListeners.set(type, listener)
  };
  class MockSelectElement extends MockElement {}
  class MockButtonElement extends MockElement {}

  const context = {
    document,
    window,
    HTMLSelectElement: MockSelectElement,
    HTMLButtonElement: MockButtonElement,
    HTMLElement: MockElement,
    performance: { now: () => now },
    setTimeout,
    clearTimeout
  };
  const source = readFileSync(path.join(__dirname, "..", "js", "main.js"), "utf8");
  vm.runInNewContext(source, context, { filename: "js/main.js" });

  return {
    ids,
    keys: () => new Map(ids.get("keyboard").children.map(element => [element.dataset.code, element])),
    keydown(code, key = code, keyCode = 0, repeat = false) {
      return document.dispatch("keydown", { code, key, keyCode, repeat });
    },
    keyup(code) {
      return document.dispatch("keyup", { code });
    },
    setTime(value) {
      now = value;
    },
    blur() {
      windowListeners.get("blur")();
    }
  };
}

test("registra pressionamentos, ignora repetição e atualiza os estados", () => {
  const app = createApp();
  const keys = app.keys();

  app.setTime(10);
  const firstPress = app.keydown("KeyA", "a", 65);
  app.keydown("KeyA", "a", 65, true);
  app.setTime(20);
  app.keydown("KeyB", "b", 66);

  assert.equal(firstPress.defaultPrevented, true);
  assert.equal(app.ids.get("current-count").textContent, "2");
  assert.equal(app.ids.get("max-count").textContent, "2");
  assert.equal(app.ids.get("total-count").textContent, "2");
  assert.equal(app.ids.get("last-key").textContent, "b");
  assert.equal(app.ids.get("last-details").textContent, "code: KeyB · keyCode: 66");
  assert.equal(keys.get("KeyA").classList.contains("pressed"), true);

  app.setTime(30);
  app.keyup("KeyA");
  assert.equal(keys.get("KeyA").classList.contains("pressed"), false);
  assert.equal(keys.get("KeyA").classList.contains("tested"), true);
  assert.equal(app.ids.get("current-count").textContent, "1");
});

test("reset limpa métricas, tecla testada e tecla pressionada", () => {
  const app = createApp();
  app.setTime(10);
  app.keydown("KeyA", "a", 65);
  app.setTime(20);
  app.keyup("KeyA");
  app.ids.get("reset").dispatch("click");

  const key = app.keys().get("KeyA");
  assert.equal(app.ids.get("current-count").textContent, "0");
  assert.equal(app.ids.get("max-count").textContent, "0");
  assert.equal(app.ids.get("total-count").textContent, "0");
  assert.equal(app.ids.get("last-key").textContent, "—");
  assert.equal(key.classList.contains("pressed"), false);
  assert.equal(key.classList.contains("tested"), false);
});

test("sinaliza chattering e remove a marca após cinco recuperações", () => {
  const app = createApp();
  app.setTime(10);
  app.keydown("KeyA", "a", 65);
  app.setTime(20);
  app.keyup("KeyA");
  app.setTime(69);
  app.keydown("KeyA", "a", 65);

  assert.match(app.ids.get("warning").textContent, /KeyA/);
  assert.equal(app.keys().get("KeyA").classList.contains("chatter"), true);
  assert.equal(app.ids.get("chatter-list").hidden, false);

  app.setTime(70);
  app.keyup("KeyA");
  for (let count = 0; count < 5; count++) {
    app.setTime(120 + count * 51);
    app.keydown("KeyA", "a", 65);
    app.setTime(121 + count * 51);
    app.keyup("KeyA");
  }

  assert.equal(app.ids.get("chatter-list").hidden, true);
  assert.equal(app.keys().get("KeyA").classList.contains("chatter"), false);
  assert.equal(app.ids.get("warning").textContent, "");
});

test("perder o foco limpa teclas pressionadas", () => {
  const app = createApp();
  app.keydown("KeyA", "a", 65);
  app.blur();

  assert.equal(app.ids.get("current-count").textContent, "0");
  assert.equal(app.keys().get("KeyA").classList.contains("pressed"), false);
  assert.equal(app.ids.get("total-count").textContent, "1");
});
