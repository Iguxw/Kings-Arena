import type {Arena,Match} from './arena';
import {sequence} from './arena.ts';
import {lockouts} from './competition.ts';
import {canonicalChampionId} from './champion-identity.ts';
import {championSnapshotCatalog} from './champion-snapshot.ts';
import {mergeChampionCatalog} from './champion-catalog.ts';
import {CAPTAIN_CONFIRM_GRACE_MS,startTimer,stopTimer} from './draft-timer.ts';
import {commitDraftTimeouts,DRAFT_ADMISSION_SETTLE_MS,draftTurnKey,pendingDraftConfirmations} from './draft-admission.ts';
export const SKIPPED_BAN='__BAN_PERDIDO__';
export const isSkippedBan=(id:string|undefined)=>id===SKIPPED_BAN;
export type AutoDraftAction={index:number;kind:'pick'|'ban';champion:string;at:number};
type TimeoutAdmission = {blocked?:Set<string>;advanced:Set<string>};
export function advanceExpiredDrafts(s:Arena,now=Date.now(),random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296,admission?:TimeoutAdmission){
 let changed=false;const active=s.activeStage||'main',rooms=(s.rooms||[]).filter(r=>!r.closed&&r.stageId===active);
 function advance(m:Match,r?:typeof rooms[number]){
  const draft=r?.draft||m.draft,timer=r?.timer||m.timer;
  const grace=r?CAPTAIN_CONFIRM_GRACE_MS+(admission?DRAFT_ADMISSION_SETTLE_MS:0):0;
  if(!(r?r.autoTimeouts:m.autoTimeouts)||m.winner||!m.a||!m.b||!timer||timer.paused||!timer.deadline||now<timer.deadline+grace||draft.length>=20)return;
  if(r&&admission){
   const key=draftTurnKey(r);
   if(admission.blocked?.has(key))return;
   admission.advanced.add(key);
  }
  const index=draft.length,kind=sequence[index][0] as 'pick'|'ban';let champion=SKIPPED_BAN;
  if(kind==='pick'){
   const used=new Set([...draft,...(r?lockouts(r):[])].map(canonicalChampionId));
   const pool=mergeChampionCatalog(championSnapshotCatalog,s.champions).filter(c=>c.enabled&&!used.has(c.id));
   if(!pool.length){m.draftIssue='Nenhum campeão disponível. O organizador precisa habilitar campeões e retomar o draft.';m.timer={...timer,paused:true,deadline:null,remaining:0};delete m.preview;if(r)r.timer={...m.timer};changed=true;return}
   const value=random();if(!Number.isFinite(value)||value<0||value>=1)throw Error('Sorteio inválido.');champion=pool[Math.floor(value*pool.length)].id;
  }
  const action:AutoDraftAction={index,kind,champion,at:now};
  draft.push(champion);m.draft=[...draft];delete m.preview;delete m.draftIssue;m.startedAt=now;m.autoDraft=[...(m.autoDraft||[]),action];
  m.timer=draft.length===20?stopTimer(timer):startTimer(timer.seconds||45,now);
  if(r){r.draft=[...draft];r.autoDraft=[...(r.autoDraft||[]),action];r.timer={...m.timer};if(draft.length===20)r.phase='result'}
  changed=true;
 }
 for(const r of rooms)if(r.phase==='drafting'){const m=s.matches.find(m=>m.id===r.matchId);if(m)advance(m,r)}
 for(const m of s.matches)if(!rooms.some(r=>r.matchId===m.id))advance(m);
 return changed;
}
export async function settleDraftRow(db:any,input:any){
 let row=input;
 for(let attempt=0;row&&attempt<3;attempt++){
  let state=JSON.parse(row.data) as Arena;
  const now=Date.now(),advanced=new Set<string>();
  if(!advanceExpiredDrafts(state,now,undefined,{advanced}))return row;
  if(advanced.size){
   const blocked=await pendingDraftConfirmations(db,[...advanced]);
   if(blocked.size){
    advanced.clear();
    state=JSON.parse(row.data) as Arena;
    if(!advanceExpiredDrafts(state,now,undefined,{advanced,blocked}))return row;
   }
  }
  const data=JSON.stringify(state),result=await commitDraftTimeouts(db,data,row.revision,[...advanced]);
  if(result.meta.changes)return {...row,data,revision:row.revision+1};
  row=await db.prepare('SELECT data,revision FROM arena_state WHERE id=?').bind('main').first();
 }
 return row;
}
