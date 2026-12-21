import Phaser from 'phaser';
import {VillageNavigator, VILLAGE_SPAWN, PORTAL_APPROACH, type Point} from './navigation';
import {paintWorld,paintWanderer,VILLAGE_HOUSES} from './world-art';
export interface WorldOptions {inRun:boolean;cleared:number;onInteract:()=>void;}
export function createWorld(parent:HTMLElement,options:WorldOptions):Phaser.Game{
 class WorldScene extends Phaser.Scene{
  private hero!:Phaser.GameObjects.Container;private keys!:Record<string,Phaser.Input.Keyboard.Key>;private cursors!:Phaser.Types.Input.Keyboard.CursorKeys;private target:Phaser.Math.Vector2|null=null;
  private marker=new Phaser.Math.Vector2(375,73);
  private heroGraphic!:Phaser.GameObjects.Graphics;private stepDistance=0;private walkFrame=0;
  private obstacles:Phaser.Geom.Rectangle[]=[];
  private nav:VillageNavigator|null=null;private route:Point[]=[];private interactOnArrival=false;
  constructor(){super('world');}
  create(){
   paintWorld(this,options.inRun,options.cleared);
   if(!options.inRun){
    for(const {x,y,w,h} of VILLAGE_HOUSES)this.obstacles.push(new Phaser.Geom.Rectangle(x-6,y-16,w+12,h+20));
    this.obstacles.push(new Phaser.Geom.Rectangle(173,151,30,23),new Phaser.Geom.Rectangle(350,31,50,50));
    this.nav=new VillageNavigator(this.obstacles);
    this.add.text(188,137,'ALTARE',{fontFamily:'monospace',fontSize:'7px',color:'#e4c9a1',stroke:'#182023',strokeThickness:1}).setOrigin(.5,0).setDepth(5);
   }
   const mx=375,my=73;
   this.add.text(mx,my+15,options.inRun?'INCONTRO':'VARCO',{fontSize:'7px',fontFamily:'monospace',color:'#e7d2f9',backgroundColor:'#17131d',padding:{x:4,y:3}}).setOrigin(.5,0).setDepth(5);
   this.heroGraphic=this.add.graphics();
   paintWanderer(this.heroGraphic,0);
   this.hero=this.add.container(options.inRun?40:VILLAGE_SPAWN.x,options.inRun?233:VILLAGE_SPAWN.y,[this.heroGraphic]).setDepth(10);
   // Sparse drifting motes, over both village and expedition.
   for(let i=0;i<28;i++){
    const x=(i*173+31)%480,y=(i*79+14)%288;
    const dot=this.add.rectangle(x,y,1,1,0xc4b5df,.12+(i%5)*.045).setDepth(20);
    this.tweens.add({targets:dot,x:x+12,y:y-9,alpha:.04,duration:4500+(i%7)*550,yoyo:true,repeat:-1});
   }
   this.cursors=this.input.keyboard!.createCursorKeys();this.keys=this.input.keyboard!.addKeys('W,A,S,D,E') as typeof this.keys;
   this.input.on('pointerdown',(pointer:Phaser.Input.Pointer)=>{
    const p={x:pointer.worldX,y:pointer.worldY};
    if(this.nav){
     this.target=null;this.route=[];this.interactOnArrival=false;
     const portal=p.x>=350&&p.x<=400&&p.y>=30&&p.y<=102;
     this.route=this.nav.route(this.hero,portal?PORTAL_APPROACH:p);
     this.interactOnArrival=portal&&this.route.length>0;
    }else this.target=new Phaser.Math.Vector2(p.x,p.y);
   });
   this.input.keyboard!.on('keydown-E',()=>{if(Phaser.Math.Distance.Between(this.hero.x,this.hero.y,this.marker.x,this.marker.y)<33)options.onInteract()});
   this.input.keyboard!.on('keydown-SPACE',()=>{if(Phaser.Math.Distance.Between(this.hero.x,this.hero.y,this.marker.x,this.marker.y)<33)options.onInteract()});
  }
  private moveHero(x:number,y:number,dx:number){
   const distance=Math.hypot(x-this.hero.x,y-this.hero.y);
   this.hero.setPosition(x,y);
   if(dx)this.hero.setScale(dx<0?-1:1,1);
   if(distance>.001){this.stepDistance+=distance;const frame=1+Math.floor(this.stepDistance/7)%2;if(frame!==this.walkFrame){this.walkFrame=frame;paintWanderer(this.heroGraphic,frame);}}
   else this.idleHero();
  }
  private idleHero(){if(this.walkFrame!==0){this.walkFrame=0;this.stepDistance=0;paintWanderer(this.heroGraphic,0);}}
  update(_t:number,dt:number){
   if(!this.hero||!this.keys)return;
   let dx=Number(this.cursors.right.isDown||this.keys.D.isDown)-Number(this.cursors.left.isDown||this.keys.A.isDown);
   let dy=Number(this.cursors.down.isDown||this.keys.S.isDown)-Number(this.cursors.up.isDown||this.keys.W.isDown);
   if(this.nav){
    const speed=Math.min(dt,40)*.07;
    if(dx||dy){this.route=[];this.interactOnArrival=false;const len=Math.hypot(dx,dy);const p=this.nav.move(this.hero,dx/len*speed,dy/len*speed);this.moveHero(p.x,p.y,dx);return;}
    if(this.route.length){
     const t=this.route[0],x=t.x-this.hero.x,y=t.y-this.hero.y,d=Math.hypot(x,y);
     if(d<=speed){this.moveHero(t.x,t.y,x);this.route.shift();if(!this.route.length&&this.interactOnArrival){this.interactOnArrival=false;options.onInteract();}}
     else{const p=this.nav.move(this.hero,x/d*speed,y/d*speed);this.moveHero(p.x,p.y,x);}
    }else this.idleHero();
    return;
   }
   if(dx||dy)this.target=null;
   if(this.target){const vec=this.target.clone().subtract(new Phaser.Math.Vector2(this.hero.x,this.hero.y));if(vec.length()<3){this.target=null;if(Phaser.Math.Distance.Between(this.hero.x,this.hero.y,this.marker.x,this.marker.y)<25)options.onInteract();}else{vec.normalize();dx=vec.x;dy=vec.y;}}
   if(dx||dy){const scale=Math.min(dt,40)*.07;const length=Math.hypot(dx,dy);const x=Phaser.Math.Clamp(this.hero.x+dx/length*scale,5,475),y=Phaser.Math.Clamp(this.hero.y+dy/length*scale,8,282);
    // The expedition map remains open in this version.
    this.moveHero(x,y,dx);
   }else this.idleHero();
  }
 }
 return new Phaser.Game({type:Phaser.CANVAS,parent,width:480,height:288,pixelArt:true,antialias:false,scene:WorldScene,backgroundColor:'#25292a',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},input:{keyboard:{capture:[32,37,38,39,40]}}});
}
