import {DatabaseSync} from 'node:sqlite';
import {commitDraftTimeouts,DRAFT_ADMISSION_SETTLE_MS,draftTurnKey,reserveDraftConfirmation} from '../lib/draft-admission.ts';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {confirmedRoomDraft,draftReceipt} from '../lib/room-confirmation.ts';
import {mergeDraftReceipt} from '../lib/room-client.ts';
import {advanceExpiredDrafts,settleDraftRow,SKIPPED_BAN} from '../lib/draft-automation.ts';
import {demoInitial,command,sequence} from '../lib/arena.ts';import {captainCommand,lockouts,championStats} from '../lib/competition.ts';
import {CAPTAIN_CONFIRM_GRACE_MS,startTimer} from '../lib/draft-timer.ts';import {championSnapshotCatalog} from '../lib/champion-snapshot.ts';import {mergeRoomReply} from '../lib/room-client.ts';
function setup(mode='normal'){let s=demoInitial();s=command(s,{type:'roomCreate',matchId:s.activeMatch,mode});const id=s.rooms[0].id;for(const [key,team,side]of[['a','t0','blue'],['b','t1','red']]){s=captainCommand(s,id,{type:'claim',teamId:team},key);s=captainCommand(s,id,{type:'side',side},key)}s=command(s,{type:'roomApprove',roomId:id});return s}
function expire(s,index,now=100000){const r=s.rooms[0],m=s.matches[0];r.draft=Array.from({length:index},(_,i)=>'Champion'+i);m.draft=[...r.draft];r.timer=startTimer(45,now-45001-CAPTAIN_CONFIRM_GRACE_MS);m.timer={...r.timer};return {r,m,now}}
test('45 seconds is the default; a timed-out ban is consumed once, without banning a champion',()=>{const s=setup(),{r,m,now}=expire(s,0);assert.equal(r.seconds,45);assert.equal(startTimer().seconds,45);assert.equal(advanceExpiredDrafts(s,now),true);assert.deepEqual(r.draft,[SKIPPED_BAN]);assert.deepEqual(m.draft,r.draft);assert.equal(r.timer.deadline,now+45000);assert.equal(advanceExpiredDrafts(s,now),false);assert.equal(m.autoDraft[0].kind,'ban');});
test('automatic pick excludes used, disabled and Fearless champions, including aliases',()=>{const s=setup('fearless'),{r,m,now}=expire(s,6);s.champions=Object.fromEntries(championSnapshotCatalog.map(c=>[c.id,{...c,enabled:false}]));s.champions.Wukong={id:'Wukong',name:'Wukong',enabled:false};s.champions.Ahri={id:'Ahri',name:'Ahri',enabled:true};s.champions.Lux={id:'Lux',name:'Lux',enabled:true};s.champions.FutureChampion={id:'FutureChampion',name:'Future',enabled:true};r.games=[{draft:[...Array(6).fill(SKIPPED_BAN),'Lux'],blue:'t0',red:'t1',winner:'t0'}];r.draft[0]='Ahri';m.draft=[...r.draft];advanceExpiredDrafts(s,now,()=>0);assert.equal(r.draft[6],'FutureChampion');assert.equal(m.autoDraft[0].kind,'pick');assert.equal(r.timer.seconds,45)});
test('closed, inactive, waiting, paused and legacy drafts never advance unexpectedly',()=>{for(const kind of ['closed','inactive','waiting','paused','legacy']){const s=setup(),{r,m,now}=expire(s,0);if(kind==='closed'){r.closed=true;m.autoTimeouts=false}if(kind==='inactive')r.stageId='other';if(kind==='waiting')r.phase='waiting';if(kind==='paused')r.timer.paused=true;if(kind==='legacy'){delete r.autoTimeouts;delete m.autoTimeouts}if(kind==='inactive')m.autoTimeouts=false;assert.equal(advanceExpiredDrafts(s,now),false,kind)}});
test('empty legal pool pauses for the organizer instead of making an illegal pick',()=>{const s=setup(),{r,m,now}=expire(s,6);s.champions=Object.fromEntries(championSnapshotCatalog.map(c=>[c.id,{...c,enabled:false}]));assert.equal(advanceExpiredDrafts(s,now),true);assert.equal(r.draft.length,6);assert.equal(r.timer.paused,true);assert.match(m.draftIssue,/Nenhum campeão/);assert.equal(advanceExpiredDrafts(s,now+100000),false)});
test('all 20 automatic actions finish draft, preserve history and omit lost bans from champion rates and Ironman locks',()=>{let s=setup('ironman');for(let i=0;i<20;i++){const r=s.rooms[0],now=Date.now();r.timer.deadline=now-1-CAPTAIN_CONFIRM_GRACE_MS;s.matches[0].timer={...r.timer};assert.equal(advanceExpiredDrafts(s,now,()=>0),true);assert.equal(r.draft.length,i+1)}const r=s.rooms[0];assert.equal(r.phase,'result');assert.equal(r.games.length,0);assert.equal(r.closed,undefined);assert.deepEqual(r.seats.map(x=>x.sessionHash),['a','b']);assert.ok(!s.matches[0].winner);assert.equal(s.matches[0].scoreA,0);assert.equal(s.matches[0].scoreB,0);assert.equal(r.timer.paused,true);assert.equal(r.draft.filter(id=>id===SKIPPED_BAN).length,10);assert.equal(new Set(r.draft.filter(id=>id!==SKIPPED_BAN)).size,10);s=command(s,{type:'roomResult',roomId:r.id,winner:'t0'});assert.equal(s.rooms[0].games[0].autoDraft.length,20);assert.ok(!lockouts(s.rooms[0]).includes(SKIPPED_BAN));assert.ok(!championStats(s).rows.some(x=>x.id===SKIPPED_BAN));assert.equal(s.rooms[0].phase,'waiting');});
function draftDatabase(state) {
 const sql = new DatabaseSync(':memory:');
 sql.exec('CREATE TABLE arena_state (id TEXT PRIMARY KEY, data TEXT NOT NULL, revision INTEGER NOT NULL)');
 sql.prepare('INSERT INTO arena_state VALUES (?, ?, ?)').run('main', JSON.stringify(state), 7);
 const db = {
  prepare(query) {
   const statement = sql.prepare(query);
   let args = [];
   return {
    bind(...values) {args=values;return this},
    async run() {return {meta:statement.run(...args)}},
    async first() {return statement.get(...args)},
    async all() {return {results:statement.all(...args)}},
   };
  },
  async batch(statements) {
   sql.exec('BEGIN');
   try {
    const results=[];
    for(const statement of statements)results.push(await statement.run());
    sql.exec('COMMIT');
    return results;
   }catch(error){sql.exec('ROLLBACK');throw error}
  },
 };
 return {db, sql, read:()=>sql.prepare('SELECT data,revision FROM arena_state').get()};
}

