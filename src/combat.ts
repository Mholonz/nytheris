import { CARDS, Card, CardId, makeCard, shuffle, sacrificeDeck, stat, validCard } from './cards';
export interface Unit {card:Card;attack:number;hp:number;maxHp:number;}
export type Outcome='ongoing'|'win'|'loss';
export interface Battle {turn:number;hp:number;enemyHp:number;maxEnemyHp:number;bones:number;souls:number;main:Card[];offerings:Card[];hand:Card[];player:(Unit|null)[];enemy:(Unit|null)[];drawn:boolean;outcome:Outcome;encounter:number;log:string[];fatigue:number;ritualUsed:boolean;}
export const toUnit=(card:Card):Unit=>{const s=stat(card);return {card:{...card},attack:s.attack,hp:s.hp,maxHp:s.hp};};
const unit=(id:CardId)=>toUnit(makeCard(id));
const line=(...cards:(CardId|null)[])=>cards.map(id=>id?unit(id):null);
export const ENCOUNTERS=[{name:'Predatore dei rovi',subtitle:'Una fame antica si risveglia nella foresta.',hp:12,portrait:'imp',initial:()=>line(null,'imp',null,null,'rat'),pool:['imp','rat','skeleton'] as CardId[]},{name:'Custode della necropoli',subtitle:'Le ossa custodiscono il sentiero proibito.',hp:16,portrait:'knight',initial:()=>line('skeleton',null,'skeleton',null,null),pool:['skeleton','imp','knight'] as CardId[]},{name:'Sovrano del silenzio',subtitle:'Il signore del Velo attende la tua offerta.',hp:22,portrait:'king',initial:()=>line(null,'skeleton',null,'shade',null),pool:['skeleton','shade','stag','king'] as CardId[]}];
export function newBattle(deck:Card[],encounter=0,random=Math.random):Battle{
 const e=ENCOUNTERS[encounter];const main=shuffle(deck.map(c=>({...c})),random);const offerings=shuffle(sacrificeDeck(),random);
 const cheap=main.findIndex(c=>CARDS[c.id].cost.blood===1&&CARDS[c.id].cost.bones===0&&CARDS[c.id].cost.souls===0);
 const hand=cheap>=0?[main.splice(cheap,1)[0],...main.splice(0,2)]:main.splice(0,3);
 hand.push(...offerings.splice(0,2));
 return {turn:1,hp:20,enemyHp:e.hp,maxEnemyHp:e.hp,bones:0,souls:0,main,offerings,hand,player:Array(5).fill(null),enemy:e.initial(),drawn:false,outcome:'ongoing',encounter,log:['Il Velo si apre. Scegli un mazzo da cui pescare.'],fatigue:0,ritualUsed:false};
}
function log(b:Battle,text:string){b.log=[text,...b.log].slice(0,30);}
export function draw(b:Battle,deck:'main'|'offerings'):boolean{
 if(b.outcome!=='ongoing'||b.drawn||b.hand.length>=8||!b[deck].length)return false;
 const c=b[deck].shift()!;b.hand.push(c);b.drawn=true;log(b,'Hai pescato '+CARDS[c.id].name+'.');return true;
}
export function skipDraw(b:Battle):boolean{if(b.drawn||b.outcome!=='ongoing')return false;b.drawn=true;log(b,'Hai rinunciato alla pesca.');return true;}
export function checkSummon(b:Battle,uid:string,lane:number,sacrifices:number[]):string|null{
 if(b.outcome!=='ongoing')return 'Combattimento terminato.';
 if(!b.drawn)return 'Prima scegli da quale mazzo pescare o salta la pesca.';
 const c=b.hand.find(x=>x.uid===uid);if(!c)return 'Carta non disponibile.';
 if(!Number.isInteger(lane)||lane<0||lane>=5)return 'Scegli una corsia.';
 const s=[...new Set(sacrifices)];const d=CARDS[c.id];
 if(s.some(i=>!Number.isInteger(i)||i<0||i>=5||!b.player[i]))return 'Sacrificio non valido.';
 if(s.length!==d.cost.blood)return 'Servono esattamente '+d.cost.blood+' sacrifici.';
 if(b.player[lane]&&!s.includes(lane))return 'Corsia occupata.';
 if(b.bones<d.cost.bones)return 'Ossa insufficienti.';
 if(b.souls<d.cost.souls)return 'Anime insufficienti.';
 return null;
}
export function summon(b:Battle,uid:string,lane:number,sacrifices:number[]):boolean{
 if(checkSummon(b,uid,lane,sacrifices))return false;
 const c=b.hand.find(x=>x.uid===uid)!;const d=CARDS[c.id];
 for(const i of new Set(sacrifices)){log(b,CARDS[b.player[i]!.card.id].name+' viene sacrificato. +1 osso');b.player[i]=null;b.bones++;}
 b.bones-=d.cost.bones;b.souls-=d.cost.souls;
 b.player[lane]=toUnit(c);b.hand=b.hand.filter(x=>x.uid!==uid);log(b,'Evocato: '+d.name+'.');return true;
}
export function boost(b:Battle,lane:number):boolean{
 const u=b.player[lane];if(b.outcome!=='ongoing'||!b.drawn||!u||b.souls<2||b.ritualUsed)return false;
 b.souls-=2;b.ritualUsed=true;u.attack++;u.maxHp++;u.hp++;log(b,CARDS[u.card.id].name+' riceve +1 attacco e +1 salute.');return true;
}
function end(b:Battle):boolean{
 if(b.enemyHp<=0){b.enemyHp=0;b.outcome='win';log(b,'Vittoria. Il Velo si ritrae.');return true;}
 if(b.hp<=0){b.hp=0;b.outcome='loss';log(b,'Il Velo ha reclamato il tuo mazzo.');return true;}return false;
}
function strike(b:Battle,from:'player'|'enemy'){
 const to=from==='player'?'enemy':'player';
 for(let i=0;i<5;i++){
  const u=b[from][i];if(!u||u.attack===0)continue;const target=b[to][i];
  if(target){target.hp-=u.attack;log(b,CARDS[u.card.id].name+' infligge '+u.attack+' danni a '+CARDS[target.card.id].name+'.');
    if(target.hp<=0){b[to][i]=null;if(to==='enemy'){b.souls++;log(b,'Nemico sconfitto. +1 anima');}else{b.bones++;log(b,'Alleato caduto. +1 osso');}}
  }else{if(to==='enemy')b.enemyHp-=u.attack;else b.hp-=u.attack;log(b,CARDS[u.card.id].name+' infligge '+u.attack+' danni diretti.');}
  if(end(b))return;
 }
}
export function endTurn(b:Battle,random=Math.random):boolean{
 if(b.outcome!=='ongoing'||!b.drawn)return false;
 strike(b,'player');if(end(b))return true;
 strike(b,'enemy');if(end(b))return true;
 // Enemy summons after attacking, so freshly summoned enemies are telegraphed for one round.
 const open=b.enemy.map((c,i)=>c?null:i).filter((i):i is number=>i!==null);
 if(open.length&&(b.turn%2===0||b.enemy.every(c=>!c))){
  const pool=ENCOUNTERS[b.encounter].pool;
  const max=b.encounter===2&&b.turn<5?pool.length-1:pool.length;
  const c=unit(pool[Math.floor(random()*max)]);
  const lane=open[Math.floor(random()*open.length)];b.enemy[lane]=c;log(b,'Il nemico evoca '+CARDS[c.card.id].name+' nella corsia '+(lane+1)+'.');
 }
 b.turn++;b.drawn=false;b.ritualUsed=false;
 if(!b.main.length&&!b.offerings.length){b.fatigue++;b.hp-=b.fatigue;log(b,'Esaurimento dei mazzi: -'+b.fatigue+' HP.');end(b);}
 return true;
}
export const validBattle=(b:any):b is Battle=>!!b&&Number.isInteger(b.encounter)&&b.encounter>=0&&b.encounter<3&&['ongoing','win','loss'].includes(b.outcome)&&['main','offerings','hand'].every(k=>Array.isArray(b[k])&&b[k].every(validCard))&&['enemy','player'].every(k=>Array.isArray(b[k])&&b[k].length===5&&b[k].every((u:any)=>u===null||validCard(u.card)&&[u.attack,u.hp,u.maxHp].every(Number.isFinite)))&&['hp','enemyHp','maxEnemyHp','bones','souls','turn','fatigue'].every(k=>Number.isFinite(b[k]))&&typeof b.drawn==='boolean'&&typeof b.ritualUsed==='boolean'&&Array.isArray(b.log)&&b.log.every((x:any)=>typeof x==='string');
