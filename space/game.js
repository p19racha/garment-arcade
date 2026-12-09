"use strict";

const get = id => document.getElementById(id);
const player = { x: 186, y: 122 };
const vectors = new Map([
  ["ArrowUp", [0, -1]], ["ArrowDown", [0, 1]], ["ArrowLeft", [-1, 0]], ["ArrowRight", [1, 0]]
]);
const storageKey = "galactic-discovery-v1";
const keys = new Set();
const pointers = new Map();
const joystick = document.querySelector(".joystick");
const brief = get("brief");
const body = get("brief-body");
const status = get("status");
const fullscreen = get("fullscreen");
const scans = new Set();
const completed = new Set();
let view = "intro";
let world = null;
let nearby = -1;
let frame = 0;
let previousTime = 0;
let returnFocus = null;
let reflection = "";

const clueId = (location, index) => location.id + "-" + index;
const hasScan = (index, location = world) => scans.has(clueId(location, index));
const scanCount = location => location.sites.filter((_, index) => hasScan(index, location)).length;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  const validScans = new Set(worlds.flatMap(location => location.sites.map((_, i) => clueId(location, i))));
  for (const id of Array.isArray(saved?.scans) ? saved.scans : []) if (validScans.has(id)) scans.add(id);
  for (const location of worlds) {
    if (Array.isArray(saved?.completed) && saved.completed.includes(location.id) && scanCount(location) === location.sites.length) {
      completed.add(location.id);
    }
  }
  if (typeof saved?.reflection === "string") reflection = saved.reflection;
} catch {
  // The game is still playable with an empty journal.
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      scans: [...scans].filter(id => id !== "practice-0"), completed: [...completed], reflection
    }));
  } catch {
    // The journal remains available in memory for this visit.
  }
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, className, callback) {
  const result = node("button", text, className);
  result.type = "button";
  result.addEventListener("click", callback);
  return result;
}

function clearInput() {
  keys.clear();
  pointers.clear();
}

function draw() {
  drawScene(view, world, player, nearby, hasScan);
}

function show(next, focus) {
  clearInput();
  cancelAnimationFrame(frame);
  view = next;
  get("arcade").dataset.view = next;
  get("intro").hidden = next !== "intro";
  get("destinations").hidden = next !== "map";
  get("flight").hidden = next !== "flight";
  get("flight-label").hidden = next !== "flight";
  get("log").hidden = next !== "journal";
  for (const id of ["map", "journal"]) {
    if (next === id) get(id).setAttribute("aria-current", "page");
    else get(id).removeAttribute("aria-current");
  }
  if (next === "map") renderMap();
  if (next === "journal") renderJournal();
  draw();
  if (focus) get(focus).focus();
}

function renderMap() {
  get("world-list").replaceChildren(...worlds.map(location => {
    const card = button("", "world", () => fly(location));
    const icon = node("span", "", "world-icon");
    icon.style.setProperty("--planet", location.color);
    icon.setAttribute("aria-hidden", "true");
    const info = node("span");
    info.append(
      node("span", location.name, "world-name"),
      node("span", location.type, "world-progress"),
      node("span", completed.has(location.id) ? "Mission complete" : scanCount(location) + " of 2 clues", "world-progress")
    );
    card.append(icon, info);
    return card;
  }));
}

function refreshFlight() {
  const amount = scanCount(world);
  get("progress").textContent = amount + "/" + world.sites.length + " clues";
  get("total").textContent = worlds.reduce((sum, location) => sum + scanCount(location), 0) + "/8";
  get("sites").replaceChildren(...world.sites.map((site, index) =>
    node("span", (hasScan(index) ? "✓ " : (index + 1) + " · ") + site.title)));
  get("activity").hidden = !world.activity || amount < world.sites.length;
  get("activity").textContent = completed.has(world.id) ? "Revisit the activity" : "Analyze your clues";
}

function fly(location) {
  world = location;
  nearby = -1;
  player.x = 186;
  player.y = 122;
  get("place").textContent = location.name;
  get("scan").classList.remove("ready");
  status.textContent = "Fly to a numbered site, then press Scan.";
  refreshFlight();
  show("flight", "scan");
  previousTime = performance.now();
  frame = requestAnimationFrame(tick);
}

function move(key, distance) {
  const [dx, dy] = vectors.get(key);
  player.x = Math.max(14, Math.min(W - 14, player.x + dx * distance));
  player.y = Math.max(37, Math.min(H - 15, player.y + dy * distance));
}

function updateRange() {
  const next = world.sites.findIndex(site => Math.hypot(site.x - player.x, site.y - player.y) <= 25);
  if (next === nearby) return;
  nearby = next;
  get("scan").classList.toggle("ready", next >= 0);
  status.textContent = next >= 0 ? world.sites[next].title + " in range." : "Fly to a numbered site, then press Scan.";
}