test('concurrent expiration polls conditionally write exactly one action',async t=>{
 const state=setup();
 expire(state,0,Date.now()-DRAFT_ADMISSION_SETTLE_MS);
 const {db,sql,read}=draftDatabase(state);
 t.after(()=>sql.close());
 const input=read();
 const replies=await Promise.all([settleDraftRow(db,input),settleDraftRow(db,input)]);
 assert.deepEqual(replies.map(r=>r.revision),[8,8]);
 assert.deepEqual(JSON.parse(read().data).rooms[0].draft,[SKIPPED_BAN]);
});

test('a reserved confirmation prevents an automatic write even after the poll read the state',async t=>{
 const state=setup();
 const now=Date.now();
 const {r}=expire(state,6,now-DRAFT_ADMISSION_SETTLE_MS);
 const {db,sql,read}=draftDatabase(state);
 t.after(()=>sql.close());
 const input=read();
 const automatic=structuredClone(state);
 assert.equal(advanceExpiredDrafts(automatic,now,()=>0),true);
 const manual=captainCommand(structuredClone(state),r.id,{type:'draft',index:6,gameNumber:1,champion:'Ahri'},'a',r.timer.deadline-2000);
 const reservation=await reserveDraftConfirmation(db,r,input.revision);
 assert.ok(reservation);
 const write=await commitDraftTimeouts(db,JSON.stringify(automatic),input.revision,[draftTurnKey(r)]);
 assert.equal(write.meta.changes,0);
 assert.equal((await settleDraftRow(db,input)).revision,7);
 sql.prepare('UPDATE draft_admissions SET expires_at = 0 WHERE id = ?').run(reservation);
 assert.equal((await settleDraftRow(db,input)).revision,8);
 assert.equal(await reserveDraftConfirmation(db,r,input.revision),undefined);
 assert.deepEqual(manual.rooms[0].draft.slice(6),['Ahri']);
});
test('undo removes automatic annotation and pauses; reapproval clears previous automatic metadata',()=>{let s=setup();const {r}=expire(s,0,Date.now());advanceExpiredDrafts(s);s=command(s,{type:'roomUndo',roomId:r.id});assert.equal(s.rooms[0].autoDraft.length,0);assert.equal(s.matches[0].autoDraft.length,0);assert.equal(s.rooms[0].timer.paused,true)});
test('room replies never rewind confirmed actions or reset a measured clock offset',()=>{const previous={revision:4,room:{draft:['Ahri']},serverOffset:300};assert.equal(mergeRoomReply(previous,{revision:3,room:{draft:[]}},0,100),previous);assert.equal(mergeRoomReply(previous,{revision:5,room:{draft:['Ahri','Lux']},serverNow:1300},900,1100).serverOffset,300);assert.equal(mergeRoomReply(previous,{revision:5,room:{draft:['Ahri','Lux']}},900,1100).serverOffset,300)});

