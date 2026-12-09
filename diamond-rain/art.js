"use strict";

function createDiamondArt(canvas) {
  const ctx = canvas.getContext("2d");
  const stars = Array.from({ length: 105 }, (_, i) => ({
    x: (i * 89 + i * i * 7) % 384, y: (i * 43 + i * i * 17) % 216, bright: i % 13 === 0
  }));
  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  }
  function face(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }
  function ellipse(x, y, rx, ry, color) {
    for (let row = -ry; row <= ry; row++) {
      const half = Math.round(rx * Math.sqrt(1 - (row / ry) ** 2));
      rect(x - half, y + row, 2 * half + 1, 1, color);
    }
  }
  function gem(x, y, size, tint = "#8dbaf1") {
    face([[x,y-size],[x+size,y-2],[x,y+size+2],[x-size,y-2]], tint);
    face([[x,y-size],[x,y-2],[x-size,y-2]], "#f0fcff");
    face([[x,y-2],[x+size,y-2],[x,y+size+2]], "#5573bb");
    face([[x,y-2],[x,y+size+2],[x-size,y-2]], "#afcff7");
  }
  function backdrop() {
    rect(0,0,384,216,"#191733");
    face([[0,154],[116,106],[250,115],[384,74],[384,216],[0,216]],"#262043");
    face([[0,186],[142,151],[285,159],[384,133],[384,216],[0,216]],"#30264e");
    for (const {x,y,bright} of stars) {
      rect(x,y,1,1,bright ? "#fadc9f" : "#847daa");
      if (bright) {
        rect(x-2,y,5,1,"#ffe0ae");
        rect(x,y-2,1,5,"#ffe0ae");
      }
    }
  }
  function ring(x,y,r,front) {
    for (let i=0;i<=42;i++) {
      const a = i * Math.PI / 42;
      const dx = Math.cos(a)*r*1.48;
      const dy = Math.sin(a)*r*.29*(front?1:-1);
      rect(x+dx,y+dy-dx*.24,2,1,front ? "#b7e8ef" : "#8a9bc7");
    }
  }
  function planet(x,y,r,world,cutaway=false) {
    if(world.rings) ring(x,y,r,false);
    for(let row=-r;row<=r;row+=2) {
      const half = Math.floor(Math.sqrt(r*r-row*row));
      const shade = 3 + Math.floor(row / 5);
      const band = world.palette[Math.abs(shade)%world.palette.length];
      rect(x-half,y+row,half*2+1,2,band);
      if(half>4) rect(x+half-4,y+row,5,2,"#25214658");
    }
    if(world.rings) ring(x,y,r,true);
    if(cutaway) {
      const layers = ["#2c2a61",world.mantle,"#a078bc","#ffd598"];
      for(const [i,color] of layers.entries()) {
        const size = r - i*10;
        face([[x,y],[x+size*.63,y-size*.77],[x+size*.91,y-size*.41],
          [x+size,y],[x+size*.92,y+size*.39],[x+size*.60,y+size*.76]],color);
      }
      rect(x+8,y-1,10,2,"#ffeac5");
    }
  }
  function chamber(progress, result, world) {
    const squeeze = progress * (result === 0 ? 3 : result === 1 ? 15 : 28);
    ellipse(274,189,86,12,"#15132e");
    face([[210,160],[327,160],[351,173],[235,173]],"#af9bd7");
    face([[235,173],[351,173],[351,187],[235,187]],"#594a81");
    face([[210,160],[235,173],[235,187],[210,174]],"#403567");
    face([[221,66],[325,66],[338,76],[338,157],[231,157],[221,146]],"#483b71");
    rect(231,78,101,77,"#171730");
    rect(237,84,89,65,"#242849");
    rect(238,87,2,58,"#706ab0");
    rect(322,87,2,58,"#504885");
    rect(274,46,13,24+squeeze,"#9d93bd");
    rect(274,46,4,24+squeeze,"#e5d5ec");
    face([[248,66+squeeze],[304,66+squeeze],[315,74+squeeze],[258,74+squeeze]],"#d5c3ec");
    face([[258,74+squeeze],[315,74+squeeze],[315,82+squeeze],[258,82+squeeze]],"#7965a6");
    face([[242,148],[310,148],[323,155],[254,155]],"#8474b4");
    if(result===2 && progress>.63) {
      gem(279,128,12,world.palette[0]);
      gem(298,137,6);
      gem(258,137,5);
    } else {
      const spread = result===0 ? 25 : Math.round(25-squeeze*.48);
      for(let i=0;i<15;i++) {
        const x=281+(i*17%(spread*2))-spread;
        const y=132+(i*7%15)-8;
        rect(x,y,3+i%3,3,i%3===0 ? "#e4d3f2" : "#8178a8");
      }
    }
    for(let i=0;i<3;i++) rect(247+i*11,179,5,3,"#d7bdec");
  }
  return function draw({ view, worlds, world, progress=0, result=null, burst=1 }) {
    backdrop();
    if(view!=="lab") {
      planet(100,101,53,worlds[0]);
      planet(287,90,44,worlds[1]);
      for(let i=0;i<9;i++) gem(96+i*23,153+i*11%45,3+i%4);
      return;
    }
    planet(102,116,68,world,true);
    chamber(progress,result,world);
    if(result===2 && progress>.63) {
      const fall=(progress-.63)/.37;
      for(let i=0;i<6;i++) {
        const y=82+i*7+fall*(20+i*5);
        gem(120+i*7,y,3+i%2,world.palette[0]);
      }
      if(burst<1) {
        const colors = ["#c7f1ff","#e4c8ff","#ffe0a9"];
        for(let i=0;i<16;i++) {
          const angle = i*Math.PI/8;
          const distance = 8+burst*(23+i%3*12);
          const x = 279+Math.cos(angle)*distance;
          const y = 127+Math.sin(angle)*distance-burst*14;
          const size = Math.max(1,Math.round(4*(1-burst)));
          rect(x-size,y,size*2+1,1,colors[i%3]);
          rect(x,y-size,1,size*2+1,colors[i%3]);
        }
      }
    }
  };
}
