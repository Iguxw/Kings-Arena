import {riotGet,RiotError} from './riot.ts';
import {parseObservedGame,validObservedGame,type CompositionDataset} from './composition-statistics.ts';
const initialized=new WeakSet<object>();
async function initialize(db:any){
  if(initialized.has(db))return;
  for(const sql of ['CREATE TABLE IF NOT EXISTS composition_samples(id TEXT PRIMARY KEY,data TEXT NOT NULL,created_at INTEGER NOT NULL)','CREATE INDEX IF NOT EXISTS composition_samples_created ON composition_samples(created_at DESC)','CREATE TABLE IF NOT EXISTS composition_sample_players(id TEXT PRIMARY KEY,data TEXT NOT NULL)','CREATE TABLE IF NOT EXISTS composition_sample_control(id TEXT PRIMARY KEY,lease TEXT NOT NULL,until_at INTEGER NOT NULL,next_at INTEGER NOT NULL,status TEXT NOT NULL)'])await db.prepare(sql).run();
  initialized.add(db);
}
const playerHash=async(p:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p))),x=>x.toString(16).padStart(2,'0')).join('');
type Progress={ids:string[];index:number;expires:number};
async function publicSources(db:any,key:string,get:typeof riotGet,budget:{left:number},now:number){
 await db.prepare('CREATE TABLE IF NOT EXISTS composition_public_seeds(id TEXT PRIMARY KEY,puuid TEXT NOT NULL,due INTEGER NOT NULL)').run();await db.prepare('CREATE TABLE IF NOT EXISTS composition_public_cursor(id TEXT PRIMARY KEY,cursor INTEGER NOT NULL)').run();
 let rows=(await db.prepare('SELECT puuid FROM composition_public_seeds WHERE due<=? ORDER BY due,id LIMIT 10').bind(now).all()).results||[];
 if(!rows.length){const state=await db.prepare('SELECT cursor FROM composition_public_cursor WHERE id=?').bind('br').first(),cursor=state?.cursor||0,tiers=['GOLD','PLATINUM','EMERALD','DIAMOND'],tier=tiers[cursor%4],page=1+Math.floor(cursor/4)%25;budget.left--;const entries=await get(`https://br1.api.riotgames.com/lol/league/v4/entries/RANKED_SOLO_5x5/${tier}/I?page=${page}`,key,5000);if(!Array.isArray(entries))throw new RiotError('Amostra pública indisponível.');
  const ids=[...new Set<string>(entries.map(e=>e?.puuid).filter((p:any)=>typeof p==='string'&&/^[A-Za-z0-9_-]{30,200}$/.test(p)))].slice(0,40);if(!ids.length)throw new RiotError('A Riot não retornou identificadores para a amostra pública.');for(const puuid of ids)await db.prepare('INSERT OR IGNORE INTO composition_public_seeds(id,puuid,due) VALUES (?,?,0)').bind(await playerHash(puuid),puuid).run();await db.prepare('INSERT INTO composition_public_cursor(id,cursor) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET cursor=excluded.cursor').bind('br',cursor+1).run();rows=(await db.prepare('SELECT puuid FROM composition_public_seeds WHERE due<=? ORDER BY due,id LIMIT 10').bind(now).all()).results||[];
 }return rows.map((r:any)=>r.puuid) as string[];
}
function progress(data:string|undefined,now:number):Progress{try{const p=JSON.parse(data||'null');if(p&&Array.isArray(p.ids)&&p.ids.length<=20&&p.ids.every((id:any)=>typeof id==='string'&&/^BR1_\d+$/.test(id))&&Number.isInteger(p.index)&&p.index>=0&&p.index<=p.ids.length&&Number.isFinite(p.expires))return p}catch{}return {ids:[],index:0,expires:0}}
export async function collectCompositionBatch(db:any,puuids:string[],getKey:()=>Promise<string|null>,get=riotGet,now=Date.now(),publicSampling=false){
 await initialize(db);const lease=crypto.randomUUID(),held=await db.prepare('INSERT INTO composition_sample_control(id,lease,until_at,next_at,status) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET lease=excluded.lease,until_at=excluded.until_at WHERE composition_sample_control.until_at<=? AND composition_sample_control.next_at<=? RETURNING id').bind('riot',lease,now+90000,now,'collecting',now,now).first();if(!held)return;
 let status:CompositionDataset['status']='ready',next=now+10000,budget=4;
 try{const key=await getKey();if(!key){status='missing-key';next=now+60000;return}
  if(publicSampling){const remaining={left:budget};puuids=await publicSources(db,key,get,remaining,now);budget=remaining.left}
  for(const puuid of [...new Set(puuids)].slice(0,10)){if(budget<=0)break;const id=await playerHash(puuid),row=await db.prepare('SELECT data FROM composition_sample_players WHERE id=?').bind(id).first(),p=progress(row?.data,now);if(p.index===p.ids.length&&p.expires>now){if(publicSampling)await db.prepare('UPDATE composition_public_seeds SET due=? WHERE id=?').bind(p.expires,id).run();continue}
   if(p.expires<=now){const ids=await get(`https://americas.api.riotgames.com/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?queue=420&start=0&count=20`,key,5000);budget--;if(!Array.isArray(ids)||ids.some(v=>typeof v!=='string'||!/^[A-Z0-9]+_\d+$/.test(v)))throw new RiotError('Histórico indisponível.');p.ids=[...new Set<string>(ids.filter((v:string)=>v.startsWith('BR1_')))].slice(0,20);p.index=0;p.expires=now+21600000}
   try{while(p.index<p.ids.length&&budget>0){const matchId=p.ids[p.index],known=await db.prepare('SELECT id FROM composition_samples WHERE id=?').bind(matchId).first();if(!known){budget--;let raw;try{raw=await get(`https://americas.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(matchId)}`,key,5000)}catch(e){if(e instanceof RiotError&&e.status===404){p.index++;continue}throw e}const game=parseObservedGame(raw,matchId);if(game)await db.prepare('INSERT OR IGNORE INTO composition_samples(id,data,created_at) VALUES (?,?,?)').bind(game.id,JSON.stringify(game),now).run()}p.index++}}finally{await db.prepare('INSERT INTO composition_sample_players(id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(id,JSON.stringify(p)).run()}
   if(publicSampling)await db.prepare('UPDATE composition_public_seeds SET due=? WHERE id=?').bind(p.index<p.ids.length?now+10000:p.expires,id).run();if(p.index<p.ids.length)status='collecting';
  }
  // More roster members may remain; polling checks persisted per-player progress.
  if(budget<=0)status='collecting';
 }catch(e){status=e instanceof RiotError&&e.status===429?'rate-limited':e instanceof RiotError&&e.status===422?'auth-denied':'unavailable';next=now+(e instanceof RiotError&&e.retryAfter?e.retryAfter*1000:60000)}finally{await db.prepare('UPDATE composition_sample_control SET until_at=0,next_at=?,status=? WHERE id=? AND lease=?').bind(next,status,'riot',lease).run()}
}
export async function compositionDataset(db:any,puuids:string[],defer:(task:Promise<unknown>)=>void,getKey:()=>Promise<string|null>,publicSampling=false,readOnly=false):Promise<CompositionDataset>{
 try{await initialize(db);const rows=await db.prepare('SELECT data,created_at FROM composition_samples ORDER BY created_at DESC LIMIT 3000').all(),control=await db.prepare('SELECT next_at,status,until_at FROM composition_sample_control WHERE id=?').bind('riot').first(),games=(rows.results||[]).flatMap((row:any)=>{try{const g=JSON.parse(row.data);return validObservedGame(g)?[g]:[]}catch{return[]}}),sources=[...new Set(puuids.filter(p=>typeof p==='string'&&p.length>0&&p.length<=200))].slice(0,10);
  if(!readOnly&&(publicSampling||sources.length)&&(!control||control.next_at<=Date.now()&&control.until_at<=Date.now()))defer(collectCompositionBatch(db,sources,getKey,riotGet,Date.now(),publicSampling).catch(()=>{}));
  const allowed=['collecting','ready','missing-key','rate-limited','auth-denied','unavailable'];return {games,status:!publicSampling&&!sources.length?'missing-players':allowed.includes(control?.status)?control.status:'collecting',updatedAt:rows.results?.[0]?.created_at||null};
 }catch{return {games:[],status:'unavailable',updatedAt:null}}
}
