"use strict";

function createVenusArt(canvas) {
  const ctx = canvas.getContext("2d");
  const palette = ["#ffc96b","#ffe69e","#f2a85d","#ffd579"];
  const confetti = ["#fdd180","#a8ddee","#f59a9b","#a7ade7"];
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function polygon(points,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }
  function ellipse(x,y,rx,ry,color) {
    for(let row=-ry;row<=ry;row++) {
      const half=Math.floor(Math.sqrt(1-(row/ry)**2)*rx);
      rect(x-half,y+row,half*2+1,1,color);
    }
  }
  function star(x,y,color) {
    rect(x-3,y,7,1,color);
    rect(x,y-3,1,7,color);
    rect(x-1,y-1,3,3,color);
  }
  function planet(x,y,r,spin,party=false) {
    for(let row=-r;row<=r;row+=2) {
      const half=Math.floor(Math.sqrt(r*r-row*row));
      rect(x-half,y+row,half*2+1,2,palette[Math.floor((row+r)/5)%palette.length]);
      if(half>3) rect(x+half-3,y+row,4,2,"#a260563f");
    }
    if(party) {
      rect(x-13,y-1,4,6,"#473450"); rect(x+9,y-1,4,6,"#473450");
      rect(x-19,y+7,6,2,"#ef987c"); rect(x+13,y+7,6,2,"#ef987c");
      rect(x-4,y+8,8,2,"#473450"); rect(x-2,y+10,4,2,"#473450");
      polygon([[x-19,y-r+3],[x+8,y-r-25],[x+20,y-r+3]],"#8babe2");
      rect(x-20,y-r+1,42,5,"#425894"); star(x+9,y-r-24,"#ffdda2");
      rect(x+4,y-r-10,3,3,"#fff0b7"); rect(x-5,y-r-5,3,3,"#fff0b7");
    } else {
      const angle=-spin*2*Math.PI-Math.PI/2;
      const px=x+Math.cos(angle)*(r-3), py=y+Math.sin(angle)*(r-3);
      rect(px-2,py-2,5,5,"#4d456b");
      rect(px-1,py-1,2,2,"#fff1c8");
    }
  }
  function cake(x,y,count) {
    ellipse(x,y+22,58,7,"#172743");
    polygon([[x-50,y+8],[x+42,y+8],[x+53,y+15],[x-40,y+15]],"#fccd9d");
    rect(x-40,y+15,93,10,"#c98678");
    rect(x-50,y+8,10,10,"#a86772");
    rect(x-40,y+17,93,3,"#ffe7ac");
    for(let i=0;i<6;i++) {
      const at=x-34+i*16;
      rect(at,y-4,4,14,i<count?"#a8dcee":"#a3a0b9");
      if(i<count) {
        rect(at+1,y-10,2,5,"#ffd060");
        rect(at+1,y-8,1,2,"#fff9d5");
      }
    }
  }
  return function draw({ isClock=false, day=0, year=225, rotation=243, celebration=false }) {
    rect(0,0,384,216,"#1a2a50");
    polygon([[0,157],[137,121],[291,139],[384,105],[384,216],[0,216]],"#23385d");
    polygon([[0,188],[139,155],[273,174],[384,148],[384,216],[0,216]],"#30476e");
    for(let i=0;i<56;i++) {
      const x=(i*73+i*i*5)%384,y=(i*61+i*i*3)%216;
      if(i%8===0) star(x,y,"#ffdfa4");
      else rect(x,y,1,1,"#8cb4d6");
    }
    if(!isClock) {
      planet(188,104,47,0,true);
      cake(190,173,6);
      star(86,82,"#b9e6f2"); star(292,110,"#ffdf9e");
      return;
    }
    for(let i=0;i<120;i++) {
      const a=i*Math.PI/60;
      rect(103+70*Math.cos(a),94+36*Math.sin(a),2,1,"#9fb5d1");
    }
    rect(173,89,2,11,"#e8c38f");
    ellipse(103,94,19,19,"#ec914c");ellipse(101,92,16,16,"#ffd06b");ellipse(98,88,9,8,"#ffedab");
    const orbitAngle=day/year*2*Math.PI;
    planet(103+70*Math.cos(orbitAngle),94+36*Math.sin(orbitAngle),10,day/rotation);
    planet(289,92,38,day/rotation);
    cake(288,163,Math.min(6,Math.floor(day/year)));
    ctx.fillStyle="#ffebc5"; ctx.font="bold 11px monospace"; ctx.textAlign="center";
    ctx.fillText("ORBIT",103,157); ctx.fillText("SPIN",289,145);
    if(celebration) for(let i=0;i<34;i++) {
      const x=(i*71+7)%384,y=(i*47+13)%216;
      if(i%3===0) star(x,y,confetti[i%4]);
      else rect(x,y,3,5,confetti[i%4]);
    }
  };
}
