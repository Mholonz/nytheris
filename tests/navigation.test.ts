import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VillageNavigator,VILLAGE_SPAWN,PORTAL_APPROACH} from '../src/navigation';
const nav=new VillageNavigator([
 {x:70,y:77,width:56,height:57},{x:152,y:65,width:62,height:65},{x:70,y:167,width:60,height:56},
 {x:173,y:151,width:30,height:23},{x:350,y:31,width:50,height:50},
]);
test('village enclosure and obstacles block movement',()=>{
 assert(nav.walkable(VILLAGE_SPAWN));assert(nav.walkable(PORTAL_APPROACH));
 assert(!nav.walkable({x:16,y:200}));assert(!nav.walkable({x:90,y:100}));assert(!nav.walkable({x:188,y:164}));
 assert(!nav.segmentClear(VILLAGE_SPAWN,{x:143,y:260}));
 assert.deepEqual(nav.move({x:143,y:240},0,3),{x:143,y:240});
 assert(!nav.segmentClear({x:65,y:115},{x:145,y:115}));
});
test('click route stays within village, detours and reaches gateway',()=>{
 const route=nav.route(VILLAGE_SPAWN,PORTAL_APPROACH);
 assert(route.length>=1);assert.deepEqual(route.at(-1),PORTAL_APPROACH);
 let current=VILLAGE_SPAWN;
 for(const p of route){assert(nav.segmentClear(current,p));current=p;}
 assert.deepEqual(nav.route(VILLAGE_SPAWN,{x:16,y:200}),[]);
 assert.deepEqual(nav.route(VILLAGE_SPAWN,{x:188,y:164}),[]);
 const detour=nav.route({x:65,y:115},{x:145,y:115});assert(detour.length>1);let cursor={x:65,y:115};for(const p of detour){assert(nav.segmentClear(cursor,p));cursor=p;}
});
