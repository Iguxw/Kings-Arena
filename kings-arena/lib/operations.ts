import type {Arena} from './arena';
const initialized=new WeakSet<object>();
export async function operationsTable(db:any){
 if(initialized.has(db))return;
 await db.batch([
 db.prepare('CREATE TABLE IF NOT EXISTS arena_backups (id TEXT PRIMARY KEY, championship TEXT NOT NULL, name TEXT NOT NULL, reason TEXT NOT NULL, created_at TEXT NOT NULL, revision INTEGER NOT NULL, data TEXT NOT NULL)'),
 db.prepare('CREATE TABLE IF NOT EXISTS arena_audit (id TEXT PRIMARY KEY, championship TEXT NOT NULL, action TEXT NOT NULL, entity TEXT NOT NULL, reason TEXT NOT NULL, actor TEXT NOT NULL, created_at TEXT NOT NULL)')
 ]);
 initialized.add(db);
}
export function backupStatement(db:any,s:Arena,revision:number,reason:string,minIntervalMs=0){
 const now=Date.now(),championship=s.championshipId||'legacy';
 const recent=minIntervalMs?' AND NOT EXISTS (SELECT 1 FROM arena_backups WHERE championship=? AND created_at>=?)':'';
 const args=minIntervalMs?[championship,new Date(now-minIntervalMs).toISOString()]:[];
 return db.prepare('INSERT INTO arena_backups (id,championship,name,reason,created_at,revision,data) SELECT ?,?,?,?,?,?,data FROM arena_state WHERE id=? AND revision=?'+recent).bind(crypto.randomUUID(),championship,s.championshipName||'Configuração',reason,new Date(now).toISOString(),revision,'main',revision,...args);
}
export function auditStatement(db:any,s:Arena,actor:string,action:string,entity='',reason='',revision?:number){const sql=revision===undefined?'INSERT INTO arena_audit (id,championship,action,entity,reason,actor,created_at) VALUES (?,?,?,?,?,?,?)':'INSERT INTO arena_audit (id,championship,action,entity,reason,actor,created_at) SELECT ?,?,?,?,?,?,? FROM arena_state WHERE id=? AND revision=?';const args:any[]=[crypto.randomUUID(),s.championshipId||'legacy',action.slice(0,50),entity.slice(0,80),reason.slice(0,300),actor.slice(0,100),new Date().toISOString()];if(revision!==undefined)args.push('main',revision);return db.prepare(sql).bind(...args)}
export async function pruneOperations(db:any){await db.batch([db.prepare('DELETE FROM arena_backups WHERE id IN (SELECT id FROM (SELECT id,ROW_NUMBER() OVER (PARTITION BY championship ORDER BY created_at DESC) AS position FROM arena_backups) WHERE position>20) OR id NOT IN (SELECT id FROM arena_backups ORDER BY created_at DESC LIMIT 500)'),db.prepare('DELETE FROM arena_audit WHERE id NOT IN (SELECT id FROM arena_audit ORDER BY created_at DESC LIMIT 1000)')])}
export function restoredState(input:Arena){const s=structuredClone(input);delete s.patchCatalog;const stop=(rooms:any[]=[])=>rooms.map(r=>({...r,closed:true,token:crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-',''),seats:(r.seats||[]).map((x:any)=>({...x,sessionHash:'',side:null})),timer:r.timer?{...r.timer,deadline:null,paused:true}:undefined}));
 s.rooms=stop(s.rooms);for(const c of s.championships||[]){c.rooms=stop(c.rooms);for(const t of c.stageTrash||[])t.rooms=stop(t.rooms)}for(const t of s.stageTrash||[])t.rooms=stop(t.rooms);
 for(const m of [...s.matches,...(s.stages||[]).flatMap(p=>p.matches),...(s.championships||[]).flatMap(c=>c.stages.flatMap(p=>p.matches))])if(m.timer)m.timer={...m.timer,deadline:null,paused:true};return s}