test('captain confirmation uses server receipt time and automation waits for the same grace boundary',()=>{
 const s=setup(),r=s.rooms[0],deadline=Date.now()-3000;
 r.timer.deadline=deadline;
 s.matches[0].timer={...r.timer};
 const end=deadline+CAPTAIN_CONFIRM_GRACE_MS;
 const draft={type:'draft',champion:'Ahri'};
 assert.equal(advanceExpiredDrafts(structuredClone(s),end-1),false);
 assert.throws(()=>captainCommand(structuredClone(s),r.id,draft,'b',end-1),/vez/);
 assert.throws(()=>captainCommand(structuredClone(s),r.id,draft,'a',end),/Tempo esgotado/);
 const confirmed=captainCommand(structuredClone(s),r.id,draft,'a',end-1);
 assert.deepEqual(confirmed.rooms[0].draft,['Ahri']);
 assert.equal(advanceExpiredDrafts(confirmed,end),false);
 assert.equal(advanceExpiredDrafts(s,end),true);
 assert.deepEqual(r.draft,[SKIPPED_BAN]);
});

test('a pick sent with two seconds left survives a slow connection and retries only acknowledge that same action',()=>{
 const s=setup('fearless'),{r,m}=expire(s,6);
 const deadline=100000,clicked=deadline-2000,received=clicked+4800;
 r.timer.deadline=deadline;m.timer={...r.timer};
 const action={type:'draft',index:6,gameNumber:1,champion:'Ahri'};
 assert.equal(advanceExpiredDrafts(s,received,()=>0),false);
 assert.equal(confirmedRoomDraft(r,action,'a'),false);
 assert.throws(()=>captainCommand(structuredClone(s),r.id,action,'a',deadline+CAPTAIN_CONFIRM_GRACE_MS));
 assert.equal(advanceExpiredDrafts(structuredClone(s),deadline+CAPTAIN_CONFIRM_GRACE_MS,()=>0),true);
 const next=captainCommand(s,r.id,action,'a',received);
 const room=next.rooms[0];
 assert.deepEqual(room.draft.slice(6),['Ahri']);
 assert.equal(confirmedRoomDraft(room,action,'a'),true);
 assert.equal(confirmedRoomDraft(room,action,'b'),false);
 assert.equal(confirmedRoomDraft(room,{...action,gameNumber:2},'a'),false);
 const automatic=structuredClone(room);automatic.autoDraft=[{index:6,kind:'pick',champion:'Ahri',at:received}];
 assert.equal(confirmedRoomDraft(automatic,action,'a'),false);
 const receipt=draftReceipt(room,8,received);
 assert.ok(!JSON.stringify(receipt).includes('sessionHash'));
 assert.ok(!Object.hasOwn(receipt.receipt,'token'));
 const prior={revision:7,serverNow:received-1,serverOffset:42,teams:[{id:'t0'}],room:{id:room.id,games:[],draft:room.draft.slice(0,6)}};
 const merged=mergeDraftReceipt(prior,receipt);
 assert.equal(merged.room.draft[6],'Ahri');
 assert.equal(merged.serverOffset,42);
 assert.equal(merged.teams,prior.teams);
 assert.equal(mergeDraftReceipt(merged,{...receipt,revision:6}),merged);
 assert.equal(mergeDraftReceipt(prior,{...receipt,receipt:{...receipt.receipt,gameNumber:2}}),prior);
});