function tick(time) {
  const distance = Math.min((time - previousTime) / 1000, 0.04) * 142;
  previousTime = time;
  if (!brief.open) {
    for (const key of new Set([...keys, ...pointers.values()])) move(key, distance);
    updateRange();
  }
  draw();
  frame = requestAnimationFrame(tick);
}

function openBrief(title, ...content) {
  get("brief-title").textContent = title;
  body.replaceChildren(...content);
  if (!brief.open) {
    returnFocus = document.activeElement;
    clearInput();
    brief.showModal();
  }
  get("close").focus();
}

function scanWorld() {
  updateRange();
  if (nearby < 0) {
    status.textContent = "Fly closer to a numbered site to scan it.";
    return;
  }
  const site = world.sites[nearby];
  const firstClue = scans.size - Number(scans.has("practice-0")) === 0 && world !== practiceWorld;
  const fresh = !hasScan(nearby);
  scans.add(clueId(world, nearby));
  refreshFlight();
  save();
  const details = [node("p", site.fact)];
  if (site.simulated) details.unshift(node("p", "Fictional signal", "simulation"));
  if (firstClue) details.push(node("p", "You’ve started doing astrobiology, the study of life in the universe and how we might find it."));
  if (fresh && world !== practiceWorld) details.push(node("p", "Recorded in your Galactic Discovery Journal.", "simulation"));
  if (world === practiceWorld) {
    details.push(button("Open star map", "primary", () => { brief.close(); show("map", "map-title"); }));
  } else if (!get("activity").hidden && !completed.has(world.id)) {
    details.push(button("Analyze your clues", "primary", () => showActivity(world)));
  }
  openBrief(site.title, ...details);
}

function diagram(kind, round) {
  if (kind === "sort" || (kind === "telescope" && round > 0)) return null;
  const image = node("canvas", "", "diagram");
  image.width = 320;
  image.height = 90;
  image.setAttribute("role", "img");
  const ink = image.getContext("2d");
  ink.font = "12px monospace";
  ink.fillStyle = "#f9ddae";
  const trace = (y, points) => {
    ink.strokeStyle = "#98e0cb";
    ink.beginPath();
    ink.moveTo(43, y);
    for (const [x, offset] of points) ink.lineTo(x, y + offset);
    ink.lineTo(306, y);
    ink.stroke();
  };
  if (kind === "landscape") {
    image.setAttribute("aria-label", "Pixel illustration of a winding river and parallel sediment layers");
    ink.fillStyle = "#ba694e"; ink.fillRect(0,0,320,90);
    ink.strokeStyle = "#fcb180"; ink.lineWidth = 3;
    for (let y=18; y<90; y+=16) {
      ink.beginPath(); ink.moveTo(0,y); ink.lineTo(320,y-11); ink.stroke();
    }
    ink.strokeStyle = "#aee2ed"; ink.lineWidth = 10;
    ink.beginPath(); ink.moveTo(45,0); ink.lineTo(128,27); ink.lineTo(91,43); ink.lineTo(229,78); ink.lineTo(243,90); ink.stroke();
  } else if (kind === "radar") {
    image.setAttribute("aria-label", "Radar plot. A has one early spike, B has an early and a late spike, C is flat.");
    ["A","B","C"].forEach((label,i) => ink.fillText(label,13,20+i*28));
    trace(19, [[89,0],[98,-11],[107,0]]);
    trace(47, [[89,0],[98,-11],[107,0],[199,0],[208,-8],[217,0]]);
    trace(75, []);
  } else {
    image.setAttribute("aria-label", "Spectrum line positions. Reference: left, middle, far right. A: left, near left, far right. B: near left, middle, near right. C: left, middle, far right.");
    const stripes = [[104,166,261],[104,134,261],[134,166,212],[104,166,261]];
    ["REF","A","B","C"].forEach((label,i) => {
      const y = 5+i*21;
      ink.fillStyle="#f9ddae"; ink.fillText(label,7,y+10);
      ["#e2847d","#e8c077","#94c28c","#82b9d9","#b68acc"].forEach((color,j) => {
        ink.fillStyle=color; ink.fillRect(45+j*52,y,52,13);
      });
      ink.fillStyle="#201c2d";
      for (const x of stripes[i]) ink.fillRect(x,y,4,13);
    });
  }
  return image;
}

