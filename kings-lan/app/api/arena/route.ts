import {withDraftPreviews} from '../../../lib/draft-preview-store';
import {cachedCompositionGraphs} from '../../../lib/composition-aggregates';
import {buildCompositionGraphs} from '../../../lib/composition-statistics';
import {compositionDataset} from '../../../lib/composition-data';
import {cachedTraits} from '../../../lib/composition-traits';
import {overlayConfig} from '../../../lib/overlays';
import {settleDraftRow} from '../../../lib/draft-automation';
import {readJsonLimited,errorStatus,publicError} from '../../../lib/request-security';
import {allowAction} from '../../../lib/rate-limit';
import {operationsTable,backupStatement,auditStatement,pruneOperations,restoredState} from '../../../lib/operations';
import {overlayAccessLinks} from '../../../lib/overlay-access';
import {getPatchCatalog,getCachedPatchCatalog} from '../../../lib/patch-service';
import {validateChampion} from '../../../lib/catalog';
import { env,waitUntil } from 'cloudflare:workers';
import { initial, command } from '../../../lib/arena';
export const dynamic='force-dynamic';
const json=(v:any,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
async function read(){const db=env.DB!;await db.prepare('INSERT OR IGNORE INTO arena_state (id, revision, data) VALUES (?, ?, ?)').bind('main',0,JSON.stringify(initial())).run();const row=await settleDraftRow(db,await db.prepare('SELECT revision,data FROM arena_state WHERE id = ?').bind('main').first<any>());return {serverNow:Date.now(),revision:row.revision,state:JSON.parse(row.data)};}
export async function GET(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Entre na sua conta para acessar a arena.'},401);try{const data=await read();data.state=await withDraftPreviews(env.DB,data.state);const [accessLinks,patchCatalog]=await Promise.all([(env as any).INTEGRATION_ENCRYPTION_KEY?overlayAccessLinks(env.DB,(env as any).INTEGRATION_ENCRYPTION_KEY,data.state):Promise.resolve({}),getCachedPatchCatalog(env.DB,waitUntil)]);const latest=(await cachedTraits(env.DB,waitUntil)).version,dataset=await compositionDataset(env.DB,[],waitUntil,async()=>null,true,true),match=data.state.matches.find((m:any)=>m.id===data.state.activeMatch),graph=buildCompositionGraphs({...data.state,championshipPatch:latest},match,dataset,overlayConfig(data.state,'composition',data.state.activeStage));const compositionGraphs=await cachedCompositionGraphs(env.DB,graph,waitUntil);const response={...data,accessLinks,state:{...data.state,patchCatalog,compositionGraphs}};return json({...response,serverNow:Date.now()})}catch{return json({error:'Não foi possível carregar o banco de dados.'},503)}}
export async function POST(req:Request){
 if(!req.headers.get('oai-authenticated-user-id'))return json({error:'Faça login para gerenciar o campeonato.'},401);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origem inválida.'},403);
 try{if(!await allowAction(env.DB,'owner:'+req.headers.get('oai-authenticated-user-id'),120))return json({error:'Muitas ações. Aguarde um minuto.'},429);const body=await readJsonLimited(req,450000);
 const current=await read();if(body.revision!==current.revision)return json({error:'Outra tela atualizou os dados. Tente novamente.'},409);
 if(body.command?.type==='championshipPatch'){const catalog=await getPatchCatalog(env.DB);if(!catalog.notes[body.command.patch])return json({error:'Este patch ainda não foi importado. Busque atualizações primeiro.'},400);}
 if(['draft','preview'].includes(body.command?.type))await validateChampion(current.state,body.command.champion);

 if(current.state.rehearsal&&['resetAll','restoreReset','championshipSwitch'].includes(body.command?.type))throw Error('Saia do ensaio antes desta operação.');
 if(body.command?.type==='resetAll'||body.command?.type==='restoreReset'){
 await operationsTable(env.DB);
 let next=initial();if(body.command.type==='resetAll'&&body.command.preserveActive===true){next.teams=current.state.teams.filter((t:any)=>!t.deleted);next.players=current.state.players.filter((p:any)=>!p.deleted);}
 if(body.command.type==='restoreReset'){const backup=await env.DB!.prepare("SELECT data FROM arena_state WHERE id LIKE 'backup:%' ORDER BY id DESC LIMIT 1").first<any>();if(!backup)return json({error:'Nenhuma cópia de segurança disponível.'},404);next=restoredState(JSON.parse(backup.data));}
 const result=await env.DB!.batch([
 backupStatement(env.DB,current.state,current.revision,body.command.type),
 auditStatement(env.DB,current.state,req.headers.get('oai-authenticated-user-id')!,body.command.type,'','',current.revision),
 env.DB!.prepare('INSERT INTO arena_state (id, revision, data) SELECT ?, revision, data FROM arena_state WHERE id = ? AND revision = ?').bind('backup:'+new Date().toISOString()+':'+crypto.randomUUID(),'main',current.revision),
 env.DB!.prepare('UPDATE arena_state SET data = ?, revision = revision + 1 WHERE id = ? AND revision = ?').bind(JSON.stringify(next),'main',current.revision)]);
 if(!result.at(-1)!.meta.changes)return json({error:'Os dados mudaram. Tente novamente.'},409);waitUntil(pruneOperations(env.DB).catch(()=>{}));return json({serverNow:Date.now(),state:next,revision:current.revision+1});
 }

 const next=command(current.state,body.command);await operationsTable(env.DB);
 const lowImpact=['preview','active','matchTimer','roomTimer','draft','undo','roomUndo','broadcast'];
 const statements=[];const recent=await env.DB!.prepare('SELECT created_at FROM arena_backups WHERE championship=? ORDER BY created_at DESC LIMIT 1').bind(current.state.championshipId||'legacy').first<any>();
 if(!current.state.rehearsal&&(!lowImpact.includes(body.command.type)||!recent||Date.now()-Date.parse(recent.created_at)>300000))statements.push(backupStatement(env.DB,current.state,current.revision,body.command.type));
 if(!lowImpact.includes(body.command.type))statements.push(auditStatement(env.DB,current.state,req.headers.get('oai-authenticated-user-id')!,body.command.type,body.command.id||body.command.matchId||body.command.roomId||'',['resultCorrect','draftCorrect'].includes(body.command.type)?body.command.reason:'',current.revision));
 statements.push(env.DB!.prepare('UPDATE arena_state SET data = ?, revision = revision + 1 WHERE id = ? AND revision = ?').bind(JSON.stringify(next),'main',current.revision));
 const results=await env.DB!.batch(statements);const result=results.at(-1)!;if(!result.meta.changes)return json({error:'Dados alterados em outra tela. Tente novamente.'},409);waitUntil(pruneOperations(env.DB).catch(()=>{}));return json({serverNow:Date.now(),state:next,revision:current.revision+1});
 }catch(e){return json({error:publicError(e,'Não foi possível salvar.')},errorStatus(e))}
}
