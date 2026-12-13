import {env} from 'cloudflare:workers';
import {findLiveConnection,acceptLiveFrame} from '../../../lib/live-store';
import {readJsonLimited,RequestError} from '../../../lib/request-security';
import {allowAction} from '../../../lib/rate-limit';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer',...(status===429?{'Retry-After':'60'}:{})}});
export async function POST(req:Request){const service=(env as any).BROADCAST_SERVICE_KEY;if(!service||req.headers.get('X-Arena-Broadcast')!==service||req.headers.has('origin'))return json({error:'Acesso negado.'},403);try{
 const row=await findLiveConnection(env.DB,req.headers.get('X-Live-Key')||'');if(!await allowAction(env.DB,'live-frame:'+row.id,90))return json({error:'Aguarde um minuto.'},429);
 const body=await readJsonLimited(req,24000),arena=await env.DB!.prepare('SELECT data FROM arena_state WHERE id=?').bind('main').first<any>();if(!arena)return json({error:'Campeonato indisponível.'},503);return json(await acceptLiveFrame(env.DB,row,JSON.parse(arena.data),body));
 }catch(e){
  if(e instanceof RequestError)return json({error:e.message},e.status);
  console.error('Falha interna na recepção do sinal ao vivo.',e instanceof Error?e.name:typeof e);
  return json({error:'O servidor não conseguiu receber esta atualização. O conector tentará novamente.'},503);
 }}
