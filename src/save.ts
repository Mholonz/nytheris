import {Card,starter,validCard,makeCard,CardId} from './cards';
import {Battle,validBattle} from './combat';
export interface Expedition {deck:Card[];loot:Card[];shards:number;cleared:number;order:number[];battle:Battle|null;}
export interface Save {version:1;stash:Card[];shards:number;victories:number;deaths:number;completed:number;run:Expedition|null;updatedAt:string;}
const KEY='nytheris.save.v1';
export const newSave=():Save=>({version:1,stash:starter(),shards:3,victories:0,deaths:0,completed:0,run:null,updatedAt:new Date().toISOString()});
export function validSave(s:any):s is Save{
 const int=(n:any)=>Number.isInteger(n)&&n>=0;
 return s?.version===1&&Array.isArray(s.stash)&&s.stash.every(validCard)&&['shards','victories','deaths','completed'].every(k=>int(s[k]))&&typeof s.updatedAt==='string'&&!Number.isNaN(Date.parse(s.updatedAt))&&(s.run===null||(s.run&&Array.isArray(s.run.deck)&&s.run.deck.length>=1&&s.run.deck.every(validCard)&&Array.isArray(s.run.loot)&&s.run.loot.every(validCard)&&int(s.run.shards)&&int(s.run.cleared)&&s.run.cleared<=3&&Array.isArray(s.run.order)&&s.run.order.length===3&&s.run.order.every((x:any)=>Number.isInteger(x)&&x>=0&&x<=2)&&new Set(s.run.order).size===3&&(s.run.battle===null||validBattle(s.run.battle))));
}
export function load():Save{try{const raw=localStorage.getItem(KEY);if(raw){const s=JSON.parse(raw);if(validSave(s))return s;}}catch{}return newSave();}
export function persist(s:Save, touch=true):boolean{if(touch)s.updatedAt=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
export function startRun(s:Save,selected:string[]):boolean{
 if(s.run||selected.length!==20||new Set(selected).size!==20)return false;
 const deck=selected.map(id=>s.stash.find(c=>c.uid===id));if(deck.some(c=>!c))return false;
 s.stash=s.stash.filter(c=>!selected.includes(c.uid));s.run={deck:deck as Card[],loot:[],shards:0,cleared:0,order:Math.random()<0.5?[0,1,2]:[1,0,2],battle:null};return true;
}
export function recordWin(s:Save):boolean{const r=s.run;if(!r||r.battle?.outcome!=='win')return false;const rewards:CardId[]=['wolf','knight','shade','guardian','demon','stag'];r.loot.push(makeCard(r.battle.encounter===2?'king':rewards[Math.floor(Math.random()*rewards.length)]));r.shards+=r.battle.encounter===2?5:3;s.victories++;r.cleared++;r.battle=null;return true;}
export function returnHome(s:Save):boolean{const r=s.run;if(!r||r.battle||r.cleared===0)return false;s.stash.push(...r.deck,...r.loot);s.shards+=r.shards;if(r.cleared===3)s.completed++;s.run=null;return true;}
export function loseRun(s:Save):boolean{if(!s.run||s.run.battle?.outcome!=='loss')return false;s.deaths++;s.run=null;return true;}
export function replenish(s:Save){if(!s.run&&s.stash.length<20){s.stash.push(...starter().slice(0,20-s.stash.length));return true;}return false;}
export function upgrade(s:Save,id:string){const c=s.stash.find(c=>c.uid===id);if(!c||s.shards<3||c.level>=5)return false;s.shards-=3;c.level++;return true;}
