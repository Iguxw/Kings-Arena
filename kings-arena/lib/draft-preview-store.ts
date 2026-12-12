import type {Arena,Match} from './arena';
import {canonicalChampionId} from './champion-identity.ts';
import {visiblePreview,type DraftPreview} from './draft-preview.ts';

const initialized=new WeakSet<object>(),pruned=new WeakMap<object,number>();
async function initialize(db:any){
  if(initialized.has(db))return;
  await db.prepare('CREATE TABLE IF NOT EXISTS draft_previews(id TEXT PRIMARY KEY,context TEXT NOT NULL,data TEXT NOT NULL,expires_at INTEGER NOT NULL)').run();
  initialized.add(db);
}
const key=(s:Pick<Arena,'championshipId'|'activeStage'>,m:Match)=>JSON.stringify([s.championshipId||'legacy',s.activeStage||'main',m.id]);
export function draftPreviewContext(m:Match){return JSON.stringify([m.previewGeneration||0,m.startedAt||0,m.draft.map(canonicalChampionId),m.draftBlue||m.a,m.draftRed||m.b,m.scoreA,m.scoreB,m.timer?.deadline,m.timer?.paused,m.timer?.seconds])}
export async function storeDraftPreview(db:any,s:Arena,m:Match,now=Date.now()){
 const p=visiblePreview(m,now);if(!p)throw Error('A prévia não está mais disponível.');await initialize(db);
 await db.prepare('INSERT INTO draft_previews(id,context,data,expires_at) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET context=excluded.context,data=excluded.data,expires_at=excluded.expires_at WHERE draft_previews.expires_at<=? OR draft_previews.expires_at<=excluded.expires_at').bind(key(s,m),draftPreviewContext(m),JSON.stringify(p),p.at+150000,now).run();
 if(now-(pruned.get(db)||0)>300000){pruned.set(db,now);await db.prepare('DELETE FROM draft_previews WHERE expires_at<=?').bind(now).run().catch(()=>{})}
}
export async function withDraftPreviews<T extends Pick<Arena,'matches'|'championshipId'|'activeStage'|'champions'>>(db:any,s:T,now=Date.now()):Promise<T>{
 const matches=s.matches.filter(m=>!m.winner&&m.draft.length<20);if(!matches.length)return s;
 try{await initialize(db);const keys=matches.map(m=>key(s,m)),rows=await db.prepare(`SELECT id,context,data FROM draft_previews WHERE id IN (${keys.map(()=>'?').join(',')}) AND expires_at>?`).bind(...keys,now).all(),saved=new Map<string,any>((rows.results||[]).map((r:any)=>[r.id,r]));
  return {...s,matches:s.matches.map(m=>{const r=saved.get(key(s,m));if(!r||r.context!==draftPreviewContext(m))return m;try{const p=JSON.parse(r.data) as DraftPreview;if(!p||typeof p.champion!=='string'||!Number.isFinite(p.at)||p.at>now+1000||Object.values(s.champions||{}).some((c:any)=>canonicalChampionId(c.id)===canonicalChampionId(p.champion)&&c.enabled===false))return m;const next={...m,preview:p};return visiblePreview(next,now)?next:m}catch{return m}})};
 }catch{return s}
}
