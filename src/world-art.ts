import Phaser from 'phaser';
import {VILLAGE_BORDER,insideVillage,distanceToBorder} from './navigation';

type XY=[number,number];
const HOUSES=[
 {x:76,y:93,w:44,h:37},{x:158,y:81,w:50,h:45},{x:76,y:183,w:48,h:36}
];
export const VILLAGE_HOUSES=HOUSES;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(v,b));
function pathDistance(x:number,y:number,paths:XY[][]) {
 let best=Infinity;
 for(const points of paths)for(let i=0;i<points.length-1;i++){
  const [a,b]=points[i],[c,d]=points[i+1],dx=c-a,dy=d-b;
  const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
  best=Math.min(best,Math.hypot(x-(a+dx*t),y-(b+dy*t)));
 }
 return best;
}
function rgb(r:number,g:number,b:number){return (clamp(Math.round(r),0,255)<<16)|(clamp(Math.round(g),0,255)<<8)|clamp(Math.round(b),0,255);}

export function paintWorld(scene:Phaser.Scene,inRun:boolean,cleared:number){
 const g=scene.add.graphics();
 let seed=inRun?942+cleared*137:811;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const pick=<T>(a:T[])=>a[Math.floor(rand()*a.length)]!;
 const R=(x:number,y:number,w:number,h:number,c:number,a=1)=>g.fillStyle(c,a).fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 const P=(pts:XY[],c:number,a=1)=>g.fillStyle(c,a).fillPoints(pts.map(([x,y])=>new Phaser.Geom.Point(Math.round(x),Math.round(y))),true);
 const L=(x:number,y:number,a:number,b:number,c:number,w=1,alpha=1)=>g.lineStyle(w,c,alpha).lineBetween(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
 const oval=(x:number,y:number,w:number,h:number,c:number,a=1)=>g.fillStyle(c,a).fillEllipse(Math.round(x),Math.round(y),w,h);
 // Pixel-scale irregular soil and patches of moss. No grid-like repeating squares.
 const main:XY[]=inRun?[[6,251],[74,232],[126,204],[163,180],[228,150],[314,123],[375,89],[479,39]]:[[143,239],[146,207],[161,189],[218,183],[246,170],[301,135],[353,100],[375,91]];
 const paths:XY[][]=inRun?[main]:[main,[[99,132],[112,145],[152,149],[163,189]],[[183,127],[183,142],[154,150]],[[99,222],[113,232],[143,233]],[[188,179],[188,184]]];
 for(let y=0;y<288;y+=3)for(let x=0;x<480;x+=3){
  const v=insideVillage({x,y})&&!inRun;
  const n=Math.sin(x*.025+y*.069)*3+Math.cos(y*.039-x*.058)*4+Math.sin((x+y)*.14)*1.5+(rand()-.5)*8;
  const d=pathDistance(x,y,paths);
  let c=v?rgb(47+n,49+n,41+n*.6):inRun?rgb(23+n*.7,32+n,37+n):rgb(24+n*.7,37+n,36+n*.8);
  if(d<9+(Math.sin(x*.22+y*.11)+1)*1.5&&(v||inRun))c=inRun?rgb(52+n,56+n,60+n):rgb(71+n,63+n,49+n);
  else if(d<14&&(v||inRun))c=v?rgb(58+n,54+n,43+n):rgb(36+n,43+n,47+n);
  R(x,y,3,3,c);
 }
 // Uneven cobbled footpaths. Only draw individual stones within the path.
 for(let y=2;y<288;y+=5)for(let x=2;x<480;x+=7){
  const xx=x+(Math.floor(y/5)%2)*3+Math.floor(rand()*2),yy=y+Math.floor(rand()*2);
  if(pathDistance(xx,yy,paths)>9||(!inRun&&!insideVillage({x:xx,y:yy},5))||rand()<.25)continue;
  const stone=pick(inRun?[0x3e4651,0x444b54,0x535961,0x383e47]:[0x514b44,0x62584a,0x6d6050,0x585143]);
  R(xx-1,yy+1,6,3,inRun?0x202b34:0x39362f,.72);
  R(xx,yy,4+Math.floor(rand()*2),3,stone);
  if(rand()<.65)R(xx+1,yy,3,1,inRun?0x737781:0x8c7c62,.7);
 }
 const grass=(x:number,y:number,c:number)=>{
  R(x-2,y,6,1,0x182422,.6);R(x,y-2,1,3,c);R(x-2,y-1,1,2,c);R(x+2,y-3,1,4,c);R(x+1,y,2,1,c);
 };
 // Low vegetation, pebbles, mushrooms and fallen leaves in believable clusters.
 for(let i=0;i<1150;i++){
  const x=rand()*480,y=rand()*288,v=!inRun&&insideVillage({x,y},5);
  if((!inRun&&!v&&distanceToBorder({x,y})<4)||pathDistance(x,y,paths)<13)continue;
  const c=v?pick([0x535b42,0x676044,0x49513e,0x5b5941]):pick([0x334a43,0x40564c,0x263e39,0x455b52]);
  if(rand()<.32)grass(x,y,c);else R(x,y,1+Math.floor(rand()*3),1,c,.75);
  if(rand()<.045){R(x,y-1,2,2,0x777064);R(x+1,y-2,3,1,0x998075);}
 }
 const stone=(x:number,y:number,w:number,h:number,c=0x5c6468)=>{
  oval(x+1,y+1,w+4,h+1,0x111b20,.65);
  P([[x-w/2,y],[x-w/2+1,y-h+2],[x-1,y-h],[x+w/2-2,y-h+1],[x+w/2,y-1],[x+w/2-2,y+2],[x-w/2+1,y+2]],0x262f36);
  P([[x-w/2+1,y-1],[x-w/2+2,y-h+2],[x-1,y-h+1],[x+w/2-2,y-h+2],[x+w/2-1,y],[x-1,y+1]],c);
  R(x-w/2+2,y-h+2,Math.max(1,w*.35),1,0x818b88,.8);
  R(x+1,y-1,Math.max(1,w*.28),2,0x333e43,.8);
 };
 // Layered ambient pools under the scenery, drawn while still on the ground.
 const glow=(x:number,y:number,r:number,c:number)=>{
  for(let i=4;i>=1;i--)oval(x,y,r*i/2,r*i*.33,c,.035+i*.006);
 };
 const lantern=(x:number,y:number)=>{
  R(x-2,y+2,5,2,0x202025);R(x-1,y-3,3,5,0x231e21);R(x,y-2,1,3,0xffd18a);
  R(x-2,y-4,5,1,0x877263);R(x-1,y-5,3,1,0x3c3031);
 };
 // Varied layered conifers, with jagged boughs and pixel highlights.
 const pine=(x:number,y:number,s:number,variant:number)=>{
  const rr=(a:number,b:number,w:number,h:number,c:number,alpha=1)=>R(x+a*s,y+b*s,w*s,h*s,c,alpha);
  const pp=(a:XY[],c:number,alpha=1)=>P(a.map(([b,d])=>[x+b*s,y+d*s]),c,alpha);
  const tones=variant%3===0?[0x13292d,0x25423e,0x39584e,0x567169]:variant%3===1?[0x14252e,0x263c43,0x395357,0x526a67]:[0x192c2c,0x314942,0x486254,0x647665];
  oval(x+3*s,y+1*s,25*s,8*s,0x0d191b,.8);
  rr(-2,-9,5,12,0x493d37);rr(-1,-6,1,9,0x8a6e52);rr(2,-4,2,5,0x2a292c);
  // Individual overlapping branches; darker right boughs create depth.
  for(let j=0;j<4;j++){
   const top=-35+j*6,ww=5+j*3;
   pp([[0,top-5],[-2,top],[-ww+2,top+7],[-ww-2,top+12],[-ww+4,top+11],[-ww+2,top+15],[-3,top+12],[1,top+15],[ww-3,top+12],[ww+2,top+13],[ww-1,top+7],[3,top+1]],tones[0]);
   pp([[-1,top-2],[-3,top+4],[-ww,top+10],[-ww+4,top+9],[-ww+3,top+12],[0,top+8],[ww-2,top+10],[3,top+3]],tones[1]);
   pp([[-1,top+1],[-ww+2,top+8],[-ww+6,top+7],[-5,top+10],[0,top+5]],tones[2]);
   rr(-ww+3,top+7,3,1,tones[3]);if(j%2===0)rr(-1,top+2,1,3,tones[3]);
   rr(ww-4,top+10,3,1,tones[2],.6);
  }
  rr(-2,-36,2,2,tones[3]);
 };
 const deadTree=(x:number,y:number,s:number)=>{
  oval(x+3,y,18*s,5*s,0x10191e,.8);
  const wood=0x33353c,lit=0x646166;
  P([[x-4*s,y+1],[x-2*s,y-9*s],[x-1*s,y-33*s],[x-5*s,y-39*s],[x+1*s,y-35*s],[x+4*s,y-5*s],[x+6*s,y+1]],wood);
  L(x-1*s,y-10*s,x,y-34*s,lit,Math.max(1,s));
  for(const [a,b,c,d,e,f] of [[0,-24,-10,-29,-13,-39],[1,-18,11,-26,14,-33],[0,-30,6,-36,5,-42],[-1,-13,-9,-18,-12,-22]]){
   L(x+a*s,y+b*s,x+c*s,y+d*s,wood,3*s);L(x+c*s,y+d*s,x+e*s,y+f*s,wood,2*s);
   L(x+a*s,y+b*s-1,x+c*s,y+d*s-1,lit,s);
  }
 };
 const ruins=Array.from({length:4},(_,k)=>({x:78+k*83,y:54+(k%2)*110}));
 const crystals:XY[]=[[102,91],[294,207],[435,225],[14,90]];
 const trees:{x:number;y:number;s:number;v:number}[]=[];
 for(let i=0;i<440;i++){
  const x=rand()*510-15,y=rand()*318-8,s=pick([.8,1,1,1.15,1.35,1.55]),v=Math.floor(rand()*6);
  if(pathDistance(x,y,paths)<(inRun?22:14)||(!inRun&&(insideVillage({x,y})||distanceToBorder({x,y})<(y>240?42:25)))||(x>330&&x<426&&y>20&&y<117))continue;
  if(inRun&&(pathDistance(x,y-17*s,paths)<15||
   ruins.some(r=>x>r.x-15*s&&x<r.x+36+15*s&&y>r.y-16&&y<r.y+28*s)||
   crystals.some(([cx,cy])=>Math.abs(x-cx)<12*s&&y>cy-5&&y<cy+24*s)))continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.y-y)<(t.s+s)*7.5))continue;
  trees.push({x,y,s,v});
 }
 // Draw stone and ground accents before trees.
 for(let i=0;i<100;i++){
  const x=rand()*480,y=rand()*288;
  if(pathDistance(x,y,paths)>17&&(!inRun?!insideVillage({x,y}):true))stone(x,y,4+rand()*9,3+rand()*5,pick([0x45565b,0x51605c,0x445159]));
 }
 trees.sort((a,b)=>a.y-b.y).forEach(t=>{if(inRun&&t.v===5)deadTree(t.x,t.y,t.s);else pine(t.x,t.y,t.s,t.v)});
 // Houses: foundations of stone, timber beams, individually drawn shingle rows.
 const house=(x:number,y:number,w:number,h:number,i:number)=>{
  const doorX=x+w/2-5;
  glow(x+w/2,y+h+3,23,0xd38743);oval(x+w/2+3,y+h+4,w+16,12,0x101a1b,.8);
  R(x-4,y+h-4,w+8,8,0x252b30);R(x-3,y+h-3,w+5,3,0x586062);
  for(let j=0;j<w+4;j+=8){R(x-2+j,y+h-3,6,1,0x7d7a70);R(x-3+j,y+h-2,1,3,0x242c32);}
  R(x,y,w,h-4,0x493d3a);R(x+2,y+3,w-4,h-9,0x65594f);
  for(let j=0;j<5;j++)R(x+2,y+4+j*5,w-4,1,0x81705f,.48);
  for(const a of [1,w-5,w/2-3]){R(x+a,y+1,4,h-7,0x322d30);R(x+a+1,y+3,1,h-10,0x9a7958,.8);}
  L(x+5,y+h-9,x+w/2-3,y+8,0x4b3b37,2);L(x+w-6,y+h-10,x+w/2+3,y+8,0x423536,2);
  R(x,y+h-8,w,4,0x382f2e);
  // Tall arched door and threshold.
  R(doorX-2,y+h-19,14,16,0x28282d);R(doorX,y+h-21,10,3,0x28282d);
  R(doorX,y+h-17,10,12,0x493c37);R(doorX+1,y+h-16,2,11,0x6b5140);R(doorX+6,y+h-17,1,12,0x2e292c);
  R(doorX+7,y+h-11,1,2,0xc6a06b);R(doorX-3,y+h-4,16,3,0x777066);
  // Warm mullion windows and timber shutters.
  for(const wx of [x+7,x+w-15]){
   glow(wx+3,y+14,11,0xe3aa64);R(wx-2,y+8,12,11,0x38302f);
   R(wx,y+8,8,10,0x977044);R(wx+1,y+9,6,7,0xd5a45f);R(wx+2,y+10,4,3,0xffd78c);
   R(wx+3,y+8,1,10,0x5f4636);R(wx,y+13,8,1,0x634936);R(wx-1,y+18,10,2,0x9a7a5a);
  }
  // Slate gabled roofs with ridge and distinct facets.
  const peak=x+w*.46,roofTop=y-19,baseY=y+6;
  P([[x-8,baseY],[peak,roofTop-3],[x+w+8,baseY],[x+w+7,baseY+3],[x-7,baseY+3]],0x20232b);
  P([[x-6,baseY],[peak,roofTop],[peak+3,baseY],[x-6,baseY]],i===1?0x4c505f:0x544957);
  P([[peak,roofTop],[x+w+6,baseY],[peak+3,baseY]],i===1?0x353c4e:0x382f43);
  for(let yy=roofTop+3;yy<=baseY;yy+=3){
   const t=(yy-roofTop)/(baseY-roofTop),left=peak+(x-6-peak)*t,right=peak+(x+w+6-peak)*t;
   L(left+1,yy,right-1,yy,0x2d2935,1);
   for(let xx=left+2+(Math.floor(yy/3)%2)*2;xx<right-2;xx+=5){
    L(xx,yy-2,xx+1,yy,0x262934,1,.75);
    if(rand()>.36)R(xx+1,yy-2,Math.min(3,right-xx-1),1,xx<peak?0x77717a:0x626173,.55);
   }
  }
  L(x-6,baseY,peak,roofTop,0x857a80,1);L(peak,roofTop,x+w+6,baseY,0x696270,1);
  R(x-8,baseY,w+16,2,0x201e26);R(x-7,baseY,w+14,1,0x82717b);
  // Small chimney and soot.
  const cx=x+w-12;R(cx,y-11,6,13,0x3b4149);R(cx,y-12,7,3,0x6c7077);
  R(cx+1,y-8,5,1,0x71777d);R(cx+1,y-5,5,1,0x292d38);
  // Door-side lantern fixed to the wall.
  lantern(doorX-5,y+h-13);
 };
 if(!inRun){
  HOUSES.forEach((h,i)=>house(h.x,h.y,h.w,h.h,i));
  // Octagonal ritual circle and altar, aligned to the physical obstacle.
  glow(188,165,33,0xea9b53);oval(188,167,35,19,0x242b2c);
  oval(188,166,31,16,0x66615a);oval(188,166,25,11,0x383b38);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;stone(188+Math.cos(a)*13,165+Math.sin(a)*7,7,4,0x83796b);}
  R(183,160,11,8,0x3a3334);R(182,158,13,3,0x6e625d);R(184,158,9,1,0xa79373);R(186,159,5,4,0x9c5339);
  // Fortification: cut stone plinths, timber rails, tapered ironwood stakes and pillars.
  for(let i=0;i<VILLAGE_BORDER.length;i++){
   const a=VILLAGE_BORDER[i],b=VILLAGE_BORDER[(i+1)%VILLAGE_BORDER.length];
   L(a.x,a.y+3,b.x,b.y+3,0x182126,6);
   L(a.x,a.y,b.x,b.y,0x4b5555,5);
   L(a.x,a.y-5,b.x,b.y-5,0x2e282a,5);
   L(a.x,a.y-6,b.x,b.y-6,0x75614d,2);
   const count=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/7);
   for(let j=0;j<count;j++){
    const t=j/count,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
    R(x-3,y,6,3,pick([0x536061,0x424e52,0x5c6664]));
    R(x-2,y,1,1,0x87908a);
    P([[x-2,y],[x-2,y-8],[x,y-12],[x+2,y-8],[x+2,y]],0x392f2c);
    P([[x-1,y-1],[x-1,y-8],[x,y-11],[x+1,y-8],[x+1,y-1]],0x967653);
    R(x-1,y-5,1,4,0xa18761);R(x-2,y-2,5,1,0x352a2a);
   }
   if(i%2===0||i===VILLAGE_BORDER.length-1){
    const x=a.x,y=a.y;R(x-3,y-10,7,12,0x283036);R(x-2,y-12,5,11,0x777d76);R(x-2,y-12,5,2,0x9ba097);R(x+1,y-10,2,10,0x485353);
   }
  }
 }else{
  // Broken mausoleums and toppled masonry in the wilderness.
  for(const {x,y} of ruins){
   oval(x+16,y+5,50,16,0x101a22,.85);
   for(let j=0;j<7;j++){
    const xx=x+j*6,hh=j===1?9:j===5?6:3;
    R(xx,y-hh,5,hh+3,0x333a45);R(xx,y-hh,5,2,0x777e87);R(xx+1,y-hh+2,3,2,0x535e66);
    if(rand()>.45)grass(xx,y+2,0x567067);
   }
   for(const xx of [x,x+36]){
    R(xx-4,y-2,12,5,0x323d46);R(xx-2,y-19,8,18,0x59636e);R(xx-2,y-18,2,15,0x87908e);R(xx+4,y-18,2,16,0x313d48);
    R(xx-4,y-20,12,3,0x777b83);R(xx-3,y-21,9,1,0xa0a5a2);R(xx-2,y-8,7,1,0x252e3b);
   }
   stone(x+18,y+10,12,6,0x5d6570);
  }
  for(const [x,y] of crystals){
   glow(x,y,22,0x99a9d8);P([[x-4,y],[x-5,y-7],[x,y-12],[x+4,y-4],[x+3,y+1]],0x47566d);
   P([[x-3,y-1],[x,y-11],[x+1,y-2]],0x91a3bd);R(x,y-8,1,3,0xc6d4e4);
  }
 }
 // Ritual gateway: stone arch with keystone, engraving and an illuminated threshold.
 const mx=375,my=73;
 glow(mx,my+10,38,0xa182dd);
 oval(mx+1,my+10,56,13,0x161b29,.95);
 R(mx-25,my+7,50,5,0x35404a);R(mx-23,my+5,46,3,0x777784);R(mx-20,my+2,40,4,0x555769);
 P([[mx-23,my+6],[mx-23,my-22],[mx-17,my-31],[mx-11,my-38],[mx,my-42],[mx+11,my-38],[mx+17,my-31],[mx+23,my-22],[mx+23,my+6]],0x242636);
 P([[mx-19,my+5],[mx-19,my-22],[mx-13,my-31],[mx-7,my-37],[mx,my-39],[mx+7,my-37],[mx+13,my-31],[mx+19,my-22],[mx+19,my+5]],0x6b6d80);
 P([[mx-12,my+4],[mx-12,my-22],[mx-8,my-30],[mx,my-35],[mx+8,my-30],[mx+12,my-22],[mx+12,my+4]],0x231b37);
 for(let yy=my-21;yy<my+4;yy+=7){
  for(const xx of [mx-19,mx+13]){R(xx,yy,6,1,0x343546);R(xx+1,yy+1,5,1,0x9494a0);R(xx+1,yy+2,1,4,0x818594);}
 }
 for(const [x,y] of [[mx-14,my-30],[mx-8,my-36],[mx+7,my-36],[mx+13,my-30]]){R(x-2,y,4,1,0x3b3e50);R(x-2,y-2,3,1,0xb0a5b1);}
 P([[mx,my-42],[mx+4,my-38],[mx,my-33],[mx-4,my-38]],0xc5afd7);
 R(mx,my-39,1,3,0xf5dcff);
 for(const x of [mx-16,mx+16]){R(x,my-17,1,5,0xc2a9eb);R(x-1,my-15,3,1,0xc2a9eb);R(x,my-5,1,3,0xa19bbd);}
 // The static artwork is cached into one texture; movement need not redraw the terrain.
 g.generateTexture('nytheris-map',480,288);g.destroy();
 scene.add.image(0,0,'nytheris-map').setOrigin(0).setDepth(0);
 // Animated portal interior clipped by matching stepped geometry.
 const energy=scene.add.graphics().setDepth(2);
 const drawEnergy=(phase:number)=>{
  energy.clear();
  for(let yy=-32;yy<=3;yy++){
   const half=yy<-23?Math.max(1,Math.floor((yy+34)*1.1)):11;
   const wave=Math.sin(yy*.34+phase)*2.8+Math.cos(yy*.17-phase)*2;
   energy.fillStyle(rgb(51+Math.sin(yy*.15+phase)*13,37,81+Math.cos(yy*.24+phase)*18),1).fillRect(mx-half,my+yy,half*2,1);
   const xx=clamp(Math.round(wave),-half+1,half-1);
   energy.fillStyle(0xab85dd,.8).fillRect(mx+xx,my+yy,1,1);
   if(half>5){energy.fillStyle(0x72549c,.9).fillRect(mx+clamp(xx-5,-half+1,half-1),my+yy,1,1);}
  }
 };
 let phase=0;drawEnergy(phase);
 scene.time.addEvent({delay:100,loop:true,callback:()=>{phase+=.22;drawEnergy(phase)}});
 // Firelight is animated in the altar; kept on the same stone footprint.
 if(!inRun){
  const flame=scene.add.graphics().setDepth(2);let tick=0;
  const paint=()=>{
   flame.clear();const x=188,y=159,t=tick%3;
   flame.fillStyle(0xbe573f).fillPoints([new Phaser.Geom.Point(x-4,y),new Phaser.Geom.Point(x-3,y-6),new Phaser.Geom.Point(x+t-1,y-13),new Phaser.Geom.Point(x+2,y-7),new Phaser.Geom.Point(x+4,y-3),new Phaser.Geom.Point(x+3,y)],true);
   flame.fillStyle(0xffad5d).fillRect(x-2,y-6,4,6);flame.fillRect(x+t-1,y-9,2,4);
   flame.fillStyle(0xffdf9a).fillRect(x-1,y-4,2,4);
   flame.fillStyle(0xffc97f,.7).fillRect(x+((tick%5)-2),y-13-(tick%3)*2,1,1);
   tick++;
  };paint();scene.time.addEvent({delay:140,loop:true,callback:paint});
 }
}

