import {allowEdgeRequest,invalidRequestsBlocked,recordInvalidRequest,recentlyValid,rememberCredential} from './rate-limit.js';
const SOURCE='https://arena.example.com';
const modes={'/placar':'score','/draft':'draft','/chaveamento':'bracket','/espera':'standby','/proxima-partida':'next','/estatisticas':'teamstats','/analise-comp':'composition','/ao-vivo':'live'};
const tokenPattern=/^[A-Za-z0-9-]{1,50}\.(?:score|draft|bracket|standby|next|teamstats|composition|live)\.[a-f0-9]{64}$/;
const headersBase={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':`base-uri 'none'; object-src 'none'; frame-ancestors ${SOURCE}; form-action 'self'`};
const reply=(message,status)=>new Response(JSON.stringify({error:message}),{status,headers:{...headersBase,'Content-Type':'application/json; charset=utf-8',...(status===429?{'Retry-After':'60'}:{})}});
async function limitedBody(req,max){const reader=req.body?.getReader();if(!reader)return '';const chunks=[];let size=0;while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return null}chunks.push(value)}const all=new Uint8Array(size);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length}return new TextDecoder().decode(all)}
export default {
 async fetch(req,env){
  const u=new URL(req.url);const ip=req.headers.get('CF-Connecting-IP')||'';if(u.pathname.startsWith('/api/')&&req.method!=='POST'&&!allowEdgeRequest(ip,'read'))return reply('Muitas solicitações. Aguarde um minuto.',429);
  const credential=req.headers.get(u.pathname==='/api/live-ingest'?'X-Live-Key':u.pathname==='/api/room'?'X-Room-Link':'X-Arena-Viewer')||'';
  if(u.pathname.startsWith('/api/')&&invalidRequestsBlocked(ip,u.pathname)&&!recentlyValid(ip,credential))return reply('Muitas tentativas inválidas. Aguarde um minuto.',429);
  if(req.method!=='GET'&&req.method!=='HEAD'&&!(req.method==='POST'&&['/api/room','/api/live-ingest'].includes(u.pathname)))return reply('Method not allowed',405);
  let path;
  if(u.pathname==='/'||u.pathname==='/overlay')return reply('Acesso restrito. Use um link privado gerado no controlador.',403);
  if(modes[u.pathname]){const stage=u.searchParams.get('etapa');if(!stage||!/^[A-Za-z0-9-]{1,50}$/.test(stage))return reply('Use o link privado completo da etapa.',403);path='/overlay/'+modes[u.pathname]+'?stage='+encodeURIComponent(stage)}
  else if(u.pathname==='/sala')path='/sala';
  else if(u.pathname==='/api/room')path='/api/room';
  else if(u.pathname==='/api/live-ingest'){if(req.method!=='POST')return reply('Method not allowed',405);path='/api/live-ingest';}
  else if(u.pathname==='/api/broadcast')path='/api/broadcast';
  else if(u.pathname==='/api/champion-roles')path='/api/champion-roles';
  else if(/^\/_next\/static\/[a-zA-Z0-9_./~-]+\.(js|css|woff2?|png|svg)$/.test(u.pathname)&&!u.pathname.includes('..'))path=u.pathname;
  else return reply('Not found',404);
  if(!env.SOURCE_AUTH||!env.BROADCAST_SERVICE_KEY)return reply('Saída de transmissão em preparação.',503);
  const extra={};
  if(u.pathname==='/api/broadcast'){
   const token=req.headers.get('X-Arena-Viewer')||'',stage=req.headers.get('X-Overlay-Stage')||'',scene=req.headers.get('X-Overlay-Scene')||'';
   if(!tokenPattern.test(token)||token.split('.')[0]!==stage||token.split('.')[1]!==scene)return reply('Link privado ausente, inválido ou de outra saída.',recordInvalidRequest(ip,u.pathname)?403:429);
   extra['X-Arena-Viewer']=token;extra['X-Overlay-Stage']=stage;extra['X-Overlay-Scene']=scene;
  }
  if(u.pathname==='/api/live-ingest'){if(req.headers.has('origin'))return reply('Origem inválida.',403);const token=req.headers.get('X-Live-Key')||'';if(!/^[a-f0-9]{64}$/.test(token))return reply('Conexão inválida.',recordInvalidRequest(ip,u.pathname)?403:429);extra['X-Live-Key']=token;}
  if(u.pathname==='/api/room'){
   if(req.method==='GET'&&/^"[a-f0-9]{64}"$/.test(req.headers.get('If-None-Match')||''))extra['If-None-Match']=req.headers.get('If-None-Match');
   if(!/^[a-f0-9]{64}$/.test(req.headers.get('X-Room-Link')||''))return reply('Link da sala inválido.',recordInvalidRequest(ip,u.pathname)?403:429);
   if(req.method==='POST'&&req.headers.get('origin')!==u.origin)return reply('Origem inválida.',403);
   extra['X-Room-Link']=req.headers.get('X-Room-Link')||'';extra['X-Captain-Key']=req.headers.get('X-Captain-Key')||'';
  }
  try{
   const body=req.method==='POST'?await limitedBody(req,u.pathname==='/api/live-ingest'?24000:2000):undefined;if(body===null)return reply('Request too large',413);
   if(req.method==='POST'){let kind=u.pathname==='/api/live-ingest'?'live':'write';try{if(JSON.parse(body).type==='preview')kind='preview'}catch{}if(!allowEdgeRequest(ip,kind))return reply('Muitas solicitações. Aguarde um minuto.',429)}
   const upstream=await fetch(SOURCE+path,{method:req.method,body,redirect:'manual',signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json',...extra,'OAI-Sites-Authorization':'Bearer '+env.SOURCE_AUTH,'X-Arena-Broadcast':env.BROADCAST_SERVICE_KEY}});
   const unchanged=u.pathname==='/api/room'&&req.method==='GET'&&upstream.status===304;
   if(upstream.status>=300&&upstream.status<400&&!unchanged)return reply('Conexão de transmissão indisponível.',503);
   const headers=new Headers({...headersBase,'Content-Type':upstream.headers.get('Content-Type')||'text/plain'});
   if(u.pathname==='/api/room'&&[200,304].includes(upstream.status)){for(const name of ['ETag','X-Arena-Server-Time']){const value=upstream.headers.get(name);if(value)headers.set(name,value)}}
   if(u.pathname.startsWith('/api/')){if(upstream.ok||upstream.status===304)rememberCredential(ip,credential,true);else if([401,403,404].includes(upstream.status)){recordInvalidRequest(ip,u.pathname);rememberCredential(ip,credential,false)}}
   if(upstream.status===429){const retry=Math.min(3600,Math.max(1,Number(upstream.headers.get('Retry-After'))||60));headers.set('Retry-After',String(retry))}
   return new Response(req.method==='HEAD'||unchanged?null:upstream.body,{status:upstream.status,headers});
  }catch{return reply('Conexão temporariamente indisponível.',503)}
 }
};
