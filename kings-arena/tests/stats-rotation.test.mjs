import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoInitial} from '../lib/arena.ts';
import {statsRotationTeams,statsRotationIndex} from '../lib/stats-rotation.ts';
import {scopedBroadcast} from '../lib/broadcast-scope.ts';
import {overlayConfig,overlayMatch} from '../lib/overlays.ts';

test('active-match statistics alternate at 15 seconds and wrap at 30 seconds',()=>{
 const s=demoInitial(),m=s.matches.find(m=>m.id===s.activeMatch),pair=statsRotationTeams(s);
 assert.deepEqual(pair.map(t=>t.id),[m.a,m.b]);
 for(const [elapsed,id] of [[0,m.a],[14999,m.a],[15000,m.b],[29999,m.b],[30000,m.a],[45000,m.b],[300000,m.a]])assert.equal(pair[statsRotationIndex(elapsed,pair.length)].id,id);
});
test('manual team stays fixed, missing and duplicate participants never create blank slides',()=>{
 const s=demoInitial(),m=s.matches[0];assert.deepEqual(statsRotationTeams(s,m.b).map(t=>t.id),[m.b]);assert.equal(statsRotationIndex(30000,1),0);
 assert.deepEqual(statsRotationTeams(s,undefined,{...m,b:null}).map(t=>t.id),[m.a]);
 assert.deepEqual(statsRotationTeams(s,undefined,{...m,b:m.a}).map(t=>t.id),[m.a]);
 s.teams.find(t=>t.id===m.b).deleted=true;assert.deepEqual(statsRotationTeams(s,undefined,m).map(t=>t.id),[m.a]);
 assert.deepEqual(statsRotationTeams({...s,teams:[]}),[]);
});
test('private OBS statistics include both participants and exclude unrelated teams and players',()=>{
 const s=demoInitial(),m=s.matches.find(m=>m.id===s.activeMatch),view=scopedBroadcast(s,{stage:'main',scene:'teamstats'}),ids=[m.a,m.b];
 assert.deepEqual(view.teams.map(t=>t.id),s.teams.filter(t=>ids.includes(t.id)).map(t=>t.id));assert.equal(view.teams.length,2);
 assert.ok(view.players.every(p=>ids.includes(p.teamId)));assert.deepEqual(Object.keys(view.broadcastStats).sort(),[...ids].sort());
 assert.deepEqual(statsRotationTeams(view).map(t=>t.id),ids);
 s.overlays={'main:teamstats':{...overlayConfig(s,'teamstats'),statsTeamId:m.b}};
 const fixed=scopedBroadcast(s,{stage:'main',scene:'teamstats'});assert.deepEqual(fixed.teams.map(t=>t.id),[m.b]);assert.deepEqual(Object.keys(fixed.broadcastStats),[m.b]);
});
test('automatic stats follow the active match even with a stale saved match; other championships stay scoped',()=>{
 const s=demoInitial(),selected=s.matches.find(m=>m.a&&m.b&&m.id!==s.activeMatch);assert.ok(selected);
 s.overlays={'main:teamstats':{...overlayConfig(s,'teamstats'),matchId:selected.id}};
 const current=s.matches.find(m=>m.id===s.activeMatch);const view=scopedBroadcast(s,{stage:'main',scene:'teamstats'});assert.deepEqual(statsRotationTeams(view).map(t=>t.id),[current.a,current.b]);s.activeMatch=selected.id;const changed=scopedBroadcast(s,{stage:'main',scene:'teamstats'});assert.deepEqual(statsRotationTeams(changed).map(t=>t.id),[selected.a,selected.b]);
 const stage={id:'other-stage',name:'Other',bestOf:1,draftMode:'normal',matches:[selected],activeMatch:selected.id};
 s.championships=[{id:'other',name:'Other',activeStage:stage.id,stages:[stage],rooms:[],teamIds:[selected.a,selected.b]}];
 const other=scopedBroadcast(s,{stage:stage.id,scene:'teamstats'});assert.deepEqual(statsRotationTeams(other).map(t=>t.id),[selected.a,selected.b]);
});


test('no active match never falls back to an unrelated first game or team',()=>{const s=demoInitial();s.activeMatch='';const match=overlayMatch(s,'teamstats',overlayConfig(s,'teamstats'));assert.equal(match,undefined);assert.deepEqual(statsRotationTeams(s),[]);const view=scopedBroadcast(s,{stage:'main',scene:'teamstats'});assert.deepEqual(view.teams,[]);assert.deepEqual(view.players,[]);assert.deepEqual(view.matches,[])});