function showActivity(location, round = 0) {
  const task = location.activity;
  const question = task.rounds?.[round] ?? task;
  const feedback = node("p", "", "simulation");
  feedback.setAttribute("role", "status");
  const choices = node("div", "", "choices");
  const graphic = diagram(task.figure, round);
  const content = [];
  if (round === 0) content.push(node("p", task.prompt));
  if (task.rounds) content.push(node("p", question.prompt));
  if (graphic) content.push(graphic);
  for (const [index, option] of (question.options ?? task.options).entries()) {
    choices.append(button(option, "choice", () => {
      if (index !== question.answer) {
        feedback.textContent = question.hint;
        return;
      }
      if (round + 1 < (task.rounds?.length ?? 1)) {
        showActivity(location, round + 1);
        return;
      }
      completed.add(location.id);
      save();
      refreshFlight();
      openBrief("Mission complete", node("p", task.result),
        button("Open journal", "primary", () => { brief.close(); show("journal", "log-title"); }));
    }));
  }
  openBrief(task.title, ...content, choices, feedback);
}

function renderJournal() {
  const entries = get("entries");
  entries.replaceChildren(node("p", "Revisit your clues and mission notes."));
  for (const location of worlds) {
    const article = node("article");
    article.append(node("h3", location.name));
    if (!scanCount(location)) article.append(node("p", "Unexplored"));
    for (const [index, site] of location.sites.entries()) {
      if (!hasScan(index, location)) continue;
      const detail = node("details");
      detail.append(node("summary", site.title + (site.simulated ? " · Fictional" : "")), node("p", site.fact));
      article.append(detail);
    }
    if (completed.has(location.id)) article.append(node("p", location.activity.result));
    if (scanCount(location)) {
      const link = node("a", "Explore with NASA");
      link.href = location.source;
      article.append(link);
    }
    entries.append(article);
  }
  if (completed.size === worlds.length) {
    const section = node("section", "", "reflection");
    section.append(node("h3", "What would you investigate next?"),
      node("p", "You’ve explored all four worlds. Choose a question to keep in your journal."));
    const choices = node("div", "", "choices");
    const options = ["Where is there liquid water today?", "Which gases are in a distant planet’s air?", "What makes a radio signal repeat?"];
    for (const option of options) {
      const choice = button(option, "choice", () => {
        reflection = option;
        save();
        for (const item of choices.children) item.setAttribute("aria-pressed", String(item === choice));
      });
      choice.setAttribute("aria-pressed", String(reflection === option));
      choices.append(choice);
    }
    section.append(choices);
    entries.append(section);
  }
}

function setFullscreenLabel() {
  const label = document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen";
  fullscreen.setAttribute("aria-label", label);
  fullscreen.title = label;
}

async function toggleFullscreen() {
  if (!document.fullscreenEnabled) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // Keep the viewport-sized game usable if fullscreen is denied.
  }
}

get("play").addEventListener("click", () => {
  if (!document.fullscreenElement) void toggleFullscreen();
  show("map", "map-title");
});
fullscreen.addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", setFullscreenLabel);
get("map").addEventListener("click", () => show("map", "map-title"));
get("journal").addEventListener("click", () => show("journal", "log-title"));
get("practice").addEventListener("click", () => fly(practiceWorld));
get("scan").addEventListener("click", scanWorld);
get("activity").addEventListener("click", () => showActivity(world));
get("close").addEventListener("click", () => brief.close());
brief.addEventListener("close", () => {
  if (view === "flight" && returnFocus?.isConnected) returnFocus.focus();
});

for (const direction of joystick.querySelectorAll("button")) {
  direction.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    direction.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, direction.dataset.key);
    move(direction.dataset.key, 7);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    direction.addEventListener(type, event => pointers.delete(event.pointerId));
  }
  direction.addEventListener("click", event => {
    if (event.detail === 0) move(direction.dataset.key, 12);
  });
}

window.addEventListener("keydown", event => {
  if (view !== "flight" || brief.open) return;
  if (vectors.has(event.key)) {
    event.preventDefault();
    if (!keys.has(event.key)) move(event.key, 4);
    keys.add(event.key);
  }
  if (event.code === "Space" && !event.target.closest?.("button, a")) {
    event.preventDefault();
    if (!event.repeat) scanWorld();
  }
});
window.addEventListener("keyup", event => keys.delete(event.key));
window.addEventListener("blur", clearInput);
document.addEventListener("visibilitychange", clearInput);

const ua = navigator.userAgent;
const isPhone = !/iPad|Tablet/i.test(ua) && (
  navigator.userAgentData?.mobile === true || /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(ua)
);

if (isPhone) {
  get("phone-gate").hidden = true;
  get("arcade").hidden = false;
  fullscreen.hidden = !document.fullscreenEnabled || typeof document.documentElement.requestFullscreen !== "function";
  get("total").textContent = worlds.reduce((sum, location) => sum + scanCount(location), 0) + "/8";
  show("intro");
}
