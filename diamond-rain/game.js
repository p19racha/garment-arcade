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
const celebration = get("celebration");
const resume = get("resume");
const pumpButton = get("pump");
const gauge = get("gauge");
const growth = get("growth");
const chamberWindow = document.querySelector(".window");
const pressurePerTap = 8;
const pressureLossPerSecond = 22;
const crystalThreshold = 80;
const crystalSeconds = 4;
const celebrationDelay = 2400;
const next = get("next");
const fullscreen = get("fullscreen");
const records = new Map(worlds.map(world => [world.id,new Set()]));
let view = "intro";
let selected = null;
let frame = null;
let pressure = 0;
let sustained = 0;
let previousTime = 0;
let zone = 0;
let formed = false;
let diamondsGrown = 0;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const world of worlds) {
    const values = saved?.[world.id];
    if (Array.isArray(values)) for (const value of values) {
      if (Number.isInteger(value) && value >= 0 && value < settings.length) records.get(world.id).add(value);
    }
  }
  const completedWorlds = worlds.filter(world => records.get(world.id).has(2)).length;
  diamondsGrown = Number.isSafeInteger(saved?.diamondsGrown)
    ? Math.max(completedWorlds,saved.diamondsGrown) : completedWorlds;
} catch {
  // A fresh journal is available when storage is inaccessible or invalid.
}

function record(setting) {
  const found = records.get(selected.id);
  if(setting===2) {
    diamondsGrown++;
    updateDiamondCount();
  } else if(found.has(setting)) return;
  found.add(setting);
  try {
    const saved = Object.fromEntries(worlds.map(world => [world.id,[...records.get(world.id)]]));
    saved.diamondsGrown = diamondsGrown;
    localStorage.setItem(storageKey,JSON.stringify(saved));
  } catch {
    // Keep the session journal available even without writable storage.
  }
}

function updateDiamondCount() {
  get("diamond-count").textContent = String(diamondsGrown);
  get("journal-count").textContent = String(diamondsGrown);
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
  get("diamond-meter").classList.remove("celebrating");
  chamberWindow.classList.toggle("pumpable",nextView==="lab");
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
function updateGauge() {
  const rounded = Math.round(pressure);
  get("needle").style.transform = "rotate("+(180+pressure*1.8)+"deg)";
  gauge.setAttribute("aria-valuenow",String(rounded));
  gauge.setAttribute("aria-valuetext",zone===2?"Crystal zone":settings[zone]);
  growth.value = sustained;
}
function openLab(world) {
  selected = world;
  pressure = 0;
  sustained = 0;
  zone = 0;
  formed = false;
  pumpButton.textContent = "Tap to pump";
  updateGauge();
  get("lab-title").textContent = world.name+" lab";
  get("result").textContent = "Tap the chamber or use the pump button.";
  next.hidden = true;
  show("lab","lab-title");
}
function finishCrystal() {
  frame = null;
  formed = true;
  chamberWindow.classList.remove("pumpable");
  record(2);
  get("diamond-meter").classList.add("celebrating");
  draw({view,worlds,world:selected,progress:1,result:2});
  get("result").textContent = "Diamond grown! "+observations[2]+" Diamonds grown: "+diamondsGrown+". "+selected.fact;
  pumpButton.textContent = "Grow another";
  const other = worlds.find(world => world!==selected);
  const compared = records.get(other.id).has(2);
  next.textContent = compared ? "Compare in journal" : "Visit "+other.name;
  next.onclick = compared ? ()=>show("journal","log-title") : ()=>openLab(other);
  next.hidden = false;
  celebrate();
}
function celebrate() {
  if(!get("diamond-rain").children.length) {
    for(let i=0;i<38;i++) {
      const gem = make("span");
      gem.className = "rain-gem";
      gem.style.setProperty("--left",((i*53)%102-3)+"%");
      gem.style.setProperty("--top",((i*37)%103)+"%");
      gem.style.setProperty("--size",(10+(i*7)%21)+"px");
      gem.style.setProperty("--duration",(2.3+i%7*.25)+"s");
      gem.style.setProperty("--delay",(-((i*17)%33)/10)+"s");
      get("diamond-rain").append(gem);
    }
  }
  get("celebration-count").textContent = "Diamonds grown: "+diamondsGrown;
  resume.hidden = true;
  celebration.classList.remove("ready");
  celebration.showModal();
  setTimeout(()=>{
    celebration.classList.add("ready");
    resume.hidden = false;
  },celebrationDelay);
}
function updateZone() {
  const nextZone = pressure>=crystalThreshold ? 2 : pressure>=35 ? 1 : 0;
  if(nextZone===zone) return;
  const lostCrystalZone = zone===2 && nextZone<2;
  zone = nextZone;
  if(zone===1 && !lostCrystalZone) record(1);
  get("result").textContent = lostCrystalZone ? "Pressure fell. Tap to get back into the crystal zone." :
    zone===2 ? "Crystal zone reached. Keep tapping!" : observations[zone];
}
function tick(time) {
  const elapsed = Math.max(0,(time-previousTime)/1000);
  previousTime = time;
  const timeAbove = Math.max(0,(pressure-crystalThreshold)/pressureLossPerSecond);
  if(elapsed>.25) sustained=0;
  else if(zone===2) sustained = Math.min(crystalSeconds,sustained+Math.min(elapsed,timeAbove));
  pressure = Math.max(0,pressure-elapsed*pressureLossPerSecond);
  if(sustained>=crystalSeconds) {
    pressure = Math.max(crystalThreshold,pressure);
    updateGauge();
    finishCrystal();
    return;
  }
  updateZone();
  if(zone<2) sustained=0;
  updateGauge();
  if(!reduceMotion.matches) draw({view,worlds,world:selected,progress:pressure/100,result:Math.min(zone,1)});
  frame = pressure>0 ? requestAnimationFrame(tick) : null;
}
function pump() {
  if(view!=="lab" || formed) return;
  if(!records.get(selected.id).has(0)) {
    record(0);
    get("result").textContent = observations[0];
  }
  pressure = Math.min(100,pressure+pressurePerTap);
  updateZone();
  updateGauge();
  if(frame===null) {
    previousTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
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
  pumpButton.addEventListener("click",()=>{
    if(celebration.open) return;
    if(formed) {
      openLab(selected);
      pumpButton.focus({preventScroll:true});
    } else pump();
  });
  chamberWindow.addEventListener("click",pump);
  celebration.addEventListener("cancel",event=>event.preventDefault());
  resume.addEventListener("click",()=>{
    if(resume.hidden) return;
    celebration.close();
    get("result").focus({preventScroll:true});
  });
  updateDiamondCount();
  show("intro");
}
