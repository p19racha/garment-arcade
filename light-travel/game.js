"use strict";

const get = id => document.getElementById(id);
const stops = [
  { id: "orbit", distance: "Low Earth orbit", age: "A fraction of a second", title: "Earth right below you",
    fact: "Your ship has just lifted off. Earth is so close that its light reaches you almost instantly." },
  { id: "moon", distance: "One lunar distance", age: "About 1.3 seconds", title: "Earth a heartbeat ago",
    fact: "From about as far away as the Moon, light from Earth takes about 1.3 seconds to arrive." },
  { id: "one", distance: "1 light-year", age: "1 year", title: "Last year’s Earth",
    fact: "A light-year is the distance light travels in one year. This light left Earth a year ago." },
  { id: "rome", distance: "2,000 light-years", age: "2,000 years", title: "A glimpse of ancient Rome",
    fact: "About 2,000 years ago, ancient Rome was a busy city filled with markets, temples, and public baths." },
  { id: "ice", distance: "20,000 light-years", age: "20,000 years", title: "Earth in the Ice Age",
    fact: "Huge ice sheets covered parts of North America and northern Europe." },
  { id: "after", distance: "65 million light-years", age: "65 million years", title: "Earth after the impact",
    fact: "Non-bird dinosaurs had already died out. Birds survived, and mammals spread into new habitats." },
  { id: "dinos", distance: "67 million light-years", age: "67 million years", title: "Earth with dinosaurs",
    fact: "Non-bird dinosaurs still lived on Earth, shortly before the mass extinction around 66 million years ago." }
];
const draw = lightTravelArt(get("sky"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const storageKey = "alien-observatory-photos-v1";
const collection = new Set();
let position = 0;
let looking = false;
let flight = null;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) for (const stop of stops) if (saved.includes(stop.id)) collection.add(stop.id);
} catch {
  // The photo log remains available in memory for this visit.
}

