"use strict";

const get = id => document.getElementById(id);
const canvas = get("scene");
const ctx = canvas.getContext("2d");
const full = get("full");
const objects = [
  { name: "Cork", density: 0.24, floats: true, color: "#ca8254", fact: "Air trapped inside cork helps make it less dense than water." },
  { name: "Granite", density: 2.7, floats: false, color: "#9ba1b9", fact: "Granite packs more mass into the same space than water does." },
  { name: "Saturn", density: 0.69, floats: true, color: "#ffd167", fact: "Saturn is mostly hydrogen and helium. Averaged over the whole planet, it has about 69% of water’s density." }
];
let round = 0;
let animation = 0;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function disc(x,y,r,color) {
  for(let row=-r;row<=r;row+=2) {
    const half=Math.floor(Math.sqrt(r*r-row*row));
    rect(x-half,y+row,half*2+1,2,color);
  }
}
function saturn(x,y,r) {
  const bands=["#d57549","#e98c48","#ffe18a","#ffd060","#e98c48","#ffba57"];
  for(let i=-r;i<=r;i+=2) {
    const half=Math.floor(Math.sqrt(r*r-i*i));
    rect(x-half,y+i,half*2+1,2,bands[Math.min(5,Math.floor((i+r)/(2*r)*6))]);
  }
  for (let i=-r*1.65;i<=r*1.65;i+=2) {
    const offset = Math.abs(i)/(r*1.65);
    const line = y + i*.18 + (1-offset)*r*.33;
    if(i < -r*.75 || i > r*.75 || line > y) {
      rect(x+i,line,3,3,"#9bd3e0");
      rect(x+i,line+4,3,2,"#e7d7a3");
    }
  }
}
function draw(mode,item,y=56,ripple=0) {
  rect(0,0,320,180,"#102640");
  for(let i=0;i<55;i++) rect(i*73%320,i*41%171,i%9===0?3:1,1,i%9===0?"#ffda86":"#7299bb");
  disc(270,39,11,"#9bcbdc"); disc(274,35,10,"#102640");
  if(mode==="rings") {
    saturn(150,92,47);
    for(let i=0;i<42;i++) {
      const x=31+i*53%260, row=117+(i*19%34);
      rect(x,row,2+i%4,2+i%3,i%5===0?"#b88867":"#c6edf5");
    }
    return;
  }
  if(mode==="intro") {
    saturn(160,72,40);
    for(let i=0;i<5;i++) rect(105-i*4,121+i*6,110+i*8,2,i%2?"#397d9f":"#83cbda");
    return;
  }
  rect(28,104,264,58,"#ede2c6"); rect(42,110,236,43,"#3682af");
  rect(37,115,246,7,"#76c8da"); rect(49,162,19,7,"#c2b497"); rect(252,162,19,7,"#c2b497");
  if(item.name==="Saturn") saturn(160,y,26);
  else if (item.name==="Cork") {
    rect(146,y-9,28,19,item.color); rect(149,y-6,22,3,"#ebae79"); rect(153,y+3,4,3,"#77482f");
  } else {
    rect(148,y-9,24,18,item.color); rect(153,y-13,15,4,item.color); rect(152,y,7,5,"#686f89");
  }
  if(y>=100) {
    ctx.fillStyle="#78ccde55"; ctx.fillRect(43,116,234,32);
    for(let i=0;i<4;i++) rect(59+i*55,119+i%2*5,27+(ripple%9),2,"#9fdfeb");
  }
}
function button(label, callback, primary=false) {
  const el=document.createElement("button");
  el.textContent=label;
  if(primary) el.className="gold";
  el.addEventListener("click",callback);
  return el;
}
function panel(stage,title,prompt,choices,focus=true) {
  get("stage").textContent=stage;
  get("title").textContent=title;
  get("prompt").textContent=prompt;
  get("density").hidden=true;
  get("source").hidden=true;
  get("actions").replaceChildren(...choices);
  if(focus) get("title").focus();
}
function predict() {
  const item=objects[round];
  draw("tub",item);
  panel("GIANT BATHTUB · "+(round+1)+"/3",item.name+" in the tub?",
    round===0?"Start with cork. What will it do in water?": "Will "+item.name.toLowerCase()+" sink or float?",
    [button("Sink",()=>drop(false)),button("Float",()=>drop(true),true)]);
}
function drop(guess) {
  const item=objects[round];
  panel("GIANT BATHTUB","Splash!","Watch what happens in the water.",[]);
  const end=item.floats?109:140;
  if(reducedMotion.matches) {
    draw("tub",item,end);
    reveal(guess,item);
    return;
  }
  const start=performance.now();
  function tick(now) {
    const t=Math.min(1,(now-start)/850);
    const y=56+(end-56)*t*t+Math.sin(t*Math.PI*5)*Math.max(0,t-.55)*4;
    draw("tub",item,y,now/36);
    if(t<1) animation=requestAnimationFrame(tick);
    else reveal(guess,item);
  }
  animation=requestAnimationFrame(tick);
}
function reveal(guess,item) {
  const result=item.name+" "+(item.floats?"floats!":"sinks!");
  panel("TEST RESULT",result,
    (guess===item.floats?"You predicted it! ":"The splash surprised you! ")+item.fact,
    [button(round===2?"Zoom in on the rings":"Try the next object",round===2?ringQuestion:()=>{round++;predict()},true)]);
  const density=get("density");
  density.replaceChildren();
  for(const sample of [item,{name:"Water",density:1}]) {
    const row=document.createElement("div");
    row.className="density-row";
    const label=document.createElement("span"); label.textContent=sample.name;
    const bar=document.createElement("span"); bar.className="bar";
    const fill=document.createElement("i"); fill.style.width=(sample.density/Math.max(1,item.density)*100)+"%";
    const value=document.createElement("span"); value.textContent=sample.density.toFixed(2);
    bar.append(fill); row.append(label,bar,value); density.append(row);
  }
  const note=document.createElement("p");
  note.textContent=round===2?"The planet-sized tub is imaginary. These bars compare real average densities.":"Density tells you how much mass is packed into the same amount of space.";
  density.append(note);
  density.hidden=false;
}
function ringQuestion() {
  draw("rings");
  panel("RING SCANNER","What’s in the rings?","Zoom in and guess what those tiny pieces are.",
    ["Solid gold","Mostly ice and some rock","Clouds of steam"].map((label,index)=>button(label,()=>{
      if(index===1) finish();
      else get("prompt").textContent="Try again. The scanner sees frozen water sparkling around tiny rocky pieces.";
    })));
}
function finish() {
  panel("DISCOVERY COMPLETE","A swirl of ice and rock",
    "Saturn’s rings are made mostly of water ice, mixed with rock and dust. The pieces range from tiny grains to chunks bigger than a house.",
    [button("Play again",()=>{cancelAnimationFrame(animation);round=0;predict()},true)]);
  get("source").hidden=false;
}
async function toggleFullscreen() {
  if(!document.fullscreenEnabled) return;
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The game still uses the available viewport.
  }
}
const ua=navigator.userAgent;
const phone=!/iPad|Tablet/i.test(ua) && (navigator.userAgentData?.mobile===true || /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(ua));
if(phone) {
  get("gate").hidden=true;
  get("game").hidden=false;
  full.hidden=!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=="function";
  full.addEventListener("click",toggleFullscreen);
  document.addEventListener("fullscreenchange",()=>full.setAttribute("aria-label",document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"));
  draw("intro");
  get("play").addEventListener("click",()=>{
    if(!document.fullscreenElement) void toggleFullscreen();
    predict();
  });
}
