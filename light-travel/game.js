"use strict";

const get=id=>document.getElementById(id);
const stops=[
  {id:"moon",distance:"About one lunar distance",age:"1.3 seconds",title:"Earth a heartbeat ago",target:2,
    fact:"From about as far away as the Moon, Earth’s light takes about 1.3 seconds to arrive."},
  {id:"one",distance:"1 light-year",age:"1 year",title:"Last year’s Earth",target:6,
    fact:"A light-year measures distance. It takes exactly one year for light to cross one light-year."},
  {id:"ice",distance:"20,000 light-years",age:"20,000 years",title:"Earth in the Ice Age",target:1,
    fact:"Around 20,000 years ago, huge ice sheets covered parts of North America and northern Europe."},
  {id:"after",distance:"65 million light-years",age:"65 million years",title:"Earth after the impact",target:7,
    fact:"By 65 million years ago, non-bird dinosaurs had already died out. Birds survived, and mammals spread into new habitats."},
  {id:"dinos",distance:"67 million light-years",age:"67 million years",title:"Earth with dinosaurs",target:3,
    fact:"Non-bird dinosaurs still lived on Earth 67 million years ago, shortly before the mass extinction around 66 million years ago."}
];
const draw=lightTravelArt(get("sky"));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const storageKey="alien-observatory-photos-v1";
const collection=new Set();
let view="intro";
let position=0;
let flight=null;

try {
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(Array.isArray(saved)) for(const stop of stops) if(saved.includes(stop.id)) collection.add(stop.id);
} catch {
  // The photo log stays playable in memory when storage is unavailable.
}

function make(tag,text,className) {
  const node=document.createElement(tag);
  if(text) node.textContent=text;
  if(className) node.className=className;
  return node;
}
function button(text,callback) {
  const el=make("button",text);
  el.type="button";
  el.addEventListener("click",callback);
  return el;
}
function show(next,title,prompt,choices=[]) {
  if(flight!==null) cancelAnimationFrame(flight);
  flight=null;
  view=next;
  get("eyebrow").textContent={
    map:"FLIGHT MAP",scope:"TELESCOPE",photo:"POSTCARD CAPTURED",journal:"PHOTO LOG",quiz:"LIGHT TRAVEL CHALLENGE"
  }[next]??"ALIEN OBSERVATORY";
  get("title").textContent=title;
  get("prompt").textContent=prompt;
  get("result").hidden=true;
  get("actions").replaceChildren(...choices);
  get("distance").hidden=next!=="scope" && next!=="photo";
  get("tuning").hidden=next!=="scope";
  get("journal").hidden=next!=="journal";
  get("screen-label").hidden=next!=="photo";
  get("closer").disabled=position===0;
  get("farther").disabled=position===stops.length-1;
  get("range").textContent=stops[position].distance;
  get("title").focus({preventScroll:true});
  draw({view,index:position});
}
function route() {
  show("map","Choose a viewing station","Fly closer or farther to compare the light that reaches the telescope.",
    stops.map((stop,index)=>button((collection.has(stop.id)?"✓ ":"")+stop.distance,()=>fly(index))));
}
function fly(index) {
  if(index<0||index>=stops.length) return;
  position=index;
  get("aim").value="4";
  show("scope","Find Earth’s signal","Line up the telescope marker with the signal, then scan.");
  tune();
  if(reduced.matches) return;
  get("scan").disabled=true;
  get("left").disabled=true;
  get("right").disabled=true;
  get("aim").disabled=true;
  const start=performance.now();
  function tick(time) {
    const progress=Math.min(1,(time-start)/350);
    draw({view,index:position,aim:Number(get("aim").value),target:stops[position].target,travel:progress});
    if(progress<1) flight=requestAnimationFrame(tick);
    else {
      flight=null;
      tune();
    }
  }
  flight=requestAnimationFrame(tick);
}
function tune() {
  const target=stops[position].target, aim=Number(get("aim").value);
  const aligned=aim===target;
  get("aim").disabled=false;
  get("left").disabled=aim===0;
  get("right").disabled=aim===8;
  get("scan").disabled=!aligned;
  get("signal").textContent=aligned?"Signal locked. Scan Earth!":aim>target?"Signal is to the left.":"Signal is to the right.";
  draw({view,index:position,aim,target});
}
function steer(step) {
  if(view!=="scope"||flight!==null) return;
  const input=get("aim");
  input.value=String(Math.max(0,Math.min(8,Number(input.value)+step)));
  tune();
}
function scan() {
  if(view!=="scope"||flight!==null||Number(get("aim").value)!==stops[position].target) return;
  const stop=stops[position];
  collection.add(stop.id);
  get("count").textContent=collection.size+"/"+stops.length;
  try {localStorage.setItem(storageKey,JSON.stringify([...collection]));} catch {}
  const choices=[button("Open photo log",journal)];
  if(collection.size===stops.length) choices.push(button("Play the light challenge",quiz));
  show("photo",stop.title,"Light travel time: "+stop.age+". "+stop.fact,choices);
}
function journal() {
  const photos=get("photos");
  photos.replaceChildren(...stops.filter(stop=>collection.has(stop.id)).map(stop=>{
    const card=make("article","","entry");
    card.append(make("h3",stop.title),make("p",stop.distance+" · "+stop.age+" of light travel"),make("p",stop.fact));
    return card;
  }));
  const choices=collection.size===stops.length?[button("Play the light challenge",quiz)]:[];
  show("journal","Earth’s photo log",collection.size?"Postcards from each station you scanned.":"Scan Earth from a station to add your first postcard.",choices);
}
function quiz() {
  const choices=["65 million light-years","67 million light-years"].map((label,index)=>button(label,()=>{
    if(index===1) {
      show("quiz","Time detective!","The light reaching the 67-million-light-year station left Earth before the extinction, so its postcard shows the dinosaur era.",
        [button("Back to flight map",route),button("Open photo log",journal)]);
    } else {
      get("result").textContent="That light left Earth more recently. Try the farther station.";
      get("result").hidden=false;
    }
  }));
  show("quiz","Which station sees dinosaurs?","Pick the station that receives light from before the extinction 66 million years ago.",choices);
}
async function fullscreen() {
  if(!document.fullscreenEnabled) return;
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // The phone layout works in the browser viewport.
  }
}
const ua=navigator.userAgent;
const phone=!/iPad|Tablet/i.test(ua)&&(navigator.userAgentData?.mobile===true||
  /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(ua));
if(phone) {
  get("gate").hidden=true;
  get("game").hidden=false;
  get("full").hidden=!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=="function";
  get("full").addEventListener("click",fullscreen);
  document.addEventListener("fullscreenchange",()=>get("full").setAttribute("aria-label",
    document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"));
  get("play").addEventListener("click",()=>{
    if(!document.fullscreenElement) void fullscreen();
    get("brand").hidden=true;
    get("nav").hidden=false;
    route();
  });
  get("count").textContent=collection.size+"/"+stops.length;
  get("route").addEventListener("click",route);
  get("log").addEventListener("click",journal);
  get("closer").addEventListener("click",()=>fly(position-1));
  get("farther").addEventListener("click",()=>fly(position+1));
  get("aim").addEventListener("input",tune);
  get("left").addEventListener("click",()=>steer(-1));
  get("right").addEventListener("click",()=>steer(1));
  get("scan").addEventListener("click",scan);
  draw({view});
}