// Small, high-contrast hooded wanderer. Frame 1/2 alternates boots and cloak.
export function paintWanderer(g:Phaser.GameObjects.Graphics,frame:number){
 g.clear();
 const r=(x:number,y:number,w:number,h:number,c:number,a=1)=>g.fillStyle(c,a).fillRect(x,y,w,h);
 g.fillStyle(0x0c1820,.9).fillEllipse(1,7,18,5);
 const sway=frame===1?-1:frame===2?1:0;
 // Leather boots peeking beneath the hem.
 r(-5,4+(frame===1?1:0),4,5,0x24232b);r(1,4+(frame===2?1:0),4,5,0x24232b);
 r(-5,8+(frame===1?1:0),4,1,0x8c7869);r(1,8+(frame===2?1:0),4,1,0x8c7869);
 const poly=(a:XY[],c:number)=>g.fillStyle(c).fillPoints(a.map(([x,y])=>new Phaser.Geom.Point(x,y)),true);
 // Tapered layered travelling cloak, leather belt, embroidery.
 poly([[-4,-6],[4,-6],[7,4],[5+sway,7],[-5+sway,7],[-7,4]],0x1e1b31);
 poly([[-4,-5],[2,-5],[4,3],[3+sway,6],[-5+sway,6],[-6,3]],0x57476d);
 poly([[-4,-4],[-2,-3],[-1,5],[-5+sway,5],[-5,0]],0x8b749c);
 r(1,-2,2,6,0x3d304f);r(-3,0,6,1,0xa18b72);r(-1,0,2,2,0xd2b68f);
 r(3,2,3,3,0x83705b);r(4,2,2,1,0xbba17e);
 // Luminous rune clasp and hood.
 poly([[-5,-6],[-5,-10],[-2,-15],[2,-15],[5,-11],[5,-6],[3,-4],[-3,-4]],0x272339);
 poly([[-4,-7],[-4,-10],[-2,-13],[1,-14],[3,-11],[3,-7],[1,-6],[-3,-6]],0x7e7696);
 r(-3,-10,6,4,0x2c283b);r(-2,-9,4,2,0xa9a0a9);r(-2,-8,4,2,0x544957);r(-2,-9,1,1,0xeeddb7);r(1,-9,1,1,0xeeddb7);
 r(-1,-4,2,2,0xcbabed);
 // Rune-tipped staff, illuminated by a tiny icy highlight.
 r(6,-6,1,14,0x53463c);r(7,-8,1,16,0xafa08b);r(6,-10,3,3,0x625775);
 r(7,-11,1,4,0xdecdff);r(6,-9,3,1,0xc5b6e4);
}
