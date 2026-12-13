import {env} from 'cloudflare:workers';
import {overlayStage,overlayMatch,overlayConfig} from '../../../lib/overlays';
import {createLiveConnection,readLiveFeed,liveTable,liveId} from '../../../lib/live-store';
import {readJsonLimited,assertSameOrigin,RequestError,errorStatus,publicError} from '../../../lib/request-security';
import {allowAction} from '../../../lib/rate-limit';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
async function context(stage:string){if(!/^[A-Za-z0-9-]{1,50}$/.test(stage))throw new RequestError('Etapa inválida.');const row=await env.DB!.prepare('SELECT data FROM arena_state WHERE id=?').bind('main').first<any>();if(!row)throw new RequestError('Abra o campeonato.',503);const s=overlayStage(JSON.parse(row.data),stage),m=overlayMatch(s,'live',overlayConfig(s,'live',stage));if((s.activeStage||'main')!==stage)throw new RequestError('Etapa não encontrada.',404);return {s,m}}
export async function GET(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);try{const stage=new URL(req.url).searchParams.get('stage')||'main',{s,m}=await context(stage);return json(await readLiveFeed(env.DB,s,m,stage))}catch(e){return json({error:publicError(e)},errorStatus(e,503))}}
export async function POST(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);try{assertSameOrigin(req);const b=await readJsonLimited(req,1000);if(typeof b.stage!=='string')throw new RequestError('Informe a etapa.');const {s,m}=await context(b.stage);if(!await allowAction(env.DB,'live-control:'+req.headers.get('oai-authenticated-user-id'),15))return json({error:'Aguarde um minuto.'},429);
 if(b.action==='pair'){if(!m)throw new RequestError('Selecione uma partida.');return json(await createLiveConnection(env.DB,s,m,b.stage,b.blueTeamId))}
 if(b.action==='revoke'){await liveTable(env.DB);await env.DB!.prepare('DELETE FROM live_connections WHERE id=?').bind(liveId(s,b.stage)).run();return json({ok:true})}
 throw new RequestError('Ação inválida.');}catch(e){return json({error:publicError(e)},errorStatus(e))}}
