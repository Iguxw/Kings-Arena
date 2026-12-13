import {test} from 'node:test';
import assert from 'node:assert/strict';
import {liveInsights,createInsightDirector,advanceInsightDirector,restoreInsightDirector,insightMemory,CARD_DURATION,CARD_GAP,CARD_INITIAL_DELAY} from '../lib/live-insights.ts';
const roles=['TOP','JUNGLE','MID','ADC','SUPPORT'];
function fixture(){const players={blue:[],red:[]};for(const side of ['blue','red'])players[side]=roles.map((role,i)=>({nick:side+i,role,champion:['Gnar','Chogath','Sylas','Tristana','Nautilus'][i],kills:[1,1,1,16,1][i],assists:[4,5,4,2,17][i],deaths:1,level:12,cs:[110,110,110,330,20][i],items:[],dead:false,respawn:0}));return {players,kills:{blue:20,red:20},gameTime:2400}}
const start=1000+CARD_INITIAL_DELAY;
test('individual insights keep exact denominators and only qualify exceptional numbers',()=>{const s=fixture(),facts=liveInsights(s),find=kind=>facts.find(i=>i.kind===kind&&i.side==='blue');assert.equal(find('participation').value,'90');assert.equal(find('kill-share').value,'80');assert.equal(find('farm-share').value,'50');assert.equal(find('pace'),undefined);const ordinary=fixture();for(const side of ['blue','red'])ordinary.players[side].forEach(p=>{p.kills=4;p.assists=6;p.cs=100});assert.ok(!liveInsights(ordinary).some(i=>i.nick))});
test('no filler cards with zero kills, early game, unknown roles or small samples',()=>{const s=fixture();s.kills={blue:0,red:0};for(const side of ['blue','red'])for(const p of s.players[side]){p.kills=0;p.assists=0;p.cs=0;p.role='SEM ROTA'}assert.deepEqual(liveInsights(s),[]);s.gameTime=60;assert.deepEqual(liveInsights(s),[])});
test('CS per minute stays factual without gold, damage, mastery or predicted wins',()=>{const s=fixture();s.gameTime=1200;s.players.blue[3].cs=240;const facts=liveInsights(s);assert.equal(facts.find(i=>i.kind==='pace'&&i.side==='blue').value,'12,0');assert.ok(!/ouro|dano|vencer|vitória|maestria|torre|dragão/.test(JSON.stringify(facts)))});
test('recent pace requires a real observed two-minute window',()=>{const s=fixture(),old=structuredClone(s);old.gameTime-=120;old.kills={blue:14,red:19};assert.ok(!liveInsights(s).some(i=>i.kind==='recent'));assert.equal(liveInsights(s,[{snapshot:old,at:1}]).find(i=>i.kind==='recent').value,'6 : 1')});
test('director breathes for three minutes and alternates when the other side has an interesting card',()=>{const s=fixture();let d=createInsightDirector('game',1000);d=advanceInsightDirector(d,s,'game',true,start);const first=d.active;assert.ok(first);d=advanceInsightDirector(d,s,'game',true,start+CARD_DURATION);assert.equal(d.active,null);for(let t=start+CARD_DURATION+1000;t<start+CARD_DURATION+CARD_GAP;t+=1000)d=advanceInsightDirector(d,s,'game',true,t);d=advanceInsightDirector(d,s,'game',true,start+CARD_DURATION+CARD_GAP);assert.ok(d.active);assert.notEqual(d.active.side,first.side)});
test('a high KDA sustained for an hour does not repeat the same player statistic',()=>{const s=fixture(),seen=new Set(),people=new Map();let d=createInsightDirector('game',1000),last='';for(let t=start;t<start+3600000;t+=1000){d=advanceInsightDirector(d,s,'game',true,t);if(d.active){const key=d.active.kind+':'+d.active.nick;if(key!==last){assert.ok(!seen.has(key));seen.add(key);const before=people.get(d.active.nick);if(before)assert.ok(t-before>=600000);people.set(d.active.nick,t)}last=key}else last=''}assert.ok(seen.size>0);assert.ok(seen.size<=4)});
test('refresh and reconnect retain the suppression memory and same-player cooldown',()=>{const s=fixture();let d=advanceInsightDirector(createInsightDirector('game',1000),s,'game',true,start);const key=Object.keys(d.shown)[0],person=d.active.nick;let restored=restoreInsightDirector('game',start+1000,JSON.parse(JSON.stringify(insightMemory(d,start))));assert.ok(Object.hasOwn(restored.shown,key));restored=advanceInsightDirector(restored,null,'game',false,start+2000);assert.ok(Object.hasOwn(restored.shown,key));restored=advanceInsightDirector(restored,s,'game',true,start+3000);assert.equal(restored.active,null);assert.ok(Object.values(restored.players).some(p=>p.count===1));assert.equal(restoreInsightDirector('other',start+1000,insightMemory(d,start)).shown[key],undefined)});
test('stale feed and new game clear active cards while only a new game resets suppression',()=>{for(const mode of ['offline','game','clock']){const s=fixture();let d=advanceInsightDirector(createInsightDirector('game',1000),s,'game',true,start);assert.ok(d.active);if(mode==='clock')s.gameTime=10;d=advanceInsightDirector(d,s,mode==='game'?'other':'game',mode!=='offline',start+1000);assert.equal(d.active,null);assert.equal(Object.keys(d.shown).length,mode==='offline'?1:0)}});
test('malformed stored suppression cannot create active cards',()=>{assert.equal(restoreInsightDirector('g',1000,{context:'g',savedAt:1000,shown:{x:'bad'},players:{x:{count:999,lastAt:0}}}).active,null)});
test('standalone team statistics never become automatic cards',()=>{const s=fixture();for(const side of ['blue','red'])s.players[side].forEach((p,i)=>{p.kills=[1,1,2,3,3][i];p.assists=0;p.cs=0});s.kills={blue:10,red:10};assert.ok(liveInsights(s).some(i=>i.kind==='bot'));assert.equal(advanceInsightDirector(createInsightDirector('g',1000),s,'g',true,start).active,null)});
test('new non-scoreboard insights require real windows and compare the same participant and route',()=>{const s=fixture(),old=structuredClone(s);s.gameTime=1320;old.gameTime=1200;old.players.blue[0].cs=80;old.players.red[0].cs=150;s.players.blue[0].cs=130;s.players.red[0].cs=160;old.players.blue[0].level=10;s.players.blue[0].level=12;old.players.red[0].level=10;s.players.red[0].level=10;const facts=liveInsights(s,[{snapshot:old,at:1}]);assert.ok(facts.some(i=>i.kind==='farm-acceleration'&&i.nick==='blue0'));assert.equal(facts.find(i=>i.kind==='farm-recovery'&&i.nick==='blue0').value,'40');assert.equal(facts.find(i=>i.kind==='level-pace'&&i.nick==='blue0').value,'+2');assert.ok(!liveInsights(s).some(i=>['farm-recovery','farm-acceleration','level-pace'].includes(i.kind)));old.players.red[0].role='SEM ROTA';assert.ok(!liveInsights(s,[{snapshot:old,at:1}]).some(i=>i.kind==='farm-recovery'&&i.nick==='blue0'))});
test('impact without dying only describes eight minutes actually observed, not the whole match',()=>{const s=fixture(),old=structuredClone(s);old.gameTime=s.gameTime-480;old.players.blue[3].kills-=8;let facts=liveInsights(s,[{snapshot:old,at:1}]);assert.equal(facts.find(i=>i.kind==='survival'&&i.nick==='blue3').value,'8');s.players.blue[3].deaths++;assert.ok(!liveInsights(s,[{snapshot:old,at:1}]).some(i=>i.kind==='survival'&&i.nick==='blue3'))});

