const WALLETS = [
  {
    name: "Bitcoin (BTC)",
    address: "bc1q7ng44gyl437uz4s80phjn0qnpq4k45k79p7axd",
    link: "bitcoin:bc1q7ng44gyl437uz4s80phjn0qnpq4k45k79p7axd?message=donations",
  },
  {
    name: "Monero (XMR)",
    address: "89v1AKC8MiBNthgj1okJFdLt9FeEjxbyX2VA8CCgQgLcRcoG27dfXMQKLwPAHEQZWNa1Pv5Y82mMKCH24DgDyFYvD98AYYp",
    link: "monero:89v1AKC8MiBNthgj1okJFdLt9FeEjxbyX2VA8CCgQgLcRcoG27dfXMQKLwPAHEQZWNa1Pv5Y82mMKCH24DgDyFYvD98AYYp",
  },
];
const LATEST_RELEASE = "https://api.github.com/repos/h1roaki/superoverlay-public/releases/latest";

// the japanese page is in a folder of its own and uses the same pictures
const IMAGES = new URL("images/", document.currentScript.src).href;

const LOOKS = [
  ["violet", "Midnight, violet", "#a040ff"],
  ["pink", "Default, pink", "#ff409f"],
  ["streaks", "Blue Streaks", "linear-gradient(135deg, #0b32b8, #8fc4ff, #5b35ff)"],
  ["blue", "Default, blue", "#0a66ff"],
  ["mint", "Midnight, mint", "#1fcc9d"],
  ["orange", "Default, orange", "#ff7a26"],
  ["light", "Soft, light", "#ede7e1"],
];
const prefersStill = matchMedia("(prefers-reduced-motion: reduce)").matches;

const fan = document.getElementById("fan");
const dots = document.getElementById("dots");
let currentLook = "blue";

async function pickLook(look) {
  currentLook = look;
  for (const button of [...fan.children, ...dots.children]) {
    button.setAttribute("aria-pressed", button.dataset.look === look);
  }
  const panels = [...document.querySelectorAll("img[data-panel]")];
  const addressOf = (panel) => `${IMAGES}${panel.dataset.panel}-${look}.webp`;
  // waits for all pictures, so the panels change together
  await Promise.allSettled(panels.map((panel) => {
    const picture = new Image();
    picture.src = addressOf(panel);
    return picture.decode();
  }));
  if (look !== currentLook) {
    return;
  }
  for (const panel of panels) {
    panel.src = addressOf(panel);
  }
  document.documentElement.dataset.look = look;
  sessionStorage.setItem("look", look);
}

function addButton(place, look, name) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.look = look;
  button.setAttribute("aria-label", name);
  button.setAttribute("aria-pressed", look === currentLook);
  button.addEventListener("click", () => pickLook(look));
  place.append(button);
  return button;
}

LOOKS.forEach(([look, name, color], index) => {
  addButton(dots, look, name).style.setProperty("--own", color);
  const button = addButton(fan, look, name);
  button.style.setProperty("--away", index - 3);
  button.style.setProperty("--depth", Math.abs(index - 3));
  const picture = document.createElement("img");
  picture.src = `${IMAGES}watch-${look}.webp`;
  picture.width = 800;
  picture.height = 948;
  picture.alt = "";
  picture.loading = "lazy";
  button.append(picture);
});
// on phones the row of looks scrolls and starts at its middle
fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2;

// the look stays when the language changes
const savedLook = sessionStorage.getItem("look");
if (savedLook && savedLook !== currentLook) {
  pickLook(savedLook);
}

// the panels move a little against the pointer, near ones more
const scene = document.querySelector(".scene");
const target = { x: 0, y: 0 };
const place = { x: 0, y: 0 };
let isMoving = false;

function moveScene() {
  place.x += (target.x - place.x) * 0.09;
  place.y += (target.y - place.y) * 0.09;
  scene.style.setProperty("--x", place.x.toFixed(4));
  scene.style.setProperty("--y", place.y.toFixed(4));
  isMoving = Math.abs(target.x - place.x) + Math.abs(target.y - place.y) > 0.002;
  if (isMoving) {
    requestAnimationFrame(moveScene);
  }
}

if (!prefersStill && matchMedia("(hover: hover)").matches) {
  document.querySelector(".hero").addEventListener("pointermove", (event) => {
    target.x = 0.5 - event.clientX / innerWidth;
    target.y = (0.5 - event.clientY / innerHeight) * 0.6;
    if (!isMoving) {
      isMoving = true;
      requestAnimationFrame(moveScene);
    }
  });
}

