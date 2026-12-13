import {readJsonLimited,errorStatus,RequestError} from '../../../../lib/request-security';
import {allowAction} from '../../../../lib/rate-limit';
import {env} from 'cloudflare:workers';
import {encrypt,validateRiotKey,RiotError} from '../../../../lib/riot';
import {getRiotKey} from '../../../../lib/riot-key';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){
 if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);
 const row=await env.DB!.prepare('SELECT updated_at FROM integration_secrets WHERE id = ?').bind('riot').first<any>();
 return json({configured:!!((env as any).RIOT_API_KEY||row),source:(env as any).RIOT_API_KEY?'server':'panel',updatedAt:row?.updated_at||null});
}
export async function POST(req:Request){
 if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origem inválida.'},403);
 try{
 const input=await readJsonLimited(req,500);if(!await allowAction(env.DB,'riot-config:'+req.headers.get('oai-authenticated-user-id'),5))return json({error:'Muitas tentativas. Aguarde um minuto.'},429);
 if(input.testStored===true){const stored=await getRiotKey();if(!stored)return json({error:'Nenhuma chave está configurada.'},400);await validateRiotKey(stored.trim());return json({ok:true,tested:true})}
 if((env as any).RIOT_API_KEY)return json({error:'A chave está configurada diretamente no servidor. Atualize-a nas configurações da hospedagem.'},409);
 if(!(env as any).INTEGRATION_ENCRYPTION_KEY)return json({error:'Armazenamento seguro indisponível.'},503);
 const {key}=input;if(typeof key!=='string'||!/^RGAPI-[a-zA-Z0-9-]{20,100}$/.test(key.trim()))return json({error:'Informe a chave completa, começando com RGAPI-. Este aviso verifica apenas o formato.'},400);
 await validateRiotKey(key.trim());
 const ciphertext=await encrypt(key.trim(),(env as any).INTEGRATION_ENCRYPTION_KEY);
 await env.DB!.prepare('INSERT INTO integration_secrets (id,ciphertext,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET ciphertext=excluded.ciphertext,updated_at=excluded.updated_at').bind('riot',ciphertext,new Date().toISOString()).run();
 return json({ok:true});
 }catch(e){return json({error:e instanceof RequestError||e instanceof RiotError?e.message:'Não foi possível salvar a conexão. Tente novamente.',...(e instanceof RiotError?{riotStatus:e.upstreamStatus||null,retryAfter:e.retryAfter||null}:{})},e instanceof RiotError?e.status:errorStatus(e,500))}
}
