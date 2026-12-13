import {test} from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
import {demoInitial} from '../lib/arena.ts';import {normalizeLiveGame,liveGameKey} from '../lib/live-game.ts';import {createLiveConnection,findLiveConnection,acceptLiveFrame,readLiveFeed,liveId} from '../lib/live-store.ts';
import {signOverlayGrant,verifyOverlayGrant} from '../lib/overlay-access.ts';import {scopedBroadcast} from '../lib/broadcast-scope.ts';
import {liveTable} from '../lib/live-store.ts';
import {allowAction} from '../lib/rate-limit.ts';
const ids=['Ornn','LeeSin','Ahri','Jinx','Lulu','Aatrox','Vi','Syndra','Ashe','Leona'],roles=['TOP','JUNGLE','MID','ADC','SUPPORT'];
function fixture(){const s=demoInitial(),m=s.matches[0];s.players=ids.map((champion,i)=>({id:'p'+i,nick:'Jogador '+i,riotId:'Conta'+i+'#BR1',role:roles[i%5],teamId:i<5?m.a:m.b}));const raw={sequence:1,status:'live',activePlayer:{puuid:'NEVER-PUBLISH',currentGold:99999},gameData:{gameTime:100.5,gameMode:'CLASSIC',mapNumber:11},allPlayers:ids.map((id,i)=>({riotId:s.players[i].riotId,rawChampionName:'game_character_displayname_'+id,championName:id,position:['TOP','JUNGLE','MIDDLE','BOTTOM','UTILITY'][i%5],team:i<5?'ORDER':'CHAOS',isDead:false,isBot:false,respawnTimer:0,level:10,items:[{itemID:1001}],scores:{kills:i,deaths:1,assists:2,creepScore:50}}))};return{s,m,raw}}
function database(){const sqlite=new DatabaseSync(':memory:');return{sqlite,prepare(sql){let args=[];return{bind(...a){args=a;return this},async run(){return{meta:{changes:sqlite.prepare(sql).run(...args).changes}}},async first(){return sqlite.prepare(sql).get(...args)||null},async all(){return{results:sqlite.prepare(sql).all(...args)}}}}}}

for(const [name,initialize] of [
 ['live connection',db=>liveTable(db)],
 ['live ingest rate limit',db=>allowAction(db,'live-frame:fixture',90,1000)],
]){
 test(name+' initialization survives an independent request when the first is interrupted',async()=>{
  const started=Promise.withResolvers(),interrupted=Promise.withResolvers();
  let creates=0;
  const db={prepare(sql){
   return {
    bind(){return this},
    run(){
     if(!sql.startsWith('CREATE TABLE'))return Promise.resolve({});
     creates++;
     if(creates===1){started.resolve();return interrupted.promise}
     return Promise.resolve({});
    },
    async first(){return {count:1}},
   };
  }};
  const first=initialize(db);
  await started.promise;
  const next=initialize(db);
  const finished=Promise.withResolvers();
  next.then(finished.resolve,finished.reject);
  const timeout=setTimeout(()=>finished.reject(Error('The next request waited for the interrupted request')),500);
  try{await finished.promise}
  finally{
   clearTimeout(timeout);
   interrupted.reject(Error('First request ended'));
   await assert.rejects(first,/First request ended/);
   await next.catch(()=>{});
  }
  await initialize(db);
  assert.equal(creates,2);
 });
}

