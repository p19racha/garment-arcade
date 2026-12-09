"use strict";

const canvas = document.querySelector("#sky");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;
const stars = Array.from({ length: 93 }, (_, i) => [
  (i * 173 + i * i * 19) % W, (i * 31 + i * i * 7) % H, i % 11 === 0
]);

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function poly(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function orb(x, y, radius, light, shade, rings = false) {
  if (rings) {
    poly([[x-2*radius,y+radius/3],[x+1.7*radius,y-radius/2],[x+2*radius,y-radius/3],[x-1.7*radius,y+radius/2]], "#c89478");
  }
  for (let row = -radius; row <= radius; row += 2) {
    const half = Math.round(Math.sqrt(radius * radius - row * row) / 2) * 2;
    rect(x-half,y+row,half*2+1,2,row > radius/3 ? shade : light);
    if (half > radius*.55 && row % 10 < 4) rect(x-half+4,y+row,half,2,shade);
  }
  rect(x-radius*.23,y-radius*.54,Math.max(3,radius*.35),2,"#ffeac2");
  if (rings) poly([[x-radius*1.85,y+radius*.45],[x+radius*1.85,y-radius*.12],[x+radius*1.7,y+radius*.05],[x-radius*1.5,y+radius*.6]], "#ebbb91");
}

function drawShip(x, y) {
  rect(x-7,y+8,3,4,"#f18754");
  rect(x+4,y+8,3,4,"#f18754");
  poly([[x,y-13],[x+5,y-7],[x+6,y-2],[x+12,y+3],[x+13,y+9],[x+5,y+7],[x-5,y+7],[x-13,y+9],[x-12,y+3],[x-6,y-2],[x-5,y-7]], "#ffe1a6");
  rect(x-3,y-6,6,7,"#496479");
  rect(x-2,y-6,3,2,"#9be5e0");
  rect(x-12,y+5,5,3,"#c95b42");
  rect(x+7,y+5,5,3,"#c95b42");
  rect(x-3,y+4,6,3,"#aa7660");
}

function terrain(world) {
  if (world.id === "mars") {
    orb(292,61,30,"#e9a16b","#a55254");
    poly([[0,122],[33,100],[55,107],[86,87],[115,109],[140,105],[169,122],[208,104],[250,112],[277,89],[325,96],[351,119],[384,105],[384,216],[0,216]], "#703d46");
    poly([[0,136],[45,118],[77,119],[103,145],[157,150],[209,130],[285,123],[341,131],[384,111],[384,216],[0,216]], "#a85247");
    poly([[0,166],[58,143],[94,149],[137,174],[182,160],[228,137],[287,146],[331,132],[384,147],[384,216],[0,216]], "#d47651");
    poly([[0,197],[54,171],[91,170],[151,195],[192,188],[234,164],[282,169],[304,156],[384,172],[384,216],[0,216]], "#83464a");
    for (let i = 0; i < 29; i++) rect((i*103)%380,147+(i*31)%67,3+i%8,2,i%2 ? "#e08d60" : "#9b4f49");
  } else if (world.id === "europa") {
    orb(292,65,46,"#deb288","#a17379",true);
    poly([[0,135],[30,114],[58,126],[87,102],[124,124],[152,115],[202,142],[245,120],[271,124],[311,114],[349,120],[384,108],[384,216],[0,216]], "#476588");
    poly([[0,150],[35,129],[58,138],[90,118],[132,146],[167,136],[211,153],[248,130],[282,145],[326,130],[384,132],[384,216],[0,216]], "#8fcad7");
    poly([[0,176],[54,153],[84,165],[112,145],[154,162],[185,154],[216,177],[273,149],[298,162],[338,140],[384,161],[384,216],[0,216]], "#c1e3e5");
    for(let i=0;i<7;i++){
      const x=i*66-14, y=155+(i*23)%42;
      poly([[x,y],[x+26,y-9],[x+46,y+9],[x+63,y+1],[x+45,y+13],[x+24,y-5]],"#647d9e");
    }
  } else if (world.id === "enceladus") {
    orb(272,61,40,"#e6bc9d","#966b86",true);
    poly([[0,160],[52,147],[109,139],[161,141],[207,133],[257,147],[314,137],[384,163],[384,216],[0,216]], "#746b9a");
    poly([[0,181],[51,161],[108,160],[160,152],[195,157],[224,151],[268,160],[316,151],[384,171],[384,216],[0,216]], "#bcc4e0");
    poly([[65,216],[112,187],[191,186],[219,165],[262,169],[297,143],[304,148],[266,176],[224,172],[195,195],[118,193],[84,216]], "#605884");
    for(let i=0;i<34;i++) {
      rect(99+(i*13)%34-(i%14)*3,148-(i*19)%90,2+i%4,2,i%3 ? "#c2d7ea" : "#8d87b6");
    }
  } else if (world.id === "trappist") {
    orb(77,64,29,"#ef815d","#a64c6c");
    orb(280,125,52,"#bb88bc","#655380");
    poly([[0,202],[46,191],[72,195],[119,181],[167,185],[209,170],[255,188],[290,182],[327,191],[384,176],[384,216],[0,216]], "#51385e");
    rect(85,91,13,4,"#ffe5a8"); rect(91,85,2,16,"#ffe5a8");
  } else {
    orb(291,114,49,"#a6ad72","#687353",true);
  }
}

function drawScene(view, world, player, nearby, scanned) {
  rect(0,0,W,H,world?.sky ?? "#211a31");
  for (const [x,y,bright] of stars) {
    rect(x,y,1,1,bright ? "#ffda9c" : "#877c9a");
    if (bright) {
      rect(x-2,y,5,1,"#f0bf8b");
      rect(x,y-2,1,5,"#f0bf8b");
    }
  }
  if (view !== "flight") {
    orb(53,158,55,"#cc775e","#754350");
    orb(323,66,37,"#a7b575","#596748",true);
    orb(330,175,14,"#dcb6dc","#796291");
    orb(86,48,11,"#8fc1d0","#537189");
    if (view !== "intro") drawShip(192,125);
    return;
  }
  terrain(world);
  for (const [index, site] of world.sites.entries()) {
    const found = scanned(index);
    const color = found ? "#c3eea7" : nearby === index ? "#fff6ae" : "#ffd193";
    const {x,y} = site;
    for (const dx of [-14, 10]) {
      for (const dy of [-14, 10]) {
        rect(x+dx,y+dy,5,2,color);
        rect(x+dx+(dx>0?3:0),y+dy,2,5,color);
      }
    }
    rect(x-6,y-6,12,12,"#211a30");
    ctx.fillStyle = color;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText(found ? "✓" : String(index+1),x,y+3);
  }
  drawShip(player.x, player.y);
}
