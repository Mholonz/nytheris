export type CardId='raven'|'rat'|'wisp'|'wolf'|'knight'|'shade'|'guardian'|'demon'|'skeleton'|'imp'|'stag'|'king';
export type Cost={blood:number,bones:number,souls:number};
export interface Definition {id:CardId;name:string;kind:string;attack:number;hp:number;cost:Cost;description:string;rarity:'common'|'rare'|'epic'|'legendary'; sacrifice?:boolean;}
const cost=(blood=0,bones=0,souls=0)=>({blood,bones,souls});
const card=(id:CardId,name:string,kind:string,attack:number,hp:number,c:Cost,description:string,rarity:Definition['rarity']='common',sacrifice=false):Definition=>({id,name,kind,attack,hp,cost:c,description,rarity,sacrifice});
export const CARDS:Record<CardId,Definition>={
 raven:card('raven','Corvo velato','Bestia',1,1,cost(),'Un presagio tra le nebbie.','common',true),
 rat:card('rat','Ratto delle cripte','Bestia',0,2,cost(),'Una fragile offerta al Velo.','common',true),
 wisp:card('wisp','Sussurro errante','Spirito',0,1,cost(),'Un frammento di anima.','common',true),
 wolf:card('wolf','Lupo abissale','Bestia',3,4,cost(2),'La fame non conosce pietà.','rare'),
 knight:card('knight','Cavaliere delle ceneri','Non morto',3,4,cost(0,3),'Risorge dalle ossa dei caduti.','rare'),
 shade:card('shade','Custode del Velo','Spirito',3,3,cost(0,0,2),'Percorre il confine dei mondi.','rare'),
 guardian:card('guardian','Sentinella antica','Elementale',2,6,cost(1,2),'Radici profonde, volontà eterna.','rare'),
 demon:card('demon','Divoratore di anime','Demone',5,5,cost(2,0,2),'Il suo prezzo è la rovina.','epic'),
 skeleton:card('skeleton','Scheletro errante','Non morto',2,2,cost(1),'Non conosce il riposo.'),
 imp:card('imp','Folletto spinoso','Aberrazione',2,1,cost(1),'Si cela tra i rovi.'),
 stag:card('stag','Cervo del crepuscolo','Spirito',3,5,cost(0,2,1),'Custode dei sentieri perduti.','epic'),
 king:card('king','Sovrano del silenzio','Spirito',5,6,cost(0,0,4),'Un re senza un regno.','legendary')
};
export interface Card {uid:string; id:CardId;level:number;}
export const uid=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)+Date.now();
export const makeCard=(id:CardId,level=0):Card=>({uid:uid(),id,level});
export const starter=():Card[]=>['wolf','wolf','wolf','knight','knight','knight','shade','shade','guardian','guardian','demon','skeleton','skeleton','skeleton','skeleton','imp','imp','imp','stag','stag'].map(x=>makeCard(x as CardId));
export const sacrificeDeck=()=>['raven','raven','raven','raven','rat','rat','rat','rat','wisp','wisp'].map(x=>makeCard(x as CardId));
export function shuffle<T>(input:T[],random=Math.random):T[]{const a=[...input];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}
export const stat=(c:Card)=>({attack:CARDS[c.id].attack+c.level,hp:CARDS[c.id].hp+c.level});
export const validCard=(c:unknown):c is Card=>{if(!c||typeof c!=='object')return false;const a=c as Card;return typeof a.uid==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(a.uid)&&Object.hasOwn(CARDS,a.id)&&Number.isInteger(a.level)&&a.level>=0&&a.level<=5;};
