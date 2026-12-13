import {outputOrigin} from './overlays.ts';
import type {Arena,Match} from './arena';
import {liveGameKey,normalizeLiveGame,type LiveFeed} from './live-game.ts';
import {RequestError} from './request-security.ts';
// Worker requests own their D1 operations. Cache only completed initialization.
const initialized=new WeakSet<object>();
export async function liveTable(db:any){
  if(initialized.has(db))return;
  await db.prepare('CREATE TABLE IF NOT EXISTS live_connections(id TEXT PRIMARY KEY,key_hash TEXT UNIQUE NOT NULL,championship TEXT NOT NULL,stage TEXT NOT NULL,match_id TEXT NOT NULL,game_key TEXT NOT NULL,blue_id TEXT NOT NULL,expires_at INTEGER NOT NULL,last_seq INTEGER NOT NULL DEFAULT -1,received_at INTEGER NOT NULL DEFAULT 0,last_time REAL NOT NULL DEFAULT 0,data TEXT)').run();
  initialized.add(db);
}
export const liveId=(s:Arena,stage:string)=>`${s.championshipId||'legacy'}:${stage}`;
export async function hashLiveKey(token:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('')}
// Decode existing connections without requiring a new download after this update.
const connectionBlue=(row:any):string=>row.blue_id.replace(/^training:/,'');
export async function createLiveConnection(db:any,s:Arena,m:Match,stage:string,blueId:string,now=Date.now()){
 if(!m.a||!m.b||m.winner||![m.a,m.b].includes(blueId))throw new RequestError('Selecione uma partida aberta e o time do lado azul.');
 await liveTable(db);const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join(''),expiresAt=now+8*3600000;
 await db.prepare('INSERT INTO live_connections(id,key_hash,championship,stage,match_id,game_key,blue_id,expires_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET key_hash=excluded.key_hash,championship=excluded.championship,stage=excluded.stage,match_id=excluded.match_id,game_key=excluded.game_key,blue_id=excluded.blue_id,expires_at=excluded.expires_at,last_seq=-1,received_at=0,last_time=0,data=NULL').bind(liveId(s,stage),await hashLiveKey(token),s.championshipId||'legacy',stage,m.id,liveGameKey(s,m),blueId,expiresAt).run();
 return {version:1,endpoint:outputOrigin+'/api/live-ingest',token,expiresAt,description:`${s.teams.find(t=>t.id===m.a)?.tag} x ${s.teams.find(t=>t.id===m.b)?.tag}`,blueTeam:s.teams.find(t=>t.id===blueId)?.name};
}
export async function readLiveFeed(db:any,s:Arena,m:Match|undefined,stage:string,now=Date.now()):Promise<LiveFeed>{
 await liveTable(db);const row=await db.prepare('SELECT * FROM live_connections WHERE id=?').bind(liveId(s,stage)).first();
 const blueId=row?connectionBlue(row):undefined;const base={receivedAt:row?.received_at||0,expiresAt:row?.expires_at||0,snapshot:null,...(row&&m?{teams:{blue:blueId!,red:blueId===m.a?m.b!:m.a!}}:{})};if(!row)return {...base,status:'unlinked'};
 if(row.expires_at<=now)return {...base,status:'expired'};
 if(!m||m.winner||row.game_key!==liveGameKey(s,m))return {...base,status:'different-game'};
 const snapshot=row.data?JSON.parse(row.data):null;return {...base,snapshot,status:now-row.received_at>10000&&row.received_at?'stale':snapshot?'live':'waiting'};
}
export async function findLiveConnection(db:any,token:string,now=Date.now()){
 if(!/^[a-f0-9]{64}$/.test(token))throw new RequestError('Conexão inválida.',403);await liveTable(db);const row=await db.prepare('SELECT * FROM live_connections WHERE key_hash=?').bind(await hashLiveKey(token)).first();if(!row||row.expires_at<=now)throw new RequestError('Conexão expirada ou revogada.',403);return row;
}
export async function acceptLiveFrame(db:any,row:any,s:Arena,body:any,now=Date.now()){
 const m=s.matches.find(m=>m.id===row.match_id);if((s.championshipId||'legacy')!==row.championship||(s.activeStage||'main')!==row.stage||!m||m.winner||row.game_key!==liveGameKey(s,m))throw new RequestError('O jogo vinculado mudou ou a etapa está inativa. Gere outra conexão.',409);
 if(!Number.isSafeInteger(body.sequence)||body.sequence<0||body.sequence>Number.MAX_SAFE_INTEGER||body.sequence<=row.last_seq)throw new RequestError('Atualização repetida ou fora de ordem.',409);
 if(!['waiting','live'].includes(body.status))throw new RequestError('Estado de conexão inválido.');
 const snapshot=body.status==='live'?normalizeLiveGame(body,s,m,connectionBlue(row)):null;
 if(snapshot&&snapshot.gameTime<row.last_time-2)throw new RequestError('O relógio do jogo reiniciou. Gere outra conexão para confirmar o novo jogo.',409);
 const result=await db.prepare('UPDATE live_connections SET last_seq=?,received_at=?,data=?,last_time=? WHERE id=? AND key_hash=? AND expires_at>? AND last_seq<?').bind(body.sequence,now,snapshot?JSON.stringify(snapshot):null,snapshot?.gameTime??row.last_time,row.id,row.key_hash,now,body.sequence).run();if(!result.meta.changes)throw new RequestError('Conexão alterada ou atualização fora de ordem.',409);return {ok:true,status:snapshot?'live':'waiting'};
}
