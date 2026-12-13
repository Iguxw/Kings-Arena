import {readJsonLimited,errorStatus,RequestError} from '../../../lib/request-security';
import {allowAction} from '../../../lib/rate-limit';
import {env} from 'cloudflare:workers';
import {getRiotKey} from '../../../lib/riot-key';
import {fetchPlayer,RiotError} from '../../../lib/riot';
import {fetchPlayerMastery} from '../../../lib/player-mastery';
export async function POST(req:Request){
 const json=(v:any,status=200,retry=0)=>Response.json(v,{status,headers:{'Cache-Control':'no-store',...(retry?{'Retry-After':String(retry)}:{})}});
 if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origem inválida.'},403);
 try{const body=await readJsonLimited(req,500);if(!await allowAction(env.DB,'riot-sync:'+req.headers.get('oai-authenticated-user-id'),180))return json({error:'Muitas sincronizações. Aguarde um minuto.'},429,60);const key=await getRiotKey();if(!key)return json({error:'Conecte a Riot Games no painel de integração antes de sincronizar.'},503);
 const {playerId}=body,row=await env.DB!.prepare('SELECT data,revision FROM arena_state WHERE id = ?').bind('main').first<any>();if(!row)return json({error:'Carregue o campeonato primeiro.'},400);const s=JSON.parse(row.data),p=s.players.find((p:any)=>p.id===playerId&&!p.deleted);if(!p)return json({error:'Jogador inválido.'},404);
 const fresh=p.account?.updatedAt&&Date.now()-Date.parse(p.account.updatedAt)<60000;
 const account=fresh?{...p.account}:await fetchPlayer(p.riotId,key),same=p.account?.puuid===account.puuid;
 if(same){account.mastery=p.account?.mastery;account.championHistory=p.account?.championHistory}
 let error:RiotError|undefined;try{account.mastery=await fetchPlayerMastery(account.puuid,key,same?p.account?.mastery:undefined)}catch(e){error=e instanceof RiotError?e:new RiotError('Não foi possível consultar a maestria. Os dados anteriores foram preservados.')}
 const latest=await env.DB!.prepare('SELECT data,revision FROM arena_state WHERE id = ?').bind('main').first<any>(),next=JSON.parse(latest.data),target=next.players.find((x:any)=>x.id===playerId&&!x.deleted);
 if(!target||target.riotId!==p.riotId)return json({error:'Cadastro alterado durante a consulta. Tente novamente.'},409);
 if(target.account?.puuid===account.puuid&&Date.parse(target.account.mastery?.updatedAt||'')>Date.parse(account.mastery?.updatedAt||'1970-01-01'))account.mastery=target.account.mastery;
 target.account=account;delete target.photo;
 const saved=await env.DB!.prepare('UPDATE arena_state SET data = ?, revision = revision + 1 WHERE id = ? AND revision = ?').bind(JSON.stringify(next),'main',latest.revision).run();if(!saved.meta.changes)return json({error:'Os dados mudaram durante a sincronização. Tente novamente.'},409);
 if(error)return json({error:error.message,profileSaved:true},error.status,error.retryAfter);
 return json({ok:true});
 }catch(e){return json({error:e instanceof RequestError||e instanceof RiotError?e.message:'Não foi possível sincronizar. Os dados anteriores foram preservados.'},e instanceof RiotError?e.status:errorStatus(e,500),e instanceof RiotError?e.retryAfter:0)}
}
