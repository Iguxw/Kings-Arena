import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoInitial as initial,command,sequence} from '../lib/arena.ts';
import {captainCommand,lockouts,championStats,currentStage,stageList} from '../lib/competition.ts';
import {overlayConfig,overlayMatch} from '../lib/overlays.ts';
import {advanceExpiredDrafts} from '../lib/draft-automation.ts';
import {CAPTAIN_CONFIRM_GRACE_MS} from '../lib/draft-timer.ts';
import {championSnapshotCatalog} from '../lib/champion-snapshot.ts';
function setup(mode='normal',bestOf=3){let s=initial();s.bestOf=bestOf;s=command(s,{type:'roomCreate',matchId:s.activeMatch,mode});const id=s.rooms[0].id;s=captainCommand(s,id,{type:'claim',teamId:'t0'},'captain0');s=captainCommand(s,id,{type:'claim',teamId:'t1'},'captain1');return {s,id}}
function ready(s,id){s=captainCommand(s,id,{type:'side',side:'blue'},'captain0');s=captainCommand(s,id,{type:'side',side:'red'},'captain1');return command(s,{type:'roomApprove',roomId:id})}
function draft(s,id,n=0){for(let i=0;i<20;i++)s=captainCommand(s,id,{type:'draft',champion:`Champion${n*20+i}`},sequence[i][1]==='a'?'captain0':'captain1');return s}
for(const bestOf of [3,5])test(`Fearless MD${bestOf} rejects active bans and previous picks for both captains and the random pick`,()=>{
 let {s,id}=setup('fearless',bestOf);
 s.matches[0].bestOf=bestOf;
 const submit=champion=>{
  const turn=sequence[s.rooms[0].draft.length][1]==='a'?'captain0':'captain1';
  s=captainCommand(s,id,{type:'draft',champion},turn);
 };
 const previous=['Ahri','Lux','Sona','Zed','Ashe','Annie','MonkeyKing','Jinx','Darius','Caitlyn','Vi','Leona','Nami','Garen','Riven','Ezreal','Morgana','Aatrox','Alistar','Akali'];
 s=ready(s,id);
 previous.forEach(submit);
 s=ready(command(s,{type:'roomResult',roomId:id,winner:'t0'}),id);
 assert.throws(()=>submit('Wukong'),/indisponível/);
 ['Lulu','Brand','Karma','Syndra','Orianna','Poppy'].forEach(submit);
 assert.throws(()=>submit('Lulu'),/indisponível/);
 assert.throws(()=>submit('Jinx'),/indisponível/);
 submit('Ahri');
 assert.throws(()=>submit('Wukong'),/indisponível/);
 assert.throws(()=>submit('Lulu'),/indisponível/);
 const allowed=new Set(['Lulu','Jinx','MonkeyKing','Zyra']);
 s.champions=Object.fromEntries(championSnapshotCatalog.map(c=>[c.id,{...c,enabled:allowed.has(c.id)}]));
 const room=s.rooms[0],now=Date.now();
 room.timer.deadline=now-CAPTAIN_CONFIRM_GRACE_MS-1;
 s.matches[0].timer={...room.timer};
 assert.equal(advanceExpiredDrafts(s,now,()=>0),true);
 assert.equal(room.draft.at(-1),'Zyra');
});
test('captains cannot start a draft without approval, occupy other team, or act out of turn',()=>{let {s,id}=setup();assert.throws(()=>captainCommand(s,id,{type:'claim',teamId:'t1'},'captain0'));assert.throws(()=>captainCommand(s,id,{type:'draft',champion:'Ahri'},'captain0'));assert.throws(()=>command(s,{type:'roomApprove',roomId:id}));s=ready(s,id);assert.throws(()=>captainCommand(s,id,{type:'draft',champion:'Ahri'},'captain1'));assert.throws(()=>command(s,{type:'resetDraft'}));assert.throws(()=>command(s,{type:'result',scoreA:2,scoreB:0}));});
test('single link persists across all five games; approval is required each time and final winner advances',()=>{let {s,id}=setup('normal',5);const token=s.rooms[0].token;for(let n=0;n<5;n++){s=ready(s,id);s=draft(s,id,n);s=command(s,{type:'roomResult',roomId:id,winner:n%2?'t1':'t0'});assert.equal(s.rooms[0].token,token);if(n<4){assert.equal(s.rooms[0].phase,'waiting');assert.throws(()=>captainCommand(s,id,{type:'draft',champion:'Next'},'captain0'))}}assert.equal(s.rooms[0].phase,'complete');assert.equal(s.matches[0].scoreA,3);assert.equal(s.matches[0].scoreB,2);assert.equal(s.matches.find(x=>x.id==='r1m0').a,'t0');assert.equal(s.rooms[0].games.length,5);assert.throws(()=>command(s,{type:'roomApprove',roomId:id}));});
test('fearless locks previous picks of both teams, ironman also locks bans; normal resets',()=>{for(const mode of ['normal','fearless','ironman']){let {s,id}=setup(mode);s=draft(ready(s,id),id);s=command(s,{type:'roomResult',roomId:id,winner:'t0'});const locked=lockouts(s.rooms[0]);assert.equal(locked.length,mode==='normal'?0:mode==='fearless'?10:20);s=ready(s,id);if(mode!=='normal')assert.throws(()=>captainCommand(s,id,{type:'draft',champion:'Champion6'},'captain0'));if(mode==='fearless')assert.ok(!locked.includes('Champion0'));}});
test('stats count recorded games, correct winning side and pick denominator',()=>{let {s,id}=setup();s=draft(ready(s,id),id);s=command(s,{type:'roomResult',roomId:id,winner:'t0'});const stats=championStats(s);assert.equal(stats.totalGames,1);assert.equal(stats.rows.find(x=>x.id==='Champion6').winrate,100);assert.equal(stats.rows.find(x=>x.id==='Champion7').winrate,0);assert.equal(stats.rows.find(x=>x.id==='Champion6').pickrate,100);});
test('stage switch preserves bracket and rooms; overlays save independently by stage and scene',()=>{let {s,id}=setup();const config=overlayConfig(s,'score');s=command(s,{type:'overlay',scene:'score',stageId:'main',config:{...config,followBrand:false,accent:'#ff0000'}});assert.equal(overlayConfig(s,'score','main').accent,'#ff0000');assert.notEqual(overlayConfig(s,'draft','main').accent,'#ff0000');s=command(s,{type:'stageCreate',name:'Final',format:'Final',bestOf:5,mode:'ironman',teamIds:['t0','t1']});assert.equal(s.bestOf,5);assert.throws(()=>captainCommand(s,id,{type:'side',side:'blue'},'captain0'));s=command(s,{type:'stageSwitch',id:'main'});assert.equal(s.matches.length,7);assert.equal(s.rooms[0].id,id);assert.equal(s.bestOf,3);assert.equal(stageList(s).length,2);});
test('edit preserves IDs, Riot ID change clears account, removal is recoverable, photos reject unsafe URLs',()=>{let s=initial();s.players[0].account={level:10};s=command(s,{type:'playerEdit',id:'p0',nick:'New',riotId:'New#BR1',role:'MID',teamId:'t0',photo:''});assert.equal(s.players[0].id,'p0');assert.equal(s.players[0].account,undefined);s=command(s,{type:'playerDelete',id:'p0'});assert.equal(s.players[0].deleted,true);s=command(s,{type:'playerRestore',id:'p0'});assert.equal(s.players[0].deleted,false);assert.throws(()=>command(s,{type:'teamEdit',id:'t0',name:'Team',tag:'NEW',color:'#abcdef',photo:'javascript:alert(1)'}));});
