"use strict";

function lightTravelArt(canvas) {
  const ctx=canvas.getContext("2d");
  const W=canvas.width,H=canvas.height;
  function box(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function face(points,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }
  function disc(x,y,r,color) {
    for(let row=-r;row<=r;row+=2) {
      const half=Math.floor(Math.sqrt(r*r-row*row));
      box(x-half,y+row,2*half+1,2,color);
    }
  }
  function star(x,y) {
    box(x-3,y,7,1,"#ffe4b2");
    box(x,y-3,1,7,"#ffe4b2");
  }
  function earth(x,y,r) {
    disc(x,y,r+3,"#4a6d8d");
    disc(x,y,r,"#72b7d3");
    face([[x-r*.8,y-r*.35],[x-r*.2,y-r*.67],[x+r*.25,y-r*.35],[x-r*.05,y-r*.08],[x+r*.03,y+r*.17],[x-r*.32,y+r*.28],[x-r*.6,y+r*.03]],"#91b78b");
    face([[x+r*.25,y+r*.22],[x+r*.65,y+.01*r],[x+r*.7,y+r*.29],[x+r*.31,y+r*.61]],"#6d987f");
    box(x-r*.49,y-r*.61,r*.35,2,"#d8f0e3");
    box(x+r*.11,y+r*.72,r*.37,2,"#accfe3");
  }
  function ship(x,y,glow) {
    face([[x-47,y],[x-21,y-10],[x+23,y-11],[x+49,y+1],[x+29,y+15],[x-23,y+15]],"#4b577d");
    face([[x-47,y],[x-23,y-12],[x+25,y-12],[x+49,y+1],[x+20,y+6],[x-21,y+6]],"#a3c5e4");
    face([[x-21,y-9],[x-16,y-29],[x-6,y-37],[x+14,y-37],[x+23,y-28],[x+25,y-9]],"#6b9ab9");
    face([[x-17,y-11],[x-13,y-27],[x-4,y-34],[x+12,y-34],[x+19,y-26],[x+21,y-11]],"#b2ddec");
    box(x-3,y-28,15,14,"#a594bb"); box(x,y-25,3,5,"#392d5b"); box(x+8,y-25,3,5,"#392d5b");
    box(x+3,y-18,5,2,"#645478"); box(x+3,y-31,2,4,"#8a78a8");
    for(let i=0;i<5;i++)box(x-20+i*10,y+8,5,2,glow?"#ffe09b":"#94bece");
    box(x-33,y-6,10,2,"#eef5ef");
  }
  function hills(color,base,shift) {
    face([[0,base],[51,base-28-shift],[94,base-17],[133,base-44],[182,base-9],[216,base-25-shift],[268,base-13],[313,base-38],[384,base],[384,216],[0,216]], color);
  }
  function tree(x,y,color) {
    box(x,y-24,4,24,"#5c615b");
    face([[x+2,y-38],[x+18,y-11],[x+8,y-11],[x+22,y-4],[x-19,y-4],[x-6,y-13],[x-13,y-13]],color);
  }
  function dinosaur(x,y) {
    face([[x-63,y-14],[x-21,y-26],[x+18,y-27],[x+29,y-47],[x+44,y-55],[x+63,y-49],[x+62,y-36],[x+43,y-32],[x+38,y-14],[x+23,y],[x-11,y],[x-27,y-8]],"#e4b672");
    face([[x-22,y-16],[x+28,y-20],[x+36,y-32],[x+55,y-40],[x+58,y-35],[x+43,y-30],[x+37,y-15],[x+23,y+1],[x-12,y+2]],"#b58362");
    box(x-5,y-2,8,25,"#d4a473");box(x+17,y-5,8,27,"#e0b278");box(x+48,y-48,4,4,"#2d3144");
    box(x+26,y-12,18,3,"#e8bb7e");
  }
  function scene(id) {
    if(id==="orbit"||id==="moon"||id==="one") {
      box(0,0,W,H,"#203b5c");
      for(let i=0;i<36;i++) box(i*89%384,i*43%216,1,1,"#9ac4db");
      const radius=id==="orbit"?83:id==="moon"?72:59;
      earth(192,112,radius);
      if(id==="moon") {
        disc(304,57,15,"#cfccbc");box(301,49,6,4,"#9e9ca1");
      } else if(id==="orbit") {
        box(95,92,37,3,"#d8e9de"); box(106,85,14,15,"#596f81");
        box(95,88,11,11,"#768ccc"); box(120,88,11,11,"#768ccc");
        box(111,101,3,6,"#e1d8b8");
      } else star(292,73);
      return;
    }
    if(id==="rome") {
      box(0,0,W,H,"#deb798");
      disc(281,60,19,"#ffe7b0");
      hills("#a99a91",141,13); hills("#8c9c7d",163,0);
      box(0,166,W,50,"#c9a083");
      box(104,112,174,52,"#dfc8a0");
      face([[99,112],[190,77],[283,112]],"#efe0b7");
      box(105,109,174,8,"#f2dfbb");box(102,158,177,6,"#b68b74");
      for(let i=0;i<6;i++) {
        const x=112+i*30;
        box(x,117,16,39,"#e8d3ac");
        box(x+12,117,4,39,"#aa8371");
      }
      box(114,163,156,4,"#edd8b0");box(102,167,180,4,"#b78b73");
      for(let i=0;i<6;i++) {
        const x=64+i*46,y=177+i%2*8;
        box(x,y,26,13,"#985d5c");
        face([[x-4,y],[x+13,y-11],[x+30,y]],i%2?"#c77162":"#7198a5");
      }
      return;
    }
    const ice=id==="ice";
    box(0,0,W,H,ice?"#b1d4df":"#dfb992");
    disc(311,48,20,ice?"#e8f7ef":"#ffe5af");
    hills(ice?"#728eac":"#aa887d",147,15);
    hills(ice?"#b7d6da":"#718879",169,1);
    box(0,173,W,43,ice?"#d6e9df":"#8b9b72");
    if(ice) {
      face([[0,151],[49,118],[91,133],[131,103],[167,139],[219,136],[252,151],[237,181],[0,182]],"#e6f4ef");
      face([[0,179],[150,169],[210,175],[261,163],[384,171],[384,187],[0,200]],"#aacdd5");
      for(let i=0;i<11;i++) box(i*41%384,180+i%6*4,14+i%6*3,2,"#b3d5dc");
    } else {
      for(let i=0;i<6;i++) tree(20+i*70,173-i%2*9,id==="after"?"#667f6d":"#547468");
      if(id==="dinos") dinosaur(202,168);
      else {
        box(174,184,27,10,"#6a5b5f");box(196,175,17,17,"#766666");box(197,168,6,9,"#766666");
        box(204,169,5,7,"#766666");box(204,179,3,2,"#ddd6ba");
        box(175,193,4,8,"#6a5b5f");box(191,193,4,7,"#6a5b5f");
      }
    }
  }
  return function draw({view,id="orbit",distance=0,travel=1}) {
    if(view==="scope") {
      box(0,0,W,H,"#172c47");
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(192,108,171,97,0,0,Math.PI*2);
      ctx.clip();
      scene(id);
      ctx.restore();
      ctx.strokeStyle="#9bc0d8";
      ctx.lineWidth=3;
      ctx.stroke();
      box(172,108,13,1,"#f8e7bd");box(200,108,13,1,"#f8e7bd");
      box(192,88,1,13,"#f8e7bd");box(192,116,1,13,"#f8e7bd");
      return;
    }
    box(0,0,W,H,"#1a304c");
    face([[0,166],[153,108],[285,129],[384,101],[384,216],[0,216]],"#234262");
    for(let i=0;i<58;i++) {
      const x=(i*87+i*i*9+Math.round(travel*19)*(i%3))%384,y=i*53%216;
      if(i%11===0)star(x,y);else box(x,y,1,1,"#85b0cc");
    }
    if(view==="ship") {
      earth(142-distance*11,97,Math.max(5,Math.round(64/(1+distance))));
      face([[0,0],[40,0],[18,160],[60,216],[0,216]],"#324d6a");
      face([[384,0],[340,0],[365,158],[323,216],[384,216]],"#324d6a");
      face([[0,188],[56,160],[328,160],[384,188],[384,216],[0,216]],"#637f9e");
      face([[0,204],[55,177],[328,177],[384,204],[384,216],[0,216]],"#263d5f");
      box(131,178,121,29,"#172e4a");box(138,183,107,19,"#486f8c");
      for(let i=0;i<7;i++) box(147+i*14,191,8,4,i<=distance?"#ffe0a1":"#789bb2");
      box(54,183,31,5,"#a4c8d7");box(299,183,31,5,"#a4c8d7");
    } else {
      earth(83,101,38);
      ship(268,118,true);
      for(let i=0;i<5;i++)box(128+i*17,101+i%2*3,8,1,"#b9d5e3");
    }
  };
}
