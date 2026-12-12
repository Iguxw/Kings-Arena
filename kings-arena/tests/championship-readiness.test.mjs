import {CAPTAIN_CONFIRM_GRACE_MS} from '../lib/draft-timer.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeArenaReply} from '../lib/arena-client.ts';
import {mergeRoomReply} from '../lib/room-client.ts';
import {demoInitial,command} from '../lib/arena.ts';
import {captainCommand,lockouts} from '../lib/competition.ts';
import {advanceExpiredDrafts,SKIPPED_BAN} from '../lib/draft-automation.ts';

test('late replies with an equal revision cannot rewind overlay data, captain state or clock',()=>{
 const previous={revision:10,serverNow:5000,state:{title:'Atual'},room:{phase:'drafting'},serverOffset:42};
 const incoming={revision:10,serverNow:4000,state:{title:'Antigo'},room:{phase:'waiting'}};
 assert.equal(mergeArenaReply(previous,incoming,1,2),previous);assert.equal(mergeRoomReply(previous,incoming,1,2),previous);
 for(const merge of [mergeArenaReply,mergeRoomReply]){const fresh=merge(previous,{...incoming,serverNow:6000},1,2);assert.notEqual(fresh,previous);const confirmed=merge(previous,{...incoming,revision:11},1,2);assert.equal(confirmed.revision,11)}
});

for(const [bestOf,mode] of [[1,'normal'],[3,'fearless'],[5,'ironman']])test(`full MD${bestOf} ${mode}: timeout drafts, swapped sides, one room and organizer approval each game`,()=>{
 let s=demoInitial();s.bestOf=bestOf;s.matches[0].bestOf=bestOf;s=command(s,{type:'roomCreate',matchId:s.activeMatch,mode});
 const id=s.rooms[0].id,token=s.rooms[0].token,teams=s.rooms[0].seats.map(x=>x.teamId),winners=bestOf===1?[teams[0]]:bestOf===3?[teams[0],teams[1],teams[0]]:[teams[0],teams[1],teams[0],teams[1],teams[0]];
 for(let i=0;i<2;i++)s=captainCommand(s,id,{type:'claim',teamId:teams[i]},'captain'+i);
 for(let game=0;game<winners.length;game++){
  assert.equal(s.rooms[0].phase,'waiting');assert.throws(()=>captainCommand(s,id,{type:'draft',champion:'Ahri'},'captain0'),/aprova/);
  for(let i=0;i<2;i++)s=captainCommand(s,id,{type:'side',side:(game+i)%2?'red':'blue'},'captain'+i);
  s=command(s,{type:'roomApprove',roomId:id});const blocked=new Set(lockouts(s.rooms[0]));
  for(let action=0;action<20;action++){const r=s.rooms[0],now=Date.now();r.timer.deadline=now-1-CAPTAIN_CONFIRM_GRACE_MS;s.matches[0].timer={...r.timer};assert.equal(advanceExpiredDrafts(s,now,()=>0),true)}
  const r=s.rooms[0];assert.equal(r.phase,'result');assert.equal(r.draft.length,20);assert.equal(r.games.length,game);assert.equal(r.token,token);
  assert.ok(r.draft.filter(c=>c!==SKIPPED_BAN).every(c=>!blocked.has(c)));assert.equal(new Set(r.draft.filter(c=>c!==SKIPPED_BAN)).size,10);
  s=command(s,{type:'roomResult',roomId:id,winner:winners[game]});
 }
 const r=s.rooms[0];assert.equal(r.phase,'complete');assert.equal(r.games.length,winners.length);assert.equal(s.matches[0].winner,teams[0]);assert.equal(s.matches[0].scoreA,Math.ceil(bestOf/2));assert.equal(s.matches[0].scoreB,Math.floor(bestOf/2));assert.equal(r.token,token);assert.deepEqual(r.seats.map(x=>x.sessionHash),['captain0','captain1']);assert.throws(()=>command(s,{type:'roomApprove',roomId:id}));
});
