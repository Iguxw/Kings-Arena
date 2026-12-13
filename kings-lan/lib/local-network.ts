import { allowAction } from './rate-limit.ts';

const bytes = (v:string)=>new TextEncoder().encode(v);
const hex = (v:ArrayBuffer)=>Array.from(new Uint8Array(v),n=>n.toString(16).padStart(2,'0')).join('');
const cookieName='kings_local_session';
const sessions=new Map<string,number>();
let schemaReady=false;
function reply(message:string,status:number){return new Response(message,{status,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}})}
function login(message=''){return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kings Lêndeas • Controle local</title><body style="background:#0b0d11;color:#fff;font:16px system-ui;max-width:420px;margin:14vh auto;padding:24px"><h1>Kings Lêndeas</h1><p>Painel privado da organização · VPN</p><p>${message}</p><form method="post" action="/signin-with-chatgpt"><label>Senha local <input type="password" name="password" required autocomplete="current-password" style="display:block;margin:12px 0;padding:10px;width:90%"></label><button style="padding:10px">Entrar</button></form></body></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}})}
function redirect(cookie:string){return new Response(null,{status:303,headers:{Location:'/', 'Set-Cookie':cookie,'Cache-Control':'no-store'}})}
function equal(a:string,b:string){if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
export async function localRequest(req:Request,env:any,origin:string):Promise<Request|Response>{
 const url=new URL(req.url), path=url.pathname;
 if(url.origin!==origin)return reply('Endereço local inválido.',403);
 if(!env.LOCAL_ADMIN_PASSWORD||!env.BROADCAST_SERVICE_KEY||!env.INTEGRATION_ENCRYPTION_KEY||!env.DB)return reply('Execute a configuração local antes de iniciar.',503);
 if(!schemaReady){await env.DB.batch([env.DB.prepare('CREATE TABLE IF NOT EXISTS arena_state (id TEXT PRIMARY KEY NOT NULL, revision INTEGER DEFAULT 0 NOT NULL, data TEXT NOT NULL)'),env.DB.prepare('CREATE TABLE IF NOT EXISTS integration_secrets (id TEXT PRIMARY KEY NOT NULL, ciphertext TEXT NOT NULL, updated_at TEXT NOT NULL)')]);schemaReady=true;}
 const h=new Headers(req.headers);
 for(const name of [...h.keys()])if(name.startsWith('oai-authenticated-user-')||name==='x-arena-broadcast')h.delete(name);
 const candidates=(h.get('cookie')||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(cookieName+'='));
 const token=candidates.length===1?candidates[0].slice(cookieName.length+1):'';
 const now=Date.now();for(const [key,expires] of sessions)if(expires<=now)sessions.delete(key);
 const owner=(sessions.get(token)||0)>now;
 if(path==='/signin-with-chatgpt'){
  if(req.method==='GET')return login();
  if(req.method!=='POST'||h.get('origin')!==origin)return reply('Origem inválida.',403);
  if(!await allowAction(env.DB,'local-admin-login',10))return reply('Muitas tentativas. Aguarde um minuto.',429);
  let password='';try{const raw=await req.text();if(raw.length>2048)return reply('Solicitação inválida.',400);password=new URLSearchParams(raw).get('password')||'';}catch{return reply('Solicitação inválida.',400)}
  const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',bytes(password)),crypto.subtle.digest('SHA-256',bytes(env.LOCAL_ADMIN_PASSWORD))]);
  if(!equal(hex(a),hex(b)))return login('Senha incorreta.');
  const session=hex(crypto.getRandomValues(new Uint8Array(32)).buffer);sessions.set(session,now+12*3600000);
  return redirect(`${cookieName}=${session}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200`);
 }
 if(path==='/signout-with-chatgpt'){if(req.method!=='POST'&&req.method!=='GET')return reply('Método inválido.',405);sessions.delete(token);return redirect(`${cookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`);}
 if(owner){h.set('oai-authenticated-user-id','local-organizer');h.set('oai-authenticated-user-email','organizador@kings.local');}
 // Only these routes receive the internal gateway capability. Their existing invite,
 // scoped overlay grant and live-key checks still apply; clients never see the key.
 if(path==='/api/room'||path==='/api/broadcast'||path==='/api/live-ingest'){
  if(path==='/api/live-ingest'){if(req.method!=='POST'||h.has('origin'))return reply('Acesso negado.',403);}
  else if(req.method==='POST'&&h.get('origin')!==origin)return reply('Origem inválida.',403);
  h.set('X-Arena-Broadcast',env.BROADCAST_SERVICE_KEY);
 }
 return new Request(req,{headers:h});
}
