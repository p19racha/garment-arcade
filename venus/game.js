"use strict";

const get = id => document.getElementById(id);
const year = 225;
const rotation = 243;
const missions = [
  {
    title:"Race the clocks", question:"Which finishes first on Venus: one orbit or one spin?",
    choices:["One orbit","One spin","Both together"], answer:0, end:rotation, step:45,
    summary:"At 225 Earth days, Venus has a birthday. Its first full spin finishes 18 Earth days later."
  },
  {
    title:"Four-spin challenge", question:"How many birthdays fit inside four full Venus spins?",
    choices:["Four","Five","Six"], answer:0, end:4*rotation, step:90,
    summary:"Four Venus spins take 972 Earth days. That fits four complete orbits and part of a fifth."
  },
  {
    title:"Light six candles", question:"When the sixth birthday arrives, how many full spins has Venus made?",
    choices:["Four","Five","Six"], answer:1, end:6*year, step:120,
    summary:"The sixth birthday arrives at 1,350 Earth days. Venus has completed five full spins and is partway through its sixth."
  }
];
const draw = createVenusArt(get("sky"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const completed = new Set();
let mission = 0;
let guess = null;
let day = 0;
let frame = null;

function button(label,callback) {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = label;
  node.addEventListener("click",callback);
  return node;
}
function screen(mode,heading,description,choices,showClock=false) {
  if(frame!==null) cancelAnimationFrame(frame);
  frame = null;
  get("eyebrow").textContent = mode;
  get("title").textContent = heading;
  get("prompt").textContent = description;
  get("actions").replaceChildren(...choices);
  get("clock").hidden = !showClock;
  get("fact-cards").hidden = true;
  get("result").hidden = true;
  get("title").focus({preventScroll:true});
  draw({isClock:showClock,day,year,rotation});
}
function partyMap() {
  screen("VENUS BIRTHDAY PARTY","Choose a challenge","Each completed orbit lights a birthday candle.",
    missions.map((item,index)=>button((completed.has(index)?"✓ ":"")+item.title,()=>predict(index))));
}
function facts() {
  screen("TIME FACTS","What counts as a day?","In the challenges, a Venus day means one full spin.",[]);
  get("fact-cards").hidden = false;
}
function predict(index) {
  mission=index;
  day=0;
  const item=missions[index];
  screen("MAKE A PREDICTION",item.title,item.question,
    item.choices.map((label,choice)=>button(label,()=>run(choice))));
}
function showClock(at, celebration=false) {
  get("days").textContent = String(at);
  get("birthdays").textContent = String(Math.floor(at/year));
  get("spins").textContent = String(Math.floor(at/rotation));
  for(const [id,period] of [["orbit",year],["spin",rotation]]) {
    const remainder = at%period;
    const phase = at>0&&remainder===0 ? period : remainder;
    get(id).value=phase;
    get(id+"-text").textContent=phase+" / "+period;
  }
  draw({isClock:true,day:at,year,rotation,celebration});
}
function run(choice) {
  guess=choice;
  day=0;
  const advanceButton=button("Advance time",advance);
  advanceButton.className="advance";
  screen("TIME MACHINE",missions[mission].title,"Tap to move time forward. Watch both clocks.",[advanceButton],true);
  showClock(0);
}
function milestone(at) {
  const result=get("result");
  const birthday=at%year===0;
  const spin=at%rotation===0;
  if(birthday||spin) {
    const parts=[];
    if(birthday) parts.push("Birthday "+at/year+"! Venus finished another orbit.");
    if(spin) parts.push("Spin "+at/rotation+" complete!");
    result.textContent=parts.join(" ");
    result.hidden=false;
  } else result.hidden=true;
}
function complete() {
  const item=missions[mission];
  completed.add(mission);
  const choices=[button("Play again",()=>predict(mission))];
  choices.push(mission<missions.length-1?button("Next challenge",()=>predict(mission+1)):button("Time facts",facts));
  screen(mission===2?"SIX CANDLES LIT":"CHALLENGE COMPLETE",
    mission===2?"Happy birthday, Venus!":item.title,item.summary,choices,true);
  showClock(day,mission===2);
  get("result").textContent=guess===item.answer?"You predicted it!":"The clocks showed a different answer.";
  get("result").hidden=false;
}
function advance() {
  if(frame!==null) return;
  const item=missions[mission];
  const start=day;
  const target=Math.min(start+item.step,item.end,(Math.floor(start/year)+1)*year,(Math.floor(start/rotation)+1)*rotation);
  function finish() {
    frame=null;
    day=target;
    showClock(day);
    if(day>=item.end) complete();
    else milestone(day);
  }
  if(reduced.matches) { finish(); return; }
  const clicked=performance.now();
  function tick(now) {
    const fraction=Math.min(1,(now-clicked)/250);
    if(fraction===1) finish();
    else {
      showClock(Math.floor(start+(target-start)*fraction));
      frame=requestAnimationFrame(tick);
    }
  }
  frame=requestAnimationFrame(tick);
}
async function toggleFullscreen() {
  if(!document.fullscreenEnabled) return;
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The game continues inside the phone viewport.
  }
}
const ua=navigator.userAgent;
const phone=!/iPad|Tablet/i.test(ua)&&(navigator.userAgentData?.mobile===true||
  /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(ua));
if(phone) {
  get("gate").hidden=true;
  get("game").hidden=false;
  get("full").hidden=!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=="function";
  get("full").addEventListener("click",toggleFullscreen);
  document.addEventListener("fullscreenchange",()=>get("full").setAttribute("aria-label",
    document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"));
  get("play").addEventListener("click",()=>{
    if(!document.fullscreenElement) void toggleFullscreen();
    get("brand").hidden=true;
    get("menu").hidden=false;
    partyMap();
  });
  get("missions").addEventListener("click",partyMap);
  get("facts").addEventListener("click",facts);
  draw({});
}
