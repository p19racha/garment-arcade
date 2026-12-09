"use strict";

const get = id => document.getElementById(id);
const worlds = [
  {
    id:"uranus", name:"Uranus", subtitle:"Pale blue-green ice giant", rings:true,
    palette:["#95dbd7","#75c2c9","#a9e5dc","#6cabc9"], mantle:"#549baa",
    fact:"Like Neptune, Uranus contains methane, a molecule made from carbon and hydrogen. Methane also helps give Uranus its blue-green tint."
  },
  {
    id:"neptune", name:"Neptune", subtitle:"The farthest planet from the Sun", rings:false,
    palette:["#94b9eb","#799ed9","#a5ccf3","#647fc5"], mantle:"#5d76b9",
    fact:"A long way below Neptune’s cold clouds, pressure and temperature rise. The diamonds in this model sink deeper inside the planet."
  }
];
const settings = ["Low","High","Extreme"];
const observations = [
  "The carbon stays scattered.",
  "The sample compresses. The carbon still looks like a cluster.",
  "Carbon atoms form a repeating crystal pattern in the simulation. The crystals sink deeper."
];
const storageKey = "diamond-rain-lab-v1";
const draw = createDiamondArt(get("scene"));
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const pressure = get("pressure");
const test = get("test");
const next = get("next");
const fullscreen = get("fullscreen");
const records = new Map(worlds.map(world => [world.id,new Set()]));
let view = "intro";
let selected = null;
let frame = null;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const world of worlds) {
    const values = saved?.[world.id];
    if (Array.isArray(values)) for (const value of values) {
      if (Number.isInteger(value) && value >= 0 && value < settings.length) records.get(world.id).add(value);
    }
  }
} catch {
  // A fresh journal is available when storage is inaccessible or invalid.
}

function record(setting) {
  records.get(selected.id).add(setting);
  try {
    const saved = Object.fromEntries(worlds.map(world => [world.id,[...records.get(world.id)]]));
    localStorage.setItem(storageKey,JSON.stringify(saved));
  } catch {
    // Keep the session journal available even without writable storage.
  }
}

function make(tag,text) {
  const node = document.createElement(tag);
  if(text) node.textContent = text;
  return node;
}
function renderMap() {
  get("planets").replaceChildren(...worlds.map(world => {
    const button = make("button");
    button.type = "button";
    const count = records.get(world.id).size;
    button.append(make("strong",world.name),
      make("small",world.subtitle),make("small",count+"/3 settings tested"));
    button.addEventListener("click",()=>openLab(world));
    return button;
  }));
}
function renderJournal() {
  get("entries").replaceChildren(...worlds.map(world => {
    const card = make("article");
    card.className = "entry";
    const tests = records.get(world.id);
    card.append(make("h3",world.name));
    if (!tests.size) card.append(make("p","No samples tested yet."));
    else {
      const notes = make("ul");
      for(let i=0;i<settings.length;i++) {
        if(tests.has(i)) notes.append(make("li",settings[i]+" pressure. "+observations[i]));
      }
      card.append(notes);
      if(tests.has(2)) card.append(make("p",world.fact));
    }
    return card;
  }));
}
function show(nextView, focus) {
  if(frame!==null) cancelAnimationFrame(frame);
  frame = null;
  pressure.disabled = false;
  test.disabled = false;
  view = nextView;
  get("intro").hidden = view!=="intro";
  get("brand").hidden = view!=="intro";
  get("nav").hidden = view==="intro";
  get("destinations").hidden = view!=="map";
  get("experiment").hidden = view!=="lab";
  get("scene-label").hidden = view!=="lab";
  get("log").hidden = view!=="journal";
  for (const id of ["map","journal"]) {
    if(view===id) get(id).setAttribute("aria-current","page");
    else get(id).removeAttribute("aria-current");
  }
  if(view==="map") renderMap();
  if(view==="journal") renderJournal();
  draw({view,worlds,world:selected});
  if(focus) get(focus).focus({preventScroll:true});
}
function updatePressure() {
  const value = settings[Number(pressure.value)];
  get("pressure-label").textContent = value;
  pressure.setAttribute("aria-valuetext",value);
}
function openLab(world) {
  selected = world;
  pressure.value = "0";
  updatePressure();
  get("lab-title").textContent = world.name+" lab";
  get("result").textContent = "Choose a pressure and test the sample.";
  next.hidden = true;
  show("lab","lab-title");
}
function finishTest(setting) {
  frame = null;
  record(setting);
  pressure.disabled = false;
  test.disabled = false;
  get("result").textContent = observations[setting]+(setting===2?" "+selected.fact:"");
  if(setting===2) {
    const other = worlds.find(world => world!==selected);
    const compared = records.get(other.id).has(2);
    next.textContent = compared ? "Compare in journal" : "Visit "+other.name;
    next.onclick = compared ? ()=>show("journal","log-title") : ()=>openLab(other);
    next.hidden = false;
  }
}
function testSample() {
  const setting = Number(pressure.value);
  next.hidden = true;
  if(reduceMotion.matches) {
    draw({view,worlds,world:selected,progress:1,result:setting});
    finishTest(setting);
    return;
  }
  pressure.disabled = true;
  test.disabled = true;
  get("result").textContent = "Testing at "+settings[setting].toLowerCase()+" pressure…";
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1,(now-start)/950);
    draw({view,worlds,world:selected,progress,result:setting});
    if(progress<1) frame = requestAnimationFrame(tick);
    else finishTest(setting);
  }
  frame = requestAnimationFrame(tick);
}
async function toggleFullscreen() {
  if(!document.fullscreenEnabled) return;
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The phone layout remains available inside the browser.
  }
}
const ua = navigator.userAgent;
const phone = !/iPad|Tablet/i.test(ua) && (navigator.userAgentData?.mobile===true ||
  /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(ua));
if(phone) {
  get("gate").hidden = true;
  get("game").hidden = false;
  fullscreen.hidden = !document.fullscreenEnabled || typeof document.documentElement.requestFullscreen!=="function";
  fullscreen.addEventListener("click",toggleFullscreen);
  document.addEventListener("fullscreenchange",()=>fullscreen.setAttribute("aria-label",
    document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"));
  get("play").addEventListener("click",()=>{
    if(!document.fullscreenElement) void toggleFullscreen();
    show("map","map-title");
  });
  get("map").addEventListener("click",()=>show("map","map-title"));
  get("journal").addEventListener("click",()=>show("journal","log-title"));
  pressure.addEventListener("input",updatePressure);
  test.addEventListener("click",testSample);
  show("intro");
}
