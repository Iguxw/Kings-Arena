import assert from 'node:assert/strict';
import {test} from 'node:test';
import {command,demoInitial,sequence} from '../lib/arena.ts';
import {scopedBroadcast} from '../lib/broadcast-scope.ts';
import {SKIPPED_BAN} from '../lib/draft-automation.ts';

for(const bestOf of [3,5])test(`Fearless MD${bestOf} exposes only prior drafts of the selected series`,()=>{
 let state=demoInitial();
 const stage=state.activeStage||'main',match=state.matches[0];
 match.bestOf=bestOf;
 state=command(state,{type:'roomCreate',matchId:match.id,mode:'fearless'});
 const room=state.rooms[0],current=state.matches[0];
 const view=(scene='draft')=>scopedBroadcast(state,{stage,scene});
 assert.equal(view().draftSeriesHistory,undefined);
 for(let number=1;number<bestOf;number++){
  const draft=sequence.map(([kind],index)=>index===0?SKIPPED_BAN:kind==='pick'&&index===6?'Wukong':`Champion${number}x${index}`);
  room.games.push({number,draft,blue:current.a,red:current.b,winner:number%2?current.a:current.b,finishedAt:'2026-11-22',teams:[]});
  if(number%2)current.scoreA++;else current.scoreB++;
 }
 state.rooms.unshift({...room,stageId:'other-stage',games:[{number:1,draft:['OtherStageChampion']}]});
 const projected=view(),history=projected.draftSeriesHistory;
 assert.equal(history.matchId,current.id);
 assert.deepEqual(history.games.map(g=>g.number),Array.from({length:bestOf-1},(_,i)=>i+1));
 for(const game of history.games){
  assert.equal(game.picks.length,10);
  assert.equal(game.bans.length,9);
  assert.ok(game.picks.includes('MonkeyKing'));
  assert.ok(!game.bans.includes(SKIPPED_BAN));
 }
 assert.equal(projected.rooms,undefined);
 assert.ok(!JSON.stringify(history).includes(room.token));
 assert.equal(view('score').draftSeriesHistory,undefined);
 room.mode='normal';
 assert.equal(view().draftSeriesHistory,undefined);
});
