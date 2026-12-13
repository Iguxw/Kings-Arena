import {storeDraftPreview} from '../../../lib/draft-preview-store';
import {env} from 'cloudflare:workers';
import {command} from '../../../lib/arena';
import {validateChampion} from '../../../lib/catalog';
import {allowAction} from '../../../lib/rate-limit';
import {readJsonLimited,assertSameOrigin,publicError,errorStatus} from '../../../lib/request-security';
const json=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:Request){const owner=req.headers.get('oai-authenticated-user-id');if(!owner)return json({error:'Faça login.'},401);try{assertSameOrigin(req);const body=await readJsonLimited(req,500);if(!await allowAction(env.DB,'draft-preview:'+owner,180))return json({error:'Aguarde para atualizar a prévia.'},429);const row=await env.DB!.prepare('SELECT data,revision FROM arena_state WHERE id=?').bind('main').first<any>();if(!row)return json({error:'Partida indisponível.'},404);const next=command(JSON.parse(row.data),{...body,type:'preview'});await validateChampion(next,body.champion);const match=next.matches.find(m=>m.id===body.matchId);if(!match)throw Error('Partida indisponível.');await storeDraftPreview(env.DB,next,match);return json({ok:true,revision:row.revision,serverNow:Date.now()})}catch(e){return json({error:publicError(e)},errorStatus(e))}}