function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, callback) {
  const el = make("button", text);
  el.type = "button";
  el.addEventListener("click", callback);
  return el;
}
function show(mode, title, prompt, choices = []) {
  if (flight !== null) cancelAnimationFrame(flight);
  flight = null;
  get("eyebrow").textContent = mode;
  get("title").textContent = title;
  get("prompt").textContent = prompt;
  get("result").hidden = true;
  get("actions").replaceChildren(...choices);
  get("journal").hidden = true;
  get("distance").hidden = true;
  get("telescope-controls").hidden = true;
  get("screen-label").hidden = true;
  get("title").focus({ preventScroll: true });
}
function updateCount() {
  get("count").textContent = collection.size + "/" + stops.length;
}
function showShip(focus) {
  const stop = stops[position];
  get("eyebrow").textContent = looking ? "TELESCOPE VIEW" : "SPACESHIP COCKPIT";
  get("title").textContent = looking ? stop.title : "Look back at Earth";
  get("prompt").textContent = looking
    ? "Light travel time: " + stop.age + ". " + stop.fact
    : "Open the telescope to see Earth, or fly farther to find older light.";
  get("distance").hidden = false;
  get("telescope-controls").hidden = false;
  get("screen-label").hidden = !looking;
  get("range").textContent = stop.distance;
  get("closer").disabled = position === 0;
  get("farther").disabled = position === stops.length - 1;
  get("telescope").disabled = false;
  get("telescope").textContent = looking ? "Back to cockpit" : "Look through telescope";
  get("telescope").setAttribute("aria-pressed", String(looking));
  get("capture").hidden = !looking;
  get("capture").textContent = collection.has(stop.id) ? "Postcard saved ✓" : "Save postcard";
  get("capture").disabled = collection.has(stop.id);
  get("result").hidden = true;
  get("actions").replaceChildren(...(collection.size === stops.length
    ? [button("Play the light challenge", quiz)] : []));
  draw({ view: looking ? "scope" : "ship", id: stop.id, distance: position });
  if (focus) get(focus).focus({ preventScroll: true });
}
function returnToShip() {
  show("SPACESHIP COCKPIT", "Look back at Earth", "");
  showShip("title");
}
function fly(direction) {
  const target = position + direction;
  if (flight !== null || target < 0 || target >= stops.length) return;
  const previous = position;
  function land() {
    flight = null;
    position = target;
    showShip(direction > 0
      ? (position === stops.length - 1 ? "telescope" : "farther")
      : (position === 0 ? "telescope" : "closer"));
  }
  if (reduced.matches) {
    land();
    return;
  }
  for (const id of ["closer", "farther", "telescope", "capture"]) get(id).disabled = true;
  get("screen-label").hidden = true;
  get("title").textContent = direction > 0 ? "Flying farther from Earth…" : "Flying closer to Earth…";
  get("result").textContent = "Travel time skipped.";
  get("result").hidden = false;
  const start = performance.now();
  function tick(time) {
    const progress = Math.min(1, (time - start) / 650);
    draw({ view: "ship", distance: previous + (target - previous) * progress, travel: progress });
    if (progress < 1) flight = requestAnimationFrame(tick);
    else land();
  }
  flight = requestAnimationFrame(tick);
}
function capture() {
  const stop = stops[position];
  if (!looking || flight !== null || collection.has(stop.id)) return;
  collection.add(stop.id);
  try { localStorage.setItem(storageKey, JSON.stringify([...collection])); } catch {
    // The photo can still be viewed and counted during this visit.
  }
  updateCount();
  showShip();
  get("result").textContent = "Saved " + stop.title + " to your photo log.";
  get("result").hidden = false;
}
function journal() {
  const photos = get("photos");
  photos.replaceChildren(...stops.filter(stop => collection.has(stop.id)).map(stop => {
    const card = make("article", "", "entry");
    card.append(make("h3", stop.title), make("p", stop.distance + " · " + stop.age + " of light travel"), make("p", stop.fact));
    return card;
  }));
  const choices = [button("Return to spaceship", returnToShip)];
  if (collection.size === stops.length) choices.push(button("Play the light challenge", quiz));
  show("PHOTO LOG", "Earth’s photo log", collection.size
    ? "Postcards from your telescope." : "Look through the telescope and save your first postcard.", choices);
  get("journal").hidden = false;
  draw({ view: "ship", distance: position });
}
function quiz() {
  const choices = ["65 million light-years", "67 million light-years"].map((label, index) => button(label, () => {
    if (index === 1) {
      show("LIGHT TRAVEL CHALLENGE", "Time detective!",
        "The light reaching the farther stop left Earth before the extinction.",
        [button("Return to spaceship", returnToShip), button("Open photo log", journal)]);
    } else {
      get("result").textContent = "That light left Earth more recently. Try the farther stop.";
      get("result").hidden = false;
    }
  }));
  show("LIGHT TRAVEL CHALLENGE", "Which stop sees dinosaurs?",
    "Pick the distance that receives light from before the extinction 66 million years ago.", choices);
  draw({ view: "ship", distance: position });
}
async function fullscreen() {
  if (!document.fullscreenEnabled) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The phone layout works in the browser viewport.
  }
}
const ua = navigator.userAgent;
const phone = !/iPad|Tablet/i.test(ua) && (navigator.userAgentData?.mobile === true ||
  /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(ua));
if (phone) {
  get("gate").hidden = true;
  get("game").hidden = false;
  get("full").hidden = !document.fullscreenEnabled || typeof document.documentElement.requestFullscreen !== "function";
  get("full").addEventListener("click", fullscreen);
  document.addEventListener("fullscreenchange", () => get("full").setAttribute("aria-label",
    document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen"));
  get("play").addEventListener("click", () => {
    if (!document.fullscreenElement) void fullscreen();
    get("brand").hidden = true;
    get("nav").hidden = false;
    returnToShip();
  });
  updateCount();
  get("route").addEventListener("click", returnToShip);
  get("log").addEventListener("click", journal);
  get("closer").addEventListener("click", () => fly(-1));
  get("farther").addEventListener("click", () => fly(1));
  get("telescope").addEventListener("click", () => {
    if (flight !== null) return;
    looking = !looking;
    showShip("telescope");
  });
  get("capture").addEventListener("click", capture);
  draw({ view: "intro" });
}
