import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,command} from '../lib/arena.ts';
import {stageList} from '../lib/competition.ts';
import {pointsDisplayRows,pointsTable,qualificationSeeds} from '../lib/points.ts';
function setup(bestOf=1){let s=initial();for(let i=0;i<4;i++)s=command(s,{type:'team',name:'Team '+i,tag:'T'+i,color:'#aabbcc'});return command(s,{type:'tournament',title:'Liga',firstStage:'Pontos',kind:'points',bestOf,teamIds:s.teams.map(t=>t.id),qualifierCount:2,winPoints:3,lossPoints:1});}
function finish(s){const ids=s.teams.map(t=>t.id);for(const m of s.matches){const a=ids.indexOf(m.a)<ids.indexOf(m.b);s=command(s,{type:'result',matchId:m.id,scoreA:a?Math.ceil(s.bestOf/2):0,scoreB:a?0:Math.ceil(s.bestOf/2)});}return s;}
test('manual order for a 3–0 / triple 1–2 tie seeds the four MD3 Page series and the final',()=>{
 let s=setup();
 const stage=stageList(s)[0];
 const [first,a,b,c]=s.teams.map(t=>t.id);
 s=command(s,{type:'stageEdit',id:stage.id,name:stage.name,format:'Pontos',kind:'points',bestOf:1,mode:'normal',teamIds:[first,a,b,c],qualifierCount:4});
 const wins=new Map([[first,[a,b,c]],[a,[b]],[b,[c]],[c,[a]]]);
 for(const m of s.matches){
  const won=wins.get(m.a).includes(m.b);
  s=command(s,{type:'result',matchId:m.id,scoreA:won?1:0,scoreB:won?0:1});
 }
 const ascending={type:'pointsQualify',stageId:stage.id,bestOf:3,mode:'fearless',playoffFormat:'page',confirmTie:true};
 assert.throws(()=>command(structuredClone(s),{...ascending,teamIds:[c,first,a,b]}),/Mantenha/);
 const order=[first,c,a,b];
 s=command(s,{...ascending,teamIds:order});
 assert.equal(s.bestOf,3);
 assert.equal(stageList(s)[1].draftMode,'fearless');
 assert.deepEqual(pointsDisplayRows(stageList(s)[0]).map(r=>r.id),order);
 assert.deepEqual(s.matches.map(m=>[m.a,m.b,m.bestOf]),[[first,c,3],[a,b,3],[null,null,3],[null,null,3]]);
 for(const [matchId,scoreA,scoreB] of [['page-qualifier',2,1],['page-elimination',0,2],['page-semifinal',2,0]]){
  s=command(s,{type:'result',matchId,scoreA,scoreB});
 }
 assert.deepEqual(s.matches.filter(m=>m.id==='page-final').map(m=>[m.a,m.b]),[[first,c]]);
});
test('points count completed series, preserve schedule and order qualifiers by standings',()=>{let s=setup(3);const before=s.matches.map(m=>[m.id,m.a,m.b]);assert.equal(before.length,6);assert.throws(()=>command(s,{type:'pointsQualify',stageId:s.activeStage}),/Conclua/);s=finish(s);assert.deepEqual(s.matches.map(m=>[m.id,m.a,m.b]),before);const t=pointsTable(stageList(s)[0]);assert.deepEqual(t.rows.map(r=>r.points),[9,7,5,3]);assert.deepEqual(t.rows.map(r=>r.gameWins),[6,4,2,0]);const source=s.activeStage;s=command(s,{type:'pointsQualify',stageId:source,bestOf:5,mode:'fearless'});assert.equal(s.bestOf,5);assert.equal(stageList(s)[1].draftMode,'fearless');assert.equal(stageList(s)[0].matches.length,6);assert.deepEqual(stageList(s)[0].qualifiedTeamIds,s.teams.slice(0,2).map(t=>t.id));assert.equal(stageList(s)[0].qualifiedTo,s.activeStage);assert.throws(()=>command(s,{type:'pointsQualify',stageId:source}),/já encaminhou/);});
test('cutoff ties require organizer decision and keep assured qualifiers',()=>{let s=setup();const ids=s.teams.map(t=>t.id),wins=new Set([ids[0]+ids[1],ids[0]+ids[2],ids[0]+ids[3],ids[1]+ids[2],ids[2]+ids[3],ids[3]+ids[1]]);for(const m of s.matches){const a=wins.has(m.a+m.b);s=command(s,{type:'result',matchId:m.id,scoreA:a?1:0,scoreB:a?0:1});}const p=stageList(s)[0],table=pointsTable(p);assert.equal(table.cutoffTie,true);assert.deepEqual(table.required,[ids[0]]);assert.throws(()=>command(s,{type:'pointsQualify',stageId:p.id}),/empate/);assert.throws(()=>command(s,{type:'pointsQualify',stageId:p.id,confirmTie:true,teamIds:[ids[1],ids[2]]}),/Mantenha/);s=command(s,{type:'pointsQualify',stageId:p.id,confirmTie:true,teamIds:[ids[0],ids[3]]});assert.deepEqual(stageList(s)[0].qualifiedTeamIds,[ids[0],ids[3]]);});
test('qualifying into prepared phase preserves source and target rules',()=>{let s=finish(setup()),source=s.activeStage;s=command(s,{type:'stageCreate',name:'Final',format:'Final',kind:'single',bestOf:5,mode:'ironman',teamIds:s.teams.map(t=>t.id)});const target=s.activeStage;s=command(s,{type:'pointsQualify',stageId:source,targetStageId:target});assert.equal(s.activeStage,target);assert.equal(s.matches.length,1);assert.equal(s.bestOf,5);assert.equal(stageList(s)[1].draftMode,'ironman');assert.ok(stageList(s)[0].matches.every(m=>m.winner));});
test('points phase editable before play, placed first and validates rules',()=>{let s=setup(),p=stageList(s)[0];s=command(s,{type:'stageEdit',id:p.id,name:p.name,format:'Pontos',kind:'points',bestOf:3,mode:'normal',teamIds:s.teams.map(t=>t.id),winPoints:5,lossPoints:0,qualifierCount:2});assert.equal(stageList(s)[0].kind,'points');assert.equal(stageList(s)[0].winPoints,5);assert.equal(s.matches.length,6);assert.throws(()=>command(s,{type:'stageCreate',name:'Pontos',format:'Pontos',kind:'points',bestOf:1,mode:'normal',teamIds:s.teams.map(t=>t.id),winPoints:1,lossPoints:1}),/Vitória/);assert.deepEqual(qualificationSeeds(['a','b','c','d']),['a','d','b','c']);});