// widths are in pixels of the keyboard picture, whose keys are 96 wide with gaps of 10
const PICTURE = { width: 1972, height: 766 };
const KEY = 96;
const GAP = 10;
const LEFT = 24;
const ROWS = [
  { top: 222, keys: "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace:201" },
  { top: 328, keys: "Tab:149 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash:148" },
  { top: 434, keys: "CapsLock:176 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter:227" },
  { top: 540, keys: "ShiftLeft:229 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight:280" },
  { top: 646, keys: "ControlLeft:149 MetaLeft:122 AltLeft:122 Space:760 AltRight:122 ContextMenu ControlRight:148" },
];
const lights = document.getElementById("lights");
const board = document.querySelector(".board");
const lightOf = new Map();

for (const row of ROWS) {
  let left = LEFT;
  for (const entry of row.keys.split(" ")) {
    const [code, ownWidth] = entry.split(":");
    const width = Number(ownWidth ?? KEY);
    const light = document.createElement("b");
    light.style.left = `${(left / PICTURE.width) * 100}%`;
    light.style.top = `${(row.top / PICTURE.height) * 100}%`;
    light.style.width = `${(width / PICTURE.width) * 100}%`;
    light.style.height = `${(KEY / PICTURE.height) * 100}%`;
    lights.append(light);
    lightOf.set(code, light);
    left += width + GAP;
  }
}

function flash(code) {
  const light = lightOf.get(code);
  light?.classList.add("on");
  setTimeout(() => light?.classList.remove("on"), 140);
}

let lastPress = 0;
addEventListener("keydown", (event) => {
  lastPress = Date.now();
  lightOf.get(event.code)?.classList.add("on");
});
addEventListener("keyup", (event) => lightOf.get(event.code)?.classList.remove("on"));
addEventListener("blur", () => {
  for (const light of lightOf.values()) {
    light.classList.remove("on");
  }
});
board.addEventListener("pointerdown", (event) => {
  lastPress = Date.now();
  for (const [code, light] of lightOf) {
    const area = light.getBoundingClientRect();
    const isInside = event.clientX >= area.left && event.clientX <= area.right
      && event.clientY >= area.top && event.clientY <= area.bottom;
    if (isInside) {
      flash(code);
    }
  }
});

// the keyboard types by itself while nobody else does
const DEMO = [..."NIHONGO"].map((letter) => `Key${letter}`);
let demoIndex = 0;
let isBoardVisible = false;
const boardWatcher = new IntersectionObserver(([entry]) => {
  isBoardVisible = entry.isIntersecting;
});
boardWatcher.observe(board);
if (!prefersStill) {
  setInterval(() => {
    if (isBoardVisible && Date.now() - lastPress > 4000) {
      flash(DEMO[demoIndex]);
      demoIndex = (demoIndex + 1) % DEMO.length;
    }
  }, 260);
}

const support = document.getElementById("support");
const downloadStatus = document.getElementById("download-status");
const downloadAgain = document.getElementById("download-again");
const downloadPage = document.getElementById("download-page");

// the name of the setup has its version, so only github knows the newest address
async function findSetup() {
  const response = await fetch(LATEST_RELEASE);
  if (!response.ok) {
    throw new Error(`github answered ${response.status}`);
  }
  const release = await response.json();
  return release.assets.find((file) => file.name.endsWith("-setup.exe")).browser_download_url;
}

function openSupport() {
  downloadStatus.hidden = true;
  downloadAgain.hidden = true;
  downloadPage.hidden = true;
  support.showModal();
}

async function download(event) {
  event.preventDefault();
  openSupport();
  try {
    // the page stays open, because github sends the setup as a file to save
    const setup = await findSetup();
    location.href = setup;
    downloadStatus.hidden = false;
    downloadAgain.querySelector("a").href = setup;
    downloadAgain.hidden = false;
  } catch {
    downloadPage.hidden = false;
  }
}

for (const link of document.querySelectorAll("[data-download]")) {
  link.addEventListener("click", download);
}
for (const button of document.querySelectorAll("[data-support]")) {
  button.addEventListener("click", openSupport);
}
support.querySelector(".close").addEventListener("click", () => support.close());
support.addEventListener("click", (event) => {
  // the dialog itself is only hit outside of its content
  if (event.target === support) {
    support.close();
  }
});

const wallets = document.getElementById("wallets");
for (const wallet of WALLETS) {
  const row = document.createElement("div");
  const name = document.createElement("b");
  const address = document.createElement("a");
  name.textContent = wallet.name;
  address.textContent = wallet.address;
  address.href = wallet.link;
  row.append(name, address);
  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = wallets.dataset.copy;
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(wallet.address);
    copy.textContent = wallets.dataset.copied;
    setTimeout(() => {
      copy.textContent = wallets.dataset.copy;
    }, 2000);
  });
  row.append(copy);
  wallets.append(row);
}
