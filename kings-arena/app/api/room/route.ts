import {storeDraftPreview} from '../../../lib/draft-preview-store';
import {roomReplyTag} from '../../../lib/polling';
import {settleDraftRow} from '../../../lib/draft-automation';
import {readJsonLimited,RequestError,errorStatus,publicError,assertSameOrigin} from '../../../lib/request-security';
import {operationsTable,backupStatement} from '../../../lib/operations';
import {allowAction} from '../../../lib/rate-limit';
import {env,waitUntil} from 'cloudflare:workers';
import {confirmedRoomDraft,draftReceipt} from '../../../lib/room-confirmation';
import {captainCommand,currentStage,lockouts} from '../../../lib/competition';
import {validateChampion} from '../../../lib/catalog';
import {draftTurnKey,reserveDraftConfirmation,releaseDraftConfirmation} from '../../../lib/draft-admission';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
function service(req:Request){return !!req.headers.get('oai-authenticated-user-id')||!!(env as any).BROADCAST_SERVICE_KEY&&req.headers.get('X-Arena-Broadcast')===(env as any).BROADCAST_SERVICE_KEY||(env as any).LOCAL_NETWORK_MODE==='true'}
async function read(req:Request,settle=true){
 const token=req.headers.get('X-Room-Link');
 if(!token||!/^[a-f0-9]{64}$/.test(token))throw new RequestError('Link de sala inválido.',404);
 let row=await env.DB!.prepare('SELECT data,revision FROM arena_state WHERE id = ?').bind('main').first<any>();
 if(!row)throw new RequestError('Campeonato indisponível.',503);
 let s=JSON.parse(row.data);
 const findRoom=()=>s.rooms?.find((room:any)=>room.token===token&&!room.closed);
 let r=findRoom();
 if(!r){
  if(s.championships?.some((c:any)=>c.rooms?.some((room:any)=>room.token===token&&!room.closed)))throw new RequestError('O campeonato desta sala não está ativo. Aguarde o organizador.',409);
  throw new RequestError('Sala encerrada ou link inválido.',404);
 }
 if(settle){
  const settled=await settleDraftRow(env.DB,row);
  if(!settled)throw new RequestError('Campeonato indisponível.',503);
  if(settled.revision!==row.revision){row=settled;s=JSON.parse(row.data);r=findRoom()}
  if(!r)throw new RequestError('Sala encerrada ou link inválido.',404);
 }
 return {s,r,revision:row.revision};
}

