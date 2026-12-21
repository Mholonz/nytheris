export interface Point {x:number;y:number}
export interface Obstacle {x:number;y:number;width:number;height:number}
export const VILLAGE_BORDER:Point[]=[
 {x:46,y:48},{x:240,y:48},{x:240,y:140},{x:305,y:109},{x:342,y:80},{x:342,y:28},
 {x:419,y:28},{x:419,y:104},{x:395,y:104},{x:363,y:127},{x:303,y:173},{x:240,y:201},
 {x:240,y:246},{x:46,y:246},
];
export const VILLAGE_SPAWN={x:143,y:224};
export const PORTAL_APPROACH={x:375,y:91};
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
function edgeDistance(p:Point,a:Point,b:Point){
 const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
 return dist(p,{x:a.x+t*dx,y:a.y+t*dy});
}
export function insideVillage(p:Point,margin=0){
 let inside=false;
 for(let i=0,j=VILLAGE_BORDER.length-1;i<VILLAGE_BORDER.length;j=i++){
  const a=VILLAGE_BORDER[i],b=VILLAGE_BORDER[j];
  if(edgeDistance(p,a,b)<margin)return false;
  if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
 }
 return inside;
}
export function distanceToBorder(p:Point){
 return Math.min(...VILLAGE_BORDER.map((a,i)=>edgeDistance(p,a,VILLAGE_BORDER[(i+1)%VILLAGE_BORDER.length])));
}
export class VillageNavigator {
 constructor(private obstacles:Obstacle[],private radius=5){}
 walkable(p:Point){
  return insideVillage(p,this.radius)&&!this.obstacles.some(o=>p.x>o.x-this.radius&&p.x<o.x+o.width+this.radius&&p.y>o.y-this.radius&&p.y<o.y+o.height+this.radius);
 }
 segmentClear(a:Point,b:Point){
  const n=Math.max(1,Math.ceil(dist(a,b)/2));
  for(let i=0;i<=n;i++)if(!this.walkable({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;
  return true;
 }
 move(a:Point,dx:number,dy:number):Point{
  const target={x:a.x+dx,y:a.y+dy};
  if(this.segmentClear(a,target))return target;
  const x={x:a.x+dx,y:a.y},y={x:a.x,y:a.y+dy};
  if(dx&&this.segmentClear(a,x))return x;
  if(dy&&this.segmentClear(a,y))return y;
  return a;
 }
 route(start:Point,end:Point):Point[]{
  if(!this.walkable(start)||!this.walkable(end))return [];
  if(this.segmentClear(start,end))return [end];
  const step=4,w=120,h=72;
  const point=(n:number)=>({x:n%w*step,y:Math.floor(n/w)*step});
  const nearby=(p:Point)=>{
   let best=-1,bestDist=Infinity;
   for(let y=Math.max(0,Math.floor(p.y/step)-3);y<=Math.min(h-1,Math.ceil(p.y/step)+3);y++)
    for(let x=Math.max(0,Math.floor(p.x/step)-3);x<=Math.min(w-1,Math.ceil(p.x/step)+3);x++){
     const n=y*w+x,q=point(n),d=dist(q,p);
     if(d<bestDist&&this.segmentClear(p,q)){best=n;bestDist=d;}
    }
   return best;
  };
  const a=nearby(start),b=nearby(end);
  if(a<0||b<0)return [];
  const previous=new Int32Array(w*h).fill(-1),queue=[a];previous[a]=a;
  for(let i=0;i<queue.length&&previous[b]===-1;i++){
   const n=queue[i],x=n%w,y=Math.floor(n/w);
   for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
    if(nx<0||nx>=w||ny<0||ny>=h)continue;
    const k=ny*w+nx;if(previous[k]!==-1||!this.segmentClear(point(n),point(k)))continue;
    previous[k]=n;queue.push(k);
   }
  }
  if(previous[b]===-1)return [];
  const path:Point[]=[end];for(let n=b;;n=previous[n]){path.push(point(n));if(n===a)break;}
  path.reverse();
  const result:Point[]=[];let current=start;
  for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!this.segmentClear(current,path[j]))j--;current=path[j];result.push(current);i=j+1;}
  return result;
 }
}
