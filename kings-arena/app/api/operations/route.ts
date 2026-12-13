import {allowAction} from '../../../lib/rate-limit';
import {readJsonLimited,errorStatus,publicError} from '../../../lib/request-security';
import {controlTimer} from '../../../lib/draft-timer';
import {env} from 'cloudflare:workers';
import {operationsTable,backupStatement,auditStatement,pruneOperations,restoredState} from '../../../lib/operations';
import {initial,command,demoInitial} from '../../../lib/arena';
const json=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login.'},401);try{await operationsTable(env.DB);const id=new URL(req.url).searchParams.get('championship')||'legacy';const [backups,audit]=await env.DB!.batch([env.DB!.prepare('SELECT id,name,reason,created_at,revision FROM arena_backups WHERE championship=? ORDER BY created_at DESC LIMIT 50').bind(id),env.DB!.prepare('SELECT action,entity,reason,created_at FROM arena_audit WHERE championship=? ORDER BY created_at DESC LIMIT 100').bind(id)]);return json({backups:backups.results,audit:audit.results})}catch{return json({error:'Não foi possível carregar a recuperação.'},503)}}
export async function POST(req:Request){const actor=req.headers.get('oai-authenticated-user-id');if(!actor)return json({error:'Faça login.'},401);if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origem inválida.'},403);
 try{const b=await readJsonLimited(req,1500),db=env.DB!;if(!await allowAction(db,'recovery:'+actor,30))return json({error:'Muitas ações. Aguarde um minuto.'},429);await operationsTable(db);const row=await db.prepare('SELECT data,revision FROM arena_state WHERE id=?').bind('main').first<any>();if(!row)throw Error('Abra o campeonato primeiro.');if(b.revision!==row.revision)return json({error:'Os dados mudaram. Atualize e tente novamente.'},409);const s=JSON.parse(row.data);let next=s;const statements:any[]=[];
 if(b.action==='backup'){if(s.rehearsal)throw Error('Cópias do campeonato real ficam protegidas durante o ensaio.');statements.push(backupStatement(db,s,row.revision,'manual'));}
 else if(b.action==='restore'){
  if(s.rehearsal)throw Error('Saia do ensaio antes de restaurar.');if(typeof b.reason!=='string'||b.reason.trim().length<8||b.reason.length>300)throw Error('Informe o motivo da restauração.');
  const backup=await db.prepare('SELECT data FROM arena_backups WHERE id=? AND championship=?').bind(b.id,s.championshipId||'legacy').first<any>();if(!backup)throw Error('Cópia deste campeonato não encontrada.');next=restoredState(JSON.parse(backup.data));statements.push(backupStatement(db,s,row.revision,'antes da restauração'));
 }
 else if(b.action==='rehearsalStart'){
  if(s.rehearsal)throw Error('Um ensaio já está ativo.');
  const demo=demoInitial();next=command({...initial(),teams:demo.teams,players:demo.players},{type:'championshipCreate',title:'ENSAIO · dados fictícios',teamIds:demo.teams.slice(0,4).map(t=>t.id),bestOf:3,kind:'single',mode:'fearless'});next.rehearsal=true;
  statements.push(db.prepare('INSERT INTO arena_state (id,revision,data) SELECT ?,revision,data FROM arena_state WHERE id=? AND revision=? ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,data=excluded.data').bind('rehearsal-original','main',row.revision));statements.push(backupStatement(db,s,row.revision,'antes do ensaio'));
 }
 else if(b.action==='rehearsalEnd'){
  if(!s.rehearsal)throw Error('Nenhum ensaio ativo.');const original=await db.prepare('SELECT data FROM arena_state WHERE id=?').bind('rehearsal-original').first<any>();if(!original)throw Error('Cópia real indisponível. Use a recuperação com suporte.');next=JSON.parse(original.data);for(const m of [...next.matches,...(next.stages||[]).flatMap((p:any)=>p.matches)])if(m.timer&&!m.timer.paused)m.timer=controlTimer(m.timer,'pause');for(const r of next.rooms||[])if(r.timer&&!r.timer.paused)r.timer=controlTimer(r.timer,'pause');
 }
 else throw Error('Ação inválida.');
 statements.push(auditStatement(db,b.action==='rehearsalEnd'?next:s,actor,b.action,typeof b.id==='string'?b.id:'',b.action==='restore'?b.reason:'',row.revision));
 statements.push(db.prepare('UPDATE arena_state SET data=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(next),'main',row.revision));const results=await db.batch(statements);if(!results.at(-1)!.meta.changes)return json({error:'Outra tela atualizou os dados. Tente novamente.'},409);
 await pruneOperations(db).catch(()=>{});return json({ok:true});
 }catch(e){return json({error:publicError(e)},errorStatus(e))}
}