function view(s:any,r:any,hash?:string,revision=0){return {revision,brand:s.brand,myTeam:hash?r.seats.find((x:any)=>x.sessionHash===hash)?.teamId||'':'',serverNow:Date.now(),players:s.players.filter((p:any)=>!p.deleted&&r.seats.some((x:any)=>x.teamId===p.teamId)).map(({nick,role,teamId}:any)=>({nick,role,teamId})),room:{id:r.id,bestOf:r.bestOf,mode:r.mode,phase:r.phase,seats:r.seats.map((x:any)=>({teamId:x.teamId,claimed:!!x.sessionHash,side:x.side})),games:r.games,draft:r.draft,timer:r.timer,seconds:r.seconds||45,autoDraft:r.autoDraft||[],draftIssue:s.matches.find((m:any)=>m.id===r.matchId)?.draftIssue},teams:r.seats.map((x:any)=>{const t=s.teams.find((t:any)=>t.id===x.teamId);return{id:t.id,name:t.name,tag:t.tag,color:t.color,photo:t.photo}}),title:s.title,active:r.stageId===currentStage(s),champions:s.champions||{},locked:lockouts(r)}}
export async function GET(req:Request){if(!service(req))return json({error:'Acesso negado.'},403);try{const {s,r,revision}=await read(req);const raw=req.headers.get('X-Captain-Key')||'';const hash=/^[a-f0-9]{64}$/.test(raw)?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))).map(n=>n.toString(16).padStart(2,'0')).join(''):'';const tag=await roomReplyTag(revision,r.id,hash),headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','ETag':tag,'X-Arena-Server-Time':String(Date.now())};if(req.headers.get('If-None-Match')===tag)return new Response(null,{status:304,headers});return Response.json(view(s,r,hash,revision),{headers})}catch(e){return json({error:publicError(e)},errorStatus(e,503))}}
export async function POST(req:Request){
 const receivedAt=Date.now();
 let reservation:{id:string;turn:string}|undefined;
 if(!service(req))return json({error:'Acesso negado.'},403);
 try{
  // The gateway validates its public Origin; direct controller requests must too.
  if(req.headers.get('oai-authenticated-user-id')||(env as any).LOCAL_NETWORK_MODE==='true')assertSameOrigin(req);
  const raw=req.headers.get('X-Captain-Key');if(!raw||!/^[a-f0-9]{64}$/.test(raw))throw new RequestError('Identificação do capitão inválida.');
  const c=await readJsonLimited(req,2000);
  if(!['claim','side','draft','preview'].includes(c.type))throw new RequestError('Ação de capitão inválida.');
  const draft=c.type==='draft';
  const address=read(req,!draft&&c.type!=='preview');
  const digest=crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  const [initial,hash]=await Promise.all([address,digest]);
  let current=initial;
  const limit=()=>allowAction(env.DB,(c.type==='preview'?'captain-preview:':'captain-room:')+initial.r.id,c.type==='preview'?180:120,receivedAt,waitUntil);
  const sessionHash=Array.from(new Uint8Array(hash)).map(n=>n.toString(16).padStart(2,'0')).join('');
  let allowed=false;
  if(!draft){allowed=await limit();if(!allowed)return json({error:'Muitas ações nesta sala. Aguarde um minuto.'},429)}
  for(let attempt=0;attempt<3;attempt++){
   const {s,r,revision}=current;
   const reply=(state:any,result:any,number:number)=>json(draft&&c.receiptOnly===true?draftReceipt(result,number,Date.now()):view(state,result,sessionHash,number));
   if(draft&&r.stageId===currentStage(s)&&confirmedRoomDraft(r,c,sessionHash))return reply(s,r,revision);
   if(['draft','preview'].includes(c.type)&&(!Number.isInteger(c.index)||!Number.isInteger(c.gameNumber)))return json({...view(s,r,sessionHash,revision),error:'Recarregue a sala para usar a nova versão do draft.'},409);
   if(['draft','preview'].includes(c.type)&&(c.index!==r.draft.length||c.gameNumber!==r.games.length+1))return json({...view(s,r,sessionHash,revision),error:'A vez mudou. Confira a ação atual antes de confirmar.'},409);
   if(draft&&c.turnDeadline!==undefined&&c.turnDeadline!==r.timer?.deadline)return json({...view(s,r,sessionHash,revision),error:'O relógio desta ação mudou. Confira o novo turno.'},409);
   const next=captainCommand(structuredClone(s),r.id,c,sessionHash,receivedAt);
   if(draft&&!reservation){
    const id=await reserveDraftConfirmation(env.DB,r,revision);
    if(!id){current=await read(req,false);continue}
    reservation={id,turn:draftTurnKey(r)};
   }
   if(draft&&reservation?.turn!==draftTurnKey(r))return json({...view(s,r,sessionHash,revision),error:'O relógio desta ação mudou. Confira o novo turno.'},409);
   if(!allowed){allowed=await limit();if(!allowed)return json({error:'Muitas ações nesta sala. Aguarde um minuto.'},429)}
   if(c.type==='draft'||c.type==='preview')await validateChampion(s,c.champion);
   if(c.type==='preview'){const m=next.matches.find(m=>m.id===r.matchId)!;await storeDraftPreview(env.DB,next,m);return json({ok:true,revision,serverNow:Date.now()})}
   const writes=[];
   // Preview is transient. It neither contends with confirmation revisions nor runs backup queries.
   if(!s.rehearsal){
    await operationsTable(env.DB);
    writes.push(backupStatement(env.DB,s,revision,'draft dos capitães',300000));
   }
   writes.push(env.DB!.prepare('UPDATE arena_state SET data=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(next),'main',revision));
   const results=await env.DB!.batch(writes);if(results.at(-1)!.meta.changes)return reply(next,next.rooms!.find(x=>x.id===r.id),revision+1);
   current=await read(req,!draft&&c.type!=='preview');
  }
  return json({...view(current.s,current.r,sessionHash,current.revision),error:'A sala mudou. Confira a ação atual.'},409);
 }catch(e){return json({error:publicError(e)},errorStatus(e))}
 finally{if(reservation)waitUntil(releaseDraftConfirmation(env.DB,reservation.id).catch(()=>{}))}
}
