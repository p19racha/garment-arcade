"use strict";

const get = id => document.getElementById(id);
const canvas = get("scene");
const ctx = canvas.getContext("2d");
const full = get("full");
const objects = [
  { name: "Cork", density: 0.24, floats: true, color: "#ca8254", fact: "Air trapped inside cork helps make it less dense than water." },
  { name: "Granite", density: 2.7, floats: false, color: "#9ba1b9", fact: "Granite packs more mass into the same space than water does." },
  { name: "Ice cube", density: 0.92, floats: true, color: "#a8e6f2", fact: "Water molecules spread out when they freeze. An ice cube takes up more space than the same mass of liquid water." },
  { name: "Pine block", density: 0.5, floats: true, color: "#e3a861", fact: "This dry pine block has tiny spaces in its wood. Different kinds of wood have different densities, so some woods can sink." },
  { name: "Glass marble", density: 2.5, floats: false, color: "#8ce0c3", fact: "Even a tiny glass marble sinks. Its size can be small while its density is greater than water’s." },
  { name: "Steel bolt", density: 7.8, floats: false, color: "#b8c5db", fact: "Solid steel is denser than water. A steel ship can float because its hollow hull holds a lot of air." },
  { name: "Clay ball", density: 1.8, floats: false, color: "#d48b87", fact: "This compact clay ball sinks. Shape clay into a bowl and it can push aside enough water to float." },
  { name: "Foil boat", floats: true, color: "#d7e7f6", fact: "A foil boat pushes aside water with its wide hull. Crumple the same foil tightly and it takes up less space, so it may sink." },
  { name: "Saturn", density: 0.69, floats: true, color: "#ffd167", fact: "Saturn is mostly hydrogen and helium. Averaged over the whole planet, it has about 69% of water’s density." }
];
let round = 0;
const tested = new Set();
let pendingGuess = null;
let dragStart = null;
let throwFrame = null;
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
function face(points,color) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for(const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}
function ring(x,y,rx,ry,front,color) {
  for(let step=0;step<=40;step++) {
    const angle=step*Math.PI/40;
    const dx=Math.cos(angle)*rx;
    const dy=Math.sin(angle)*ry*(front?1:-1);
    rect(x+dx,y+dy-dx*.22,3,2,color);
  }
}
function saturn(x,y,r) {
  ring(x,y,r*1.8,r*.53,false,"#9ab9cf");
  ring(x,y,r*1.55,r*.45,false,"#e3be8a");
  const bands=["#d57549","#e98c48","#ffe18a","#ffd060","#e98c48","#ffba57"];
  for(let i=-r;i<=r;i+=2) {
    const half=Math.floor(Math.sqrt(r*r-i*i));
    rect(x-half,y+i,half*2+1,2,bands[Math.min(5,Math.floor((i+r)/(2*r)*6))]);
  }
  for(let row=-r+4;row<r-3;row+=2) {
    const half=Math.floor(Math.sqrt(r*r-row*row));
    rect(x+half-4,y+row,4,2,"#934b514c");
  }
  ring(x,y,r*1.8,r*.53,true,"#a8dbe4");
  ring(x,y,r*1.55,r*.45,true,"#ffe2a3");
}
function tubBack() {
  face([[22,128],[227,115],[307,148],[99,174]],"#091c32");
  face([[29,107],[84,78],[272,78],[295,104],[246,136],[45,136]],"#344d68");
  face([[29,102],[82,74],[275,74],[298,99],[247,131],[41,131]],"#e8d9b8");
  face([[85,83],[270,83],[285,99],[243,123],[50,123],[42,103]],"#1d4666");
  face([[83,89],[268,89],[281,102],[244,125],[50,125],[44,106]],"#3c94bc");
  face([[83,89],[268,89],[274,95],[77,95],[51,109],[44,106]],"#86d4e1");
  for(let i=0;i<6;i++) rect(68+i*31,111-i%3*5,16+i%3*4,2,"#b6e9e4");
  face([[41,123],[246,123],[246,153],[53,153]],"#397a9fae");
  face([[246,123],[286,99],[278,132],[246,153]],"#286383b0");
  rect(57,153,16,7,"#c6b28e");
  rect(227,153,16,7,"#c6b28e");
}
function tubFront(y,splash) {
  if(y>102) {
    face([[43,123],[245,123],[283,102],[278,133],[245,151],[52,151]],"#388cb37a");
    for(let i=0;i<4;i++) rect(66+i*48,126+i%2*8,23,1,"#c1f5f384");
  }
  face([[38,120],[244,120],[244,126],[41,126]],"#f8ebce");
  face([[244,120],[295,95],[298,101],[244,128]],"#b9aa94");
  face([[44,151],[245,151],[278,132],[274,138],[245,157],[49,157]],"#e2d3b4");
  if(splash>0) for(let i=0;i<13;i++) {
    const spread=16+splash*45;
    const x=160+(i-6)*spread/6;
    const height=Math.sin(i*2.37)**2 * Math.sin(splash*Math.PI)*29;
    rect(x,107-height,2+i%3,2,"#c6f8f1");
  }
}
function box(y,color,top,side) {
  face([[145,y-6],[155,y-13],[177,y-13],[168,y-6]],top);
  face([[168,y-6],[177,y-13],[177,y+4],[168,y+11]],side);
  rect(145,y-6,23,17,color);
}
function draw(mode,item,y=56,splash=0) {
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
  tubBack();
  ring(160,110,Math.max(8,25-Math.abs(y-110)*.22),3,true,"#1f61788a");
  if(item.name==="Saturn") saturn(160,y,26);
  else if (item.name==="Cork" || item.name==="Pine block") {
    box(y,item.color,"#f2be86","#965e48"); rect(150,y+3,4,2,"#77482f");
  } else if (item.name==="Ice cube") {
    box(y,item.color,"#e7fcff","#5ba9cf"); rect(150,y-4,3,8,"#d0fcff");
  } else if (item.name==="Glass marble" || item.name==="Clay ball") {
    disc(160,y,13,"#614668"); disc(158,y-2,11,item.color); rect(153,y-6,5,3,"#fff0cb");
  } else if (item.name==="Steel bolt") {
    rect(149,y-12,22,8,item.color); rect(155,y-4,10,17,item.color);
    for(let i=0;i<4;i++) rect(156,y+i*4,9,2,"#576782");
  } else if (item.name==="Foil boat") {
    face([[139,y-4],[150,y-11],[180,y-11],[173,y-4]],"#f6fbff");
    face([[146,y-5],[153,y-8],[174,y-8],[169,y-5]],"#5c7992");
    face([[139,y-4],[173,y-4],[168,y+7],[147,y+7]],item.color);
    face([[173,y-4],[180,y-11],[176,y+0],[168,y+7]],"#8daac6");
  } else {
    rect(148,y-9,24,18,item.color); rect(153,y-13,15,4,item.color); rect(152,y,7,5,"#686f89");
  }
  tubFront(y,splash);
}
function button(label, callback) {
  const el=document.createElement("button");
  el.textContent=label;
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
function shelf() {
  if (throwFrame !== null) cancelAnimationFrame(throwFrame);
  throwFrame = null;
  pendingGuess = null;
  dragStart = null;
  draw("intro");
  get("shelf-menu").hidden=false;
  get("game-brand").hidden=true;
  get("tested").hidden=false;
  get("tested").textContent=tested.size+"/"+objects.length+" tested";
  const choices=objects.map((item,index)=>button((tested.has(item.name)?"✓ ":"")+item.name,()=>{
    round=index;
    predict();
  }));
  panel("GIANT BATHTUB","Choose what to throw","Pick any object. Come back to try another or reread a fact.",choices);
  get("actions").classList.add("shelf");
}
function predict() {
  get("actions").classList.remove("shelf");
  const item=objects[round];
  draw("tub",item);
  panel("MAKE A PREDICTION",item.name+" in the tub?",
    "Will it sink or float?",
    [button("Sink",()=>ready(false)),button("Float",()=>ready(true))]);
}
function ready(guess) {
  pendingGuess=guess;
  panel("READY TO THROW",objects[round].name,"Swipe the object toward the tub, or tap Throw.",
    [button("Throw",drop),button("Change prediction",()=>{
      pendingGuess=null;
      predict();
    })]);
}
function drop() {
  if(pendingGuess===null) return;
  const guess=pendingGuess;
  pendingGuess=null;
  const item=objects[round];
  panel("GIANT BATHTUB","Splash!","Watch what happens in the water.",[]);
  const end=item.floats?105:141;
  if(reducedMotion.matches) {
    draw("tub",item,end);
    reveal(guess,item);
    return;
  }
  const start=performance.now();
  function tick(now) {
    const t=Math.min(1,(now-start)/950);
    const fall=Math.min(1,t/.58);
    const settle=Math.max(0,(t-.58)/.42);
    const impact=item.floats?116:126;
    const y=t<.58?56+(impact-56)*fall*fall:impact+(end-impact)*settle;
    draw("tub",item,y,Math.max(0,(t-.43)/.57));
    if(t<1) throwFrame=requestAnimationFrame(tick);
    else {
      throwFrame=null;
      reveal(guess,item);
    }
  }
  throwFrame=requestAnimationFrame(tick);
}
function reveal(guess,item) {
  tested.add(item.name);
  get("tested").textContent=tested.size+"/"+objects.length+" tested";
  const result=item.name+" "+(item.floats?"floats!":"sinks!");
  const choices=[button("Throw again",predict)];
  if(item.name==="Saturn") choices.unshift(button("Zoom in on the rings",ringQuestion));
  panel("TEST RESULT",result,
    (guess===item.floats?"You predicted it! ":"The splash surprised you! ")+item.fact,
    choices);
  const density=get("density");
  density.replaceChildren();
  for(const sample of item.density ? [item,{name:"Water",density:1}] : []) {
    const row=document.createElement("div");
    row.className="density-row";
    const label=document.createElement("span"); label.textContent=sample.name;
    const bar=document.createElement("span"); bar.className="bar";
    const fill=document.createElement("i"); fill.style.width=(sample.density/Math.max(1,item.density)*100)+"%";
    const value=document.createElement("span"); value.textContent=sample.density.toFixed(2);
    bar.append(fill); row.append(label,bar,value); density.append(row);
  }
  const note=document.createElement("p");
  note.textContent=item.name==="Saturn"?"The planet-sized tub is imaginary. These bars compare average densities.":
    item.density?"Approximate values, with water set to 1. Density is how much mass fits in the same amount of space.":
    "The foil is denser than water. The boat’s hollow shape makes room for air and helps it float.";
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
    "The rings are mostly water ice, with rock and dust mixed in. Each piece orbits Saturn on its own. The main rings stretch across space, yet in many places they are only about 30 metres thick.",
    [button("Test more objects",shelf),button("Scan again",ringQuestion)]);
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
  get("shelf-menu").addEventListener("click",shelf);
  document.addEventListener("fullscreenchange",()=>full.setAttribute("aria-label",document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"));
  draw("intro");
  canvas.addEventListener("pointerdown",event=>{
    if(pendingGuess===null) return;
    dragStart={id:event.pointerId,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointerup",event=>{
    if(dragStart?.id!==event.pointerId || pendingGuess===null) return;
    if(event.clientY-dragStart.y>=18) drop();
    else draw("tub",objects[round]);
    dragStart=null;
  });
  canvas.addEventListener("pointermove",event=>{
    if(dragStart?.id!==event.pointerId || pendingGuess===null) return;
    const scale=canvas.height/canvas.getBoundingClientRect().height;
    draw("tub",objects[round],56+Math.max(0,Math.min(40,(event.clientY-dragStart.y)*scale)));
  });
  canvas.addEventListener("pointercancel",()=>{
    if(dragStart) draw("tub",objects[round]);
    dragStart=null;
  });
  get("play").addEventListener("click",()=>{
    if(!document.fullscreenElement) void toggleFullscreen();
    shelf();
  });
}
