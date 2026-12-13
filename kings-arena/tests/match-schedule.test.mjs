import {test} from 'node:test';
import assert from 'node:assert/strict';
import {command,demoInitial} from '../lib/arena.ts';
import {stageList} from '../lib/competition.ts';
import {scheduledMatches,nextScheduledMatch,matchTimeFromCalendar,normalizeMatchTime,matchTimeLabel} from '../lib/match-schedule.ts';
import {overlayConfig,overlayMatch,overlayCountdownTarget,validateConfig} from '../lib/overlays.ts';
import {scopedBroadcast} from '../lib/broadcast-scope.ts';
import {buildFlow,flowRows} from '../lib/flow.ts';
import {startTimer} from '../lib/draft-timer.ts';
import {liveGameKey} from '../lib/live-game.ts';
const friday='2026-11-20T23:30:00.000Z',saturday='2026-11-21T18:00:00.000Z',sunday='2026-11-22T18:00:00.000Z';
function fixture(){const s=demoInitial();s.matches[4].a='t0';s.matches[4].b='t2';s.matches[4].scheduledAt=friday;s.matches[1].scheduledAt=saturday;s.matches[0].scheduledAt=sunday;return s}
test('Brasília dates are stored as UTC and permit past schedule entries without accepting impossible dates',()=>{assert.equal(matchTimeFromCalendar('2026-11-20T20:30'),friday);assert.equal(normalizeMatchTime('2026-11-20T23:30:00Z'),friday);assert.match(matchTimeLabel(friday),/20\/11\/2026.*20:30/);assert.equal(normalizeMatchTime(''),'');for(const value of ['2026-02-30T20:30:00Z','2026-11-21T24:00:00Z','2026-11-21T20:30','tomorrow',null,4])assert.throws(()=>normalizeMatchTime(value));assert.throws(()=>matchTimeFromCalendar('2026-02-30T20:30'));assert.throws(()=>matchTimeFromCalendar('2026-11-21T25:00'))});
test('schedule ordering crosses rounds and dates, leaves unscheduled games last, and preserves ties without changing bracket order',()=>{const s=fixture(),before=s.matches.map(m=>m.id);s.matches[2].scheduledAt=saturday;assert.deepEqual(scheduledMatches(s.matches).slice(0,4).map(m=>m.id),['r1m0','r0m1','r0m2','r0m0']);assert.deepEqual(s.matches.map(m=>m.id),before);assert.equal(scheduledMatches(s.matches).at(-1).id,'r2m0')});
test('upcoming output follows the earliest playable scheduled series, including overdue games, while excluding completed and unresolved pairs',()=>{const s=fixture();assert.equal(nextScheduledMatch(s).id,'r1m0');s.matches[4].winner='t0';assert.equal(nextScheduledMatch(s).id,'r0m1');s.matches[1].a=null;assert.equal(nextScheduledMatch(s).id,'r0m0');s.matches.forEach(m=>m.winner=m.a||'winner');assert.equal(nextScheduledMatch(s),undefined)});
test('an active draft or series stays active and is skipped in favor of the next scheduled opponent pair',()=>{const s=fixture();s.activeMatch='r1m0';assert.equal(nextScheduledMatch(s).id,'r1m0');s.matches[4].draft=['Ahri'];assert.equal(nextScheduledMatch(s).id,'r0m1');assert.equal(s.activeMatch,'r1m0');s.matches[4].draft=[];s.matches[4].scoreA=1;assert.equal(nextScheduledMatch(s).id,'r0m1');const legacy=demoInitial();assert.equal(nextScheduledMatch(legacy).id,'r0m1')});
test('bulk scheduling and clearing are atomic, scoped to a phase and never change score, timer, active match or live connector identity',()=>{const s=fixture(),m=s.matches[0];m.timer=startTimer(45);const original=JSON.stringify(s),key=liveGameKey(s,m);const result=command(s,{type:'matchSchedule',stageId:'main',entries:[{matchId:m.id,scheduledAt:saturday},{matchId:s.matches[4].id,scheduledAt:''}]});assert.equal(result.matches[0].scheduledAt,saturday);assert.equal(result.matches[4].scheduledAt,undefined);assert.equal(result.activeMatch,s.activeMatch);assert.deepEqual(result.matches[0].timer,m.timer);assert.equal(result.matches[0].scoreA,m.scoreA);assert.equal(liveGameKey(result,result.matches[0]),key);assert.equal(JSON.stringify(s),original);for(const entries of [[{matchId:m.id,scheduledAt:friday},{matchId:m.id,scheduledAt:sunday}],[{matchId:m.id,scheduledAt:friday},{matchId:'missing',scheduledAt:friday}],[{matchId:m.id,scheduledAt:'invalid'}],[]])assert.throws(()=>command(s,{type:'matchSchedule',stageId:'main',entries}));assert.equal(JSON.stringify(s),original)});
test('editing an inactive phase with repeated match IDs survives phase switching and does not alter the active phase',()=>{let s=command(demoInitial(),{type:'stageCreate',name:'Final',format:'Final',kind:'single',bestOf:1,mode:'normal',teamIds:['t0','t1']});const phase=s.activeStage,activeBefore=JSON.stringify(s.matches);s=command(s,{type:'matchSchedule',stageId:'main',entries:[{matchId:'r0m0',scheduledAt:friday}]});assert.equal(s.activeStage,phase);assert.equal(JSON.stringify(s.matches),activeBefore);assert.equal(stageList(s).find(p=>p.id==='main').matches[0].scheduledAt,friday);s=command(s,{type:'stageSwitch',id:'main'});assert.equal(s.matches[0].scheduledAt,friday);assert.throws(()=>command(s,{type:'matchSchedule',stageId:'missing',entries:[{matchId:'r0m0',scheduledAt:friday}]}))});
test('manual overlay selection overrides agenda order; automatic countdown follows exactly the selected series in the public feed',()=>{const s=fixture(),c=overlayConfig(s,'next');assert.equal(c.followMatchSchedule,true);assert.equal(overlayMatch(s,'next',c).id,'r1m0');assert.equal(overlayCountdownTarget(overlayMatch(s,'next',c),c),friday);c.matchId='r0m0';c.scheduledAt=saturday;assert.equal(overlayMatch(s,'next',c).id,'r0m0');assert.equal(overlayCountdownTarget(overlayMatch(s,'next',c),c),sunday);c.followMatchSchedule=false;assert.equal(overlayCountdownTarget(overlayMatch(s,'next',c),c),saturday);s.overlays={'main:next':{...overlayConfig(s,'next'),scheduledAt:saturday}};const view=scopedBroadcast(s,{stage:'main',scene:'next'}),vc=overlayConfig(view,'next','main'),vm=overlayMatch(view,'next',vc);assert.equal(vm.id,'r1m0');assert.equal(overlayCountdownTarget(vm,vc),friday);assert.deepEqual(new Set(view.teams.map(t=>t.id)),new Set(['t0','t2']));assert.equal(overlayConfig(s,'standby').followMatchSchedule,false)});
test('existing manual countdown works without a match date and rejects malformed follow-agenda flags',()=>{const s=demoInitial(),c={...overlayConfig(s,'next'),scheduledAt:saturday};assert.equal(overlayCountdownTarget(overlayMatch(s,'next',c),c),saturday);assert.equal(validateConfig(c,s).followMatchSchedule,true);assert.throws(()=>validateConfig({...c,followMatchSchedule:'yes'},s));assert.equal(overlayCountdownTarget(undefined,c),saturday)});
test('private presentation scenes can render for an existing stage before the first match',()=>{
 const s=demoInitial();
 s.matches=[];
 s.activeMatch='';
 s.stages=[{id:'main',name:'Abertura',format:'Playoffs',bestOf:3,draftMode:'normal',matches:[],activeMatch:''}];
 for(const scene of ['standby','next']){
  s.overlays={[`main:${scene}`]:{...overlayConfig(s,scene),scheduledAt:saturday}};
  const view=scopedBroadcast(s,{stage:'main',scene});
  assert.ok(view);
  assert.deepEqual(view.matches,[]);
  assert.deepEqual(view.teams,[]);
  const config=overlayConfig(view,scene,'main');
  assert.equal(overlayCountdownTarget(overlayMatch(view,scene,config),config),saturday);
  assert.equal(scopedBroadcast(s,{stage:'missing',scene}),null);
 }
 assert.equal(scopedBroadcast(s,{stage:'main',scene:'draft'}),null);
});
test('editing bracket labels does not discard schedules of unstarted games',()=>{const s=fixture(),rows=flowRows(s.matches).map(r=>({...r,bestOf:3}));rows[0].label='Confronto agendado';const matches=buildFlow(s,rows);assert.equal(matches.find(m=>m.id==='r0m0').scheduledAt,sunday);assert.equal(matches.find(m=>m.id==='r1m0').scheduledAt,friday);assert.deepEqual(s.matches[0].draft,[])});
