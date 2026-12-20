import Phaser from 'phaser';
export interface WorldOptions {inRun:boolean;cleared:number;onInteract:()=>void;}
export function createWorld(parent:HTMLElement,options:WorldOptions):Phaser.Game{
 class WorldScene extends Phaser.Scene{
  private hero!:Phaser.GameObjects.Container;private keys!:Record<string,Phaser.Input.Keyboard.Key>;private cursors!:Phaser.Types.Input.Keyboard.CursorKeys;private target:Phaser.Math.Vector2|null=null;
  private marker=new Phaser.Math.Vector2(375,73);private halo!:Phaser.GameObjects.Arc;
  private obstacles:Phaser.Geom.Rectangle[]=[];
  constructor(){super('world');}
  create(){
   const g=this.add.graphics();let seed=options.inRun?942+options.cleared*137:811;
   const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
   const rect=(x:number,y:number,w:number,h:number,c:number,a=1)=>g.fillStyle(c,a).fillRect(Math.floor(x),Math.floor(y),w,h);
   const p=(coords:number[][],color:number)=>{g.fillStyle(color);g.fillPoints(coords.map(([x,y])=>new Phaser.Geom.Point(x,y)),true)};
   const grass=[0x24292a,0x292d2c,0x272b29,0x2d302c,0x282e2e,0x252928];
   for(let y=0;y<288;y+=8)for(let x=0;x<480;x+=8){rect(x,y,8,8,grass[Math.floor(rand()*grass.length)]);if(rand()>.65)rect(x+2,y+5,2,1,0x3c3e32);}
   // Winding trail, a pale ridge through the woodland.
   const points=options.inRun?[[10,248],[91,219],[163,180],[228,150],[314,123],[375,73],[479,39]]:[[0,220],[85,209],[144,170],[235,165],[301,135],[375,73],[479,42]];
   for(let j=0;j<points.length-1;j++){
    const [x,y]=points[j],[a,b]=points[j+1];let steps=Math.max(Math.abs(a-x),Math.abs(b-y));
    for(let i=0;i<steps;i+=3){const t=i/steps;const xx=x+(a-x)*t,yy=y+(b-y)*t;rect(xx-11,yy-9,24,19,0x3b3a31);rect(xx-8,yy-7,18,14,0x514b3c);if(rand()>.35)rect(xx+3,yy+3,2,1,0x6a604d);}
   }
   const tree=(x:number,y:number,scale=1)=>{
    const r=(dx:number,dy:number,w:number,h:number,c:number)=>rect(x+dx*scale,y+dy*scale,w*scale,h*scale,c);
    r(-7,1,14,3,0x171b1c);r(-2,-6,4,12,0x5b463a);r(-1,-6,1,12,0x94715a);
    for(let j=0;j<3;j++){const yy=-28+j*7;const ww=5+j*3;r(-ww,yy+5,ww*2+1,8,0x172b2a);r(-ww+2,yy+3,ww*2-3,7,0x2e4140);r(-ww+4,yy+3,3,3,0x46534a);}
    r(-2,-29,4,5,0x43554a);r(-11,-9,4,2,0x233d38);r(5,-13,4,1,0x536052);
    this.obstacles.push(new Phaser.Geom.Rectangle(x-5,y-3,10,8));
   };
   const rocks=(x:number,y:number)=>{p([[x-6,y],[x-3,y-5],[x+5,y-6],[x+9,y-1],[x+4,y+3],[x-6,y+3]],0x434149);rect(x-2,y-5,6,2,0x6c656b);rect(x-4,y+1,10,2,0x28262c)};
   const hills=[[[28,24],[119,25],[150,70],[74,103]],[[320,223],[395,147],[480,171],[480,288],[320,288]]];
   hills.forEach(poly=>p(poly,0x222726));
   const nearPath=(x:number,y:number)=>points.some((pt,i)=>{if(i===points.length-1)return false;const a=pt,b=points[i+1];const t=Phaser.Math.Clamp(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),0,1);return Phaser.Math.Distance.Between(x,y,a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]))<22});
   let trees:{x:number,y:number,s:number}[]=[];
   for(let i=0;i<170;i++){
    const x=Math.floor(rand()*480),y=Math.floor(rand()*288);
    if(nearPath(x,y)||(!options.inRun&&x>60&&x<220&&y>65&&y<215)||(x>345&&x<415&&y>28&&y<94))continue;
    if(rand()<.76)trees.push({x,y,s:rand()>.80?2:1});else rocks(x,y);
   }
   trees.sort((a,b)=>a.y-b.y).forEach(t=>tree(t.x,t.y,t.s));
   const house=(x:number,y:number,w:number,h:number)=>{
    rect(x-4,y+h-1,w+8,7,0x17191b);rect(x,y,w,h,0x584b41);rect(x+3,y+3,w-6,h-4,0x71604c);
    for(let j=4;j<w-3;j+=6)rect(x+j,y+3,1,h-5,0x4c423b);
    p([[x-8,y+5],[x+w/2,y-22],[x+w+8,y+5]],0x37343f);p([[x-5,y+2],[x+w/2,y-19],[x+w+5,y+2]],0x55464d);p([[x+2,y],[x+w/2,y-15],[x+w-1,y]],0x62545c);
    for(let j=-10;j<2;j+=5){const ww=(j+20)*1.5;rect(x+w/2-ww/2,y+j,ww,1,0x3d333c)}
    rect(x+w/2-5,y+h-12,10,12,0x302a2b);rect(x+6,y+9,7,8,0x93724a);rect(x+7,y+10,5,6,0xc49b61);rect(x+10,y+10,1,6,0x5d4c3b);
    rect(x+w-14,y+9,7,8,0x93724a);rect(x+w-13,y+10,5,6,0xb38a5b);
    this.obstacles.push(new Phaser.Geom.Rectangle(x-2,y,w+4,h));
   };
   if(!options.inRun){house(76,101,44,37);house(160,77,50,45);house(122,193,38,27);
    // Ritual flame and stone ring at village.
    for(let i=0;i<12;i++){const a=i*Math.PI/6;rocks(188+Math.cos(a)*13,164+Math.sin(a)*8)}
    rect(184,158,9,10,0x8c4e3b);rect(187,151,5,14,0xe29b64);rect(189,156,3,8,0xf5c994);
    this.add.text(151,133,'ALTARE',{fontFamily:'monospace',fontSize:'7px',color:'#e4c9a1'}).setDepth(5);
   }else{
    // Ruined stone foundations and standing pillars.
    for(let k=0;k<4;k++){const x=78+k*83,y=54+(k%2)*110;for(let j=0;j<8;j++){rect(x+j*6,y,5,3,0x5b575f);rect(x+j*6,y+3,4,2,0x3c3b42);}rect(x,y-17,7,21,0x575560);rect(x+2,y-15,2,17,0x77717a);}
   }
   // Nytheris gateway.
   const mx=375,my=73;rect(mx-25,my+7,51,5,0x1b1b22);rect(mx-21,my-27,9,36,0x5f5868);rect(mx+13,my-27,9,36,0x595363);rect(mx-19,my-27,5,35,0x807686);rect(mx+15,my-27,3,32,0x807686);
   rect(mx-15,my-33,31,9,0x665d71);rect(mx-9,my-40,19,9,0x847587);rect(mx-4,my-42,9,8,0xb3a0c1);
   rect(mx-12,my-24,25,30,0x322745);rect(mx-8,my-21,17,26,0x51416a);rect(mx-4,my-19,9,22,0x8d79b0);
   for(let i=0;i<12;i++){const x=mx-8+rand()*16,y=my-20+rand()*23;rect(x,y,1,2,0xc7b1ea,.7);}
   this.halo=this.add.circle(mx,my+1,15,0x9375cf,0).setStrokeStyle(1,0xc2a5ed,.7).setDepth(3);
   this.tweens.add({targets:this.halo,scale:1.55,alpha:.15,duration:1500,yoyo:true,repeat:-1});
   this.add.text(mx,my+15,options.inRun?'INCONTRO':'VARCO',{fontSize:'7px',fontFamily:'monospace',color:'#e7d2f9',backgroundColor:'#17131d',padding:{x:4,y:3}}).setOrigin(.5,0).setDepth(5);
   // Original hand-built player sprite.
   const h=this.add.graphics();
   const hrect=(x:number,y:number,w:number,hh:number,c:number)=>h.fillStyle(c).fillRect(x,y,w,hh);
   hrect(-6,4,12,3,0x111217);hrect(-4,-5,8,12,0x362b4c);hrect(-5,-1,10,7,0x4c3b64);hrect(-3,-8,6,7,0x846a9f);hrect(-2,-7,4,5,0xab9cb0);hrect(-3,-4,6,3,0x231e32);hrect(-1,-4,2,1,0xe2d6c6);hrect(-4,6,3,2,0x756779);hrect(1,6,3,2,0x756779);hrect(5,0,1,7,0xb6a17e);
   this.hero=this.add.container(options.inRun?40:95,options.inRun?233:210,[h]).setDepth(10);
   this.add.circle(mx,my-12,2,0xe8c9fa).setDepth(6);
   // Mist motes with deterministic seed.
   for(let i=0;i<45;i++){const dot=this.add.rectangle(rand()*480,rand()*288,1,1,0xc4b5df,.12+rand()*.28).setDepth(20);this.tweens.add({targets:dot,x:dot.x+12,y:dot.y-9,alpha:.05,duration:5000+rand()*5000,yoyo:true,repeat:-1});}
   this.cursors=this.input.keyboard!.createCursorKeys();this.keys=this.input.keyboard!.addKeys('W,A,S,D,E') as typeof this.keys;
   this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{this.target=new Phaser.Math.Vector2(pointer.worldX,pointer.worldY);});
   this.input.keyboard!.on('keydown-E',()=>{if(Phaser.Math.Distance.Between(this.hero.x,this.hero.y,this.marker.x,this.marker.y)<33)options.onInteract()});
   this.input.keyboard!.on('keydown-SPACE',()=>{if(Phaser.Math.Distance.Between(this.hero.x,this.hero.y,this.marker.x,this.marker.y)<33)options.onInteract()});
  }
  update(_t:number,dt:number){
   if(!this.hero||!this.keys)return;
   let dx=Number(this.cursors.right.isDown||this.keys.D.isDown)-Number(this.cursors.left.isDown||this.keys.A.isDown);
   let dy=Number(this.cursors.down.isDown||this.keys.S.isDown)-Number(this.cursors.up.isDown||this.keys.W.isDown);
   if(dx||dy)this.target=null;
   if(this.target){const vec=this.target.clone().subtract(new Phaser.Math.Vector2(this.hero.x,this.hero.y));if(vec.length()<3){this.target=null;if(Phaser.Math.Distance.Between(this.hero.x,this.hero.y,this.marker.x,this.marker.y)<25)options.onInteract();}else{vec.normalize();dx=vec.x;dy=vec.y;}}
   if(dx||dy){const scale=Math.min(dt,40)*.07;const length=Math.hypot(dx,dy);const x=Phaser.Math.Clamp(this.hero.x+dx/length*scale,5,475),y=Phaser.Math.Clamp(this.hero.y+dy/length*scale,8,282);
    // Map is intentionally traversable in the prototype; scenery is decorative.
    this.hero.setPosition(x,y);this.hero.setScale(dx<0?-1:1,1);
   }
  }
 }
 return new Phaser.Game({type:Phaser.CANVAS,parent,width:480,height:288,pixelArt:true,antialias:false,scene:WorldScene,backgroundColor:'#25292a',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},input:{keyboard:{capture:[32,37,38,39,40]}}});
}