test('Mega Gnar retains the same champion identity and portrait as Gnar',()=>{const {s,m,raw}=fixture();for(const form of ['Gnar','GnarBig']){raw.allPlayers[0].rawChampionName='game_character_displayname_'+form;assert.equal(normalizeLiveGame(raw,s,m,m.a).players.blue[0].champion,'Gnar')}});
test('live frames expose only validated scoreboard fields, using observed nicknames and positions without editing the roster',()=>{const {s,m,raw}=fixture(),before=JSON.stringify(s),result=normalizeLiveGame(raw,s,m,m.a);assert.equal(result.players.blue.length,5);assert.equal(result.players.blue[0].nick,'Conta0');assert.deepEqual(result.players.blue.map(p=>p.role),roles);assert.equal(result.kills.blue,10);assert.equal(result.kills.red,35);assert.equal(result.gameTime,100.5);assert.ok(!/#BR1|NEVER|puuid|Gold|riotId/.test(JSON.stringify(result)));assert.equal(JSON.stringify(s),before)});
test('duplicate participants, unbalanced sides, unsupported map and invalid numbers are rejected',()=>{for(const mutate of [r=>r.allPlayers[0].riotId=r.allPlayers[1].riotId,r=>r.allPlayers[0].team='CHAOS',r=>r.allPlayers[0].rawChampionName='../../bad',r=>r.gameData.mapNumber=12,r=>r.allPlayers.pop(),r=>r.allPlayers[0].scores.kills=-1,r=>r.allPlayers[0].level=NaN,r=>r.allPlayers[0].items=[{itemID:'1001'}],r=>r.gameData.gameTime=Infinity]){const {s,m,raw}=fixture();mutate(raw);assert.throws(()=>normalizeLiveGame(raw,s,m,m.a))}});
test('Riot ID matching tolerates case and surrounding spaces; configured blue side controls identity',()=>{const {s,m,raw}=fixture();raw.allPlayers[0].riotId=' conta0#br1 ';normalizeLiveGame(raw,s,m,m.a);raw.allPlayers.forEach(p=>p.team=p.team==='ORDER'?'CHAOS':'ORDER');const swapped=normalizeLiveGame(raw,s,m,m.b);assert.equal(swapped.players.blue[0].nick,'Conta5');assert.equal(swapped.kills.blue,35)});
test('private connection is stored hashed, expires, and replacing or revoking it denies the old key',async()=>{const {s,m}=fixture(),db=database(),config=await createLiveConnection(db,s,m,'main',m.a,1000);assert.equal(config.expiresAt,28801000);assert.equal((await findLiveConnection(db,config.token,1001)).match_id,m.id);assert.ok(!JSON.stringify(db.sqlite.prepare('SELECT * FROM live_connections').all()).includes(config.token));await assert.rejects(()=>findLiveConnection(db,config.token,28801000),/expirada/);const second=await createLiveConnection(db,s,m,'main',m.a,2000);await assert.rejects(()=>findLiveConnection(db,config.token,2001));await findLiveConnection(db,second.token,2001);db.sqlite.prepare('DELETE FROM live_connections WHERE id=?').run(liveId(s,'main'));await assert.rejects(()=>findLiveConnection(db,second.token,2001));db.sqlite.close()});
test('duplicate/out-of-order frames settle once, stale feed is marked, game clock stops and waiting clears old data',async()=>{const {s,m,raw}=fixture(),db=database(),config=await createLiveConnection(db,s,m,'main',m.a,1000),row=await findLiveConnection(db,config.token,1001);const settled=await Promise.allSettled([acceptLiveFrame(db,row,s,raw,2000),acceptLiveFrame(db,row,s,raw,2001)]);assert.equal(settled.filter(r=>r.status==='fulfilled').length,1);let feed=await readLiveFeed(db,s,m,'main',3000);assert.equal(feed.status,'live');assert.equal(feed.snapshot.gameTime,100.5);assert.deepEqual(feed.teams,{blue:m.a,red:m.b});feed=await readLiveFeed(db,s,m,'main',13000);assert.equal(feed.status,'stale');assert.equal(feed.snapshot.gameTime,100.5);await assert.rejects(async()=>acceptLiveFrame(db,await findLiveConnection(db,config.token,3000),s,raw,3000),/ordem/);const next=await findLiveConnection(db,config.token,3000);await acceptLiveFrame(db,next,s,{status:'waiting',sequence:2},3001);feed=await readLiveFeed(db,s,m,'main',3002);assert.equal(feed.status,'waiting');assert.equal(feed.snapshot,null);db.sqlite.close()});
test('stage or championship changes, completed series and next series game cannot contaminate an old binding',async()=>{for(const mutate of [s=>s.activeStage='other',s=>s.championshipId='other',s=>s.matches[0].scoreA=1,s=>s.matches[0].winner=s.matches[0].a]){const {s,m,raw}=fixture(),db=database(),c=await createLiveConnection(db,s,m,'main',m.a,1000),row=await findLiveConnection(db,c.token,1001);mutate(s);await assert.rejects(()=>acceptLiveFrame(db,row,s,raw,2000),/mudou|indispon|vinculado/);db.sqlite.close()}});
test('clock going backwards requires re-linking rather than presenting another game as current',async()=>{const {s,m,raw}=fixture(),db=database(),c=await createLiveConnection(db,s,m,'main',m.a,1000);await acceptLiveFrame(db,await findLiveConnection(db,c.token,2000),s,raw,2000);raw.sequence=2;raw.gameData.gameTime=1;await assert.rejects(async()=>acceptLiveFrame(db,await findLiveConnection(db,c.token,3000),s,raw,3000),/reiniciou/);db.sqlite.close()});
test('new live overlay grant remains restricted to its own scene and excludes private account details',async()=>{const {s}=fixture(),token=await signOverlayGrant('root',{stage:'main',scene:'live'});assert.deepEqual(await verifyOverlayGrant('root',token),{stage:'main',scene:'live'});assert.equal(await verifyOverlayGrant('root',token.replace('.live.','.score.')),null);s.players[0].account={puuid:'private-value'};const view=scopedBroadcast(s,{stage:'main',scene:'live'});assert.equal(view.teams.length,2);assert.deepEqual(view.players,[]);assert.ok(!JSON.stringify(view).includes('private-value'));assert.equal(view.liveData,undefined)});


test('observed guests work with an empty roster and do not modify championship data',async()=>{const {s,m,raw}=fixture();s.players=[];const before=JSON.stringify(s),db=database();raw.allPlayers.forEach((p,i)=>p.riotId='Convidado'+i+'#FORA');const c=await createLiveConnection(db,s,m,'main',m.a,1000);assert.equal(c.training,undefined);await acceptLiveFrame(db,await findLiveConnection(db,c.token,1001),s,raw,2000);const feed=await readLiveFeed(db,s,m,'main',2001);assert.equal(feed.training,undefined);assert.equal(feed.status,'live');assert.equal(feed.snapshot.players.blue[0].nick,'Convidado0');assert.deepEqual(feed.snapshot.players.blue.map(p=>p.role),roles);assert.deepEqual(feed.teams,{blue:m.a,red:m.b});assert.ok(!JSON.stringify(feed).includes('#FORA'));assert.equal(JSON.stringify(s),before);db.sqlite.close()});

test('existing training-prefixed connections keep working with no training label or roster gate',async()=>{const {s,m,raw}=fixture(),db=database(),c=await createLiveConnection(db,s,m,'main',m.a,1000);db.sqlite.prepare('UPDATE live_connections SET blue_id=?').run('training:'+m.a);s.players=[];await acceptLiveFrame(db,await findLiveConnection(db,c.token,1001),s,raw,1002);const feed=await readLiveFeed(db,s,m,'main',1003);assert.equal(feed.training,undefined);assert.equal(feed.status,'live');assert.deepEqual(feed.teams,{blue:m.a,red:m.b});const next=await createLiveConnection(db,s,m,'main',m.a,1004);await assert.rejects(()=>findLiveConnection(db,c.token,1005));await findLiveConnection(db,next.token,1005);db.sqlite.close()});

test('observed roles override stored roles, including substitutions, and hostile positions stay plain',()=>{const {s,m,raw}=fixture();s.players[0].role='SUPPORT';s.players[0].nick='Cadastro antigo';let result=normalizeLiveGame(raw,s,m,m.a);assert.equal(result.players.blue[0].role,'TOP');assert.equal(result.players.blue[0].nick,'Conta0');raw.allPlayers[0].position='__proto__';result=normalizeLiveGame(raw,s,m,m.a);assert.equal(result.players.blue.find(p=>p.nick==='Conta0').role,'SEM ROTA')});

test('custom observed games can contain mirror champions and bots without inventing duplicate people',()=>{const {s,m,raw}=fixture();raw.allPlayers[5].rawChampionName=raw.allPlayers[0].rawChampionName;raw.allPlayers[5].isBot=true;const result=normalizeLiveGame(raw,s,m,m.a);assert.equal(result.players.red[0].champion,result.players.blue[0].champion);raw.allPlayers[5].riotId=raw.allPlayers[0].riotId;assert.throws(()=>normalizeLiveGame(raw,s,m,m.a),/duplicados/)});