test('new cards use the observed assists, level difference and death count',()=>{
 const s=fixture(),old=structuredClone(s);
 old.gameTime-=120;
 old.players.blue[4].assists=12;
 s.players.blue[0].level=14;
 s.players.red[2].deaths=0;
 const facts=liveInsights(s,[{snapshot:old,at:1}]);
 assert.equal(facts.find(i=>i.kind==='assist-surge'&&i.nick==='blue4').value,'+5');
 assert.equal(facts.find(i=>i.kind==='assist-share'&&i.nick==='blue4').value,'53');
 assert.equal(facts.find(i=>i.kind==='level-lead'&&i.nick==='blue0').value,'+2');
 assert.equal(facts.find(i=>i.kind==='deathless'&&i.nick==='red2').value,'40');
 s.players.blue[4].deaths++;
 s.players.red[2].dead=true;
 assert.ok(!liveInsights(s,[{snapshot:old,at:1}]).some(i=>i.kind==='assist-surge'||i.kind==='deathless'));
});

test('a new category outranks another farm card and an already aired kind cannot recur for a different player',()=>{
 const s=fixture(),old=structuredClone(s);
 old.gameTime-=120;
 old.players.red[0].cs=125;
 s.players.red[0].cs=175;
 for(const side of ['blue','red'])for(const player of s.players[side]){player.kills=4;player.assists=4}
 old.players.red[3].level=14;
 s.players.red[3].level=14;
 const facts=liveInsights(s,[{snapshot:old,at:1}]);
 assert.ok(facts.some(i=>i.kind==='farm-acceleration'&&i.nick==='red0'));
 const d={...createInsightDirector('game',1000),history:[{snapshot:old,at:1}],lastSide:'blue',
  lastAt:start-1000,lastGameTime:s.gameTime-5,shown:{'pace:blue:Gnar:blue0':2000}};
 const next=advanceInsightDirector(d,s,'game',true,start);
 assert.equal(next.active.kind,'level-lead');
 assert.equal(next.endAt-start,CARD_DURATION);
 assert.equal(next.nextAt-next.endAt,CARD_GAP);
 s.players.red[3].level=12;
 const farmOnly={...s,players:structuredClone(s.players)};
 for(const side of ['blue','red'])for(const player of farmOnly.players[side])player.cs=110;
 farmOnly.players.red[0].cs=175;
 const alreadyAired={...d,shown:{'farm-acceleration:blue:Gnar:blue0':2000}};
 assert.equal(advanceInsightDirector(alreadyAired,farmOnly,'game',true,start).active,null);
});
