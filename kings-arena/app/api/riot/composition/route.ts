import {env,waitUntil} from 'cloudflare:workers';
import {compositionLoadState,loadCompositionData} from '../../../../lib/composition-loading';
import {getRiotKey} from '../../../../lib/riot-key';
import {readJsonLimited,assertSameOrigin,errorStatus,RequestError} from '../../../../lib/request-security';
import {allowAction} from '../../../../lib/rate-limit';
import {overlayStage} from '../../../../lib/overlays';
import {cachedTraits} from '../../../../lib/composition-traits';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store',...(status===429?{'Retry-After':'60'}:{})}});
async function patch(stage:string){if(!/^[A-Za-z0-9-]{1,50}$/.test(stage))throw new RequestError('Etapa inválida.');const row=await env.DB!.prepare('SELECT data FROM arena_state WHERE id=?').bind('main').first<any>();if(!row)throw new RequestError('Abra o campeonato no painel.',503);return (await cachedTraits(env.DB,waitUntil)).version}
export async function GET(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);try{const u=new URL(req.url);return json(await compositionLoadState(env.DB,await patch(u.searchParams.get('stage')||'main')))}catch(e){return json({error:e instanceof RequestError?e.message:'Não foi possível consultar a coleta.'},errorStatus(e,503))}}
export async function POST(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);try{assertSameOrigin(req);const body=await readJsonLimited(req,500);if(typeof body.stage!=='string'||body.after!==undefined&&(!Number.isSafeInteger(body.after)||body.after<0||body.after>Date.now()+60000))throw new RequestError('Solicitação inválida.');if(!await allowAction(env.DB,'composition-load:'+req.headers.get('oai-authenticated-user-id'),10))return json({error:'Aguarde um minuto para continuar a coleta.'},429);return json(await loadCompositionData(env.DB,await patch(body.stage),getRiotKey,body.after||0))}catch(e){return json({error:e instanceof RequestError?e.message:'Não foi possível carregar as partidas. Tente novamente.'},errorStatus(e,503))}}
