import {bundledRoleReference,validRoleReference,type RoleReference} from './champion-roles.ts';
import {fetchClientRoles,patchOrder} from './champion-role-import.ts';
export function createRoleReferenceCache(load=fetchClientRoles,now=Date.now){
 let cache:RoleReference=bundledRoleReference,checked=0,loaded=false,pending:Promise<RoleReference>|undefined;
 return async function reference(db?:any):Promise<RoleReference>{
  if(now()<checked)return cache;if(pending)return pending;
  pending=(async()=>{
   if(!loaded){loaded=true;if(db)try{await db.prepare('CREATE TABLE IF NOT EXISTS champion_role_cache (id TEXT PRIMARY KEY,data TEXT NOT NULL)').run();const row=await db.prepare('SELECT data FROM champion_role_cache WHERE id=?').bind('latest').first();const saved=row?JSON.parse(row.data):null;if(validRoleReference(saved)&&patchOrder(saved.patch,cache.patch)>=0){cache=saved;const expires=Date.parse(saved.checkedAt||'')+(saved.stale?300000:1800000);if(expires>now()){checked=expires;return cache}}}catch{}}
   let latest:string|undefined;
   try{const next=await load(fetch,p=>latest=p);if(!validRoleReference(next)||patchOrder(next.patch,cache.patch)<0)throw Error('Dados antigos.');cache={...next,checkedAt:new Date(now()).toISOString(),stale:false};checked=now()+1800000}
   catch{cache={...cache,...(latest?{latestPatch:latest}:{}),checkedAt:new Date(now()).toISOString(),stale:true};checked=now()+300000}
   if(db)try{await db.prepare('INSERT INTO champion_role_cache(id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind('latest',JSON.stringify(cache)).run()}catch{}
   return cache;
  })().finally(()=>{pending=undefined});return pending;
 };
}
export const roleReference=createRoleReferenceCache();
