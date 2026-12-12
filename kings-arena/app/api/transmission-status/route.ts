import {env,waitUntil} from 'cloudflare:workers';
import {overlayStage,overlayConfig,overlayMatch} from '../../../lib/overlays';
import {stageList} from '../../../lib/competition';
import {settleDraftRow} from '../../../lib/draft-automation';
import {cachedTraits} from '../../../lib/composition-traits';
import {compositionDataset} from '../../../lib/composition-data';
import {buildCompositionGraphs} from '../../../lib/composition-statistics';
import {compositionLoadState} from '../../../lib/composition-aggregates';
import {readLiveFeed} from '../../../lib/live-store';
import {transmissionHealth} from '../../../lib/transmission-health';
const json=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
export async function GET(req:Request){
 if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Entre no controlador para verificar a transmissão.'},401);
 const stage=new URL(req.url).searchParams.get('stage')||'';if(!/^[A-Za-z0-9-]{1,50}$/.test(stage))return json({error:'Etapa inválida.'},400);
 try{let row=await env.DB!.prepare('SELECT data,revision FROM arena_state WHERE id=?').bind('main').first<any>();if(!row)return json({error:'Abra o campeonato no painel.'},503);row=await settleDraftRow(env.DB,row);const raw=JSON.parse(row.data),s=overlayStage(raw,stage);if(!stageList(s).some(p=>p.id===stage))return json({error:'Etapa não encontrada.'},404);
  const c=overlayConfig(s,'composition',stage),cm=overlayMatch(s,'composition',c),lm=overlayMatch(s,'live',overlayConfig(s,'live',stage)),dataset=await compositionDataset(env.DB,[],waitUntil,async()=>null,true,true),latest=(await cachedTraits(env.DB,waitUntil)).version,graph=buildCompositionGraphs({...s,championshipPatch:latest},cm,dataset,c);
  const [composition,live]=await Promise.all([compositionLoadState(env.DB,graph).catch(()=>({available:0,total:graph.matchups.filter(r=>r.blue&&r.red).length,ready:false,error:'Não foi possível confirmar as estatísticas agora.'})),readLiveFeed(env.DB,s,lm,stage).catch(()=>({status:'unavailable',snapshot:null}))]);
  return json(transmissionHealth(s,composition,live,Date.now(),stage===(raw.activeStage||'main')));
 }catch{return json({error:'Não foi possível confirmar os sinais da transmissão. Tentaremos novamente.'},503)}
}
