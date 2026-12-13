import {withDraftPreviews} from '../../../lib/draft-preview-store';
import {readLiveFeed} from '../../../lib/live-store';
import {compositionDataset} from '../../../lib/composition-data';
import {cachedCompositionGraphs} from '../../../lib/composition-aggregates';
import {cachedTraits} from '../../../lib/composition-traits';
import {getRiotKey} from '../../../lib/riot-key';
import {overlayStage,overlayConfig,overlayMatch} from '../../../lib/overlays';
import {settleDraftRow} from '../../../lib/draft-automation';
import {publicChampionCatalog} from '../../../lib/champion-catalog';
import {authorizeOverlay} from '../../../lib/overlay-access';
import {scopedBroadcast} from '../../../lib/broadcast-scope';
import {getCachedPatchCatalog} from '../../../lib/patch-service';
import {championStats} from '../../../lib/competition';
import {teamStatsMap} from '../../../lib/team-stats';
import {env,waitUntil} from 'cloudflare:workers';
export async function GET(req:Request){
 const key=(env as any).BROADCAST_SERVICE_KEY,localNetwork=(env as any).LOCAL_NETWORK_MODE==='true';
 const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
 const owner=!!req.headers.get('oai-authenticated-user-id');const grant=owner?null:await authorizeOverlay(env.DB,(env as any).INTEGRATION_ENCRYPTION_KEY||'',req.headers.get('X-Arena-Viewer')||'');
 if(!owner&&(!key||req.headers.get('X-Arena-Broadcast')!==key)&&!(localNetwork&&grant))return new Response('Forbidden',{status:403,headers});
 if(!owner&&(!grant||grant.stage!==req.headers.get('X-Overlay-Stage')||grant.scene!==req.headers.get('X-Overlay-Scene')))return new Response('Acesso de transmissão inválido ou revogado.',{status:403,headers});
 let row=await env.DB!.prepare('SELECT revision,data FROM arena_state WHERE id = ?').bind('main').first<any>();if(row)row=await settleDraftRow(env.DB,row);
 if(!row)return Response.json({error:'Abra o painel para preparar a competição.'},{status:503,headers});
 let s=JSON.parse(row.data);if(s.rehearsal&&grant){const original=await env.DB!.prepare('SELECT data FROM arena_state WHERE id=?').bind('rehearsal-original').first<any>();if(original){const real=JSON.parse(original.data);if((real.stages||[]).some((p:any)=>p.id===grant.stage)||(real.activeStage||'main')===grant.stage||(real.championships||[]).some((c:any)=>c.stages.some((p:any)=>p.id===grant.stage)))s=real;}}if(grant?.scene==='live'||owner&&req.headers.get('X-Overlay-Scene')==='live'){const stage=grant?.stage||req.headers.get('X-Overlay-Stage')||s.activeStage||'main',context=overlayStage(s,stage),view=scopedBroadcast(s,{stage,scene:'live'});if(!view)return new Response('Saída indisponível.',{status:404,headers});const m=overlayMatch(context,'live',overlayConfig(context,'live',stage));return Response.json({serverNow:Date.now(),revision:row.revision,state:{...view,liveData:await readLiveFeed(env.DB,context,m,stage)}},{headers})}if(grant?.scene==='composition'||owner&&req.headers.get('X-Overlay-Scene')==='composition'){const stage=grant?.stage||req.headers.get('X-Overlay-Stage')||s.activeStage||'main';const context=overlayStage(s,stage),match=overlayMatch(context,'composition',overlayConfig(context,'composition',stage)),dataset=await compositionDataset(env.DB,[],waitUntil,getRiotKey,true,true);dataset.patch=(await cachedTraits(env.DB,waitUntil)).version;const view=scopedBroadcast(s,{stage,scene:'composition'},undefined,dataset);if(view?.compositionGraphs)view.compositionGraphs=await cachedCompositionGraphs(env.DB,view.compositionGraphs,waitUntil);return view?Response.json({serverNow:Date.now(),revision:row.revision,state:view},{headers}):new Response('Saída indisponível.',{status:404,headers})}if(grant){if(grant.scene==='draft')s.patchCatalog=await getCachedPatchCatalog(env.DB,waitUntil);let view=scopedBroadcast(s,grant);if(view&&grant.scene==='draft')view=await withDraftPreviews(env.DB,view);return view?Response.json({serverNow:Date.now(),revision:row.revision,state:view},{headers}):new Response('Saída indisponível.',{status:404,headers});}const championshipSnapshots=(s.championships||[]).filter((c:any)=>c.id!==(s.championshipId||'legacy')).map((c:any)=>{const phase=c.stages.find((p:any)=>p.id===c.activeStage)||c.stages[0];const context={...s,stages:c.stages,rooms:c.rooms,activeStage:phase?.id,title:phase?.name||'',bestOf:phase?.bestOf||1,matches:phase?.matches||[],activeMatch:phase?.activeMatch||''};return {id:c.id,name:c.name,champions:publicChampionCatalog(c.champions),championshipPatch:c.championshipPatch||'26.22',stages:c.stages,activeStage:c.activeStage,brand:c.brand,broadcast:c.broadcast,overlays:c.overlays,teamIds:c.teamIds,draftStats:championStats(context),broadcastStats:teamStatsMap(context)};});
 s=await withDraftPreviews(env.DB,s);return Response.json({serverNow:Date.now(),revision:row.revision,state:{champions:publicChampionCatalog(s.champions),patchCatalog:await getCachedPatchCatalog(env.DB,waitUntil),championshipPatch:s.championshipPatch,championshipId:s.championshipId,championshipName:s.championshipName,championships:championshipSnapshots,draftStats:championStats(s),broadcastStats:teamStatsMap(s),title:s.title,bestOf:s.bestOf,teams:s.teams.map(({id,name,tag,color,photo}:any)=>({id,name,tag,color,photo})),players:s.players.filter((p:any)=>!p.deleted).map(({id,nick,role,teamId}:any)=>({id,nick,role,teamId})),matches:s.matches,activeMatch:s.activeMatch,demo:s.demo,brand:s.brand,activeStage:s.activeStage,stages:s.stages,overlays:s.overlays,broadcast:s.broadcast}},{headers});
}


