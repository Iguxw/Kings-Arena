import {builtinPatch} from './patch-balance.ts';
import {importOfficialCatalog,type PatchCatalog} from './patch-import.ts';
export function initialPatchCatalog():PatchCatalog{return {latest:'26.22',checkedAt:'',attemptedAt:'',versions:[{version:'26.22',source:builtinPatch.source,publishedAt:builtinPatch.publishedAt}],notes:{'26.22':builtinPatch}}}

// Each worker keeps the last valid copy. Request-scoped waitUntil owns background work.
export function createPatchCatalogCache(importCatalog=importOfficialCatalog){
 let memory:PatchCatalog|undefined,readAt=0,work:Promise<PatchCatalog>|undefined;
 async function get(db:any,force=false):Promise<PatchCatalog>{
  if(work)return work;
  const now=Date.now();
  if(!force&&memory&&now-readAt<30000)return memory;
  work=(async()=>{
   await db.prepare('CREATE TABLE IF NOT EXISTS patch_notes_cache (id TEXT PRIMARY KEY, data TEXT NOT NULL, lock_until INTEGER NOT NULL DEFAULT 0)').run();
   await db.prepare('INSERT OR IGNORE INTO patch_notes_cache (id,data) VALUES (?,?)').bind('catalog',JSON.stringify(initialPatchCatalog())).run();
   const row=await db.prepare('SELECT data FROM patch_notes_cache WHERE id=?').bind('catalog').first();
   let previous:PatchCatalog;try{previous=JSON.parse(row.data)}catch{previous=initialPatchCatalog()}
   memory=previous;
   const last=Date.parse(previous.attemptedAt),interval=previous.error?900000:21600000;
   if(!force&&Number.isFinite(last)&&now-last<interval){readAt=now;return previous}
   if(force&&Number.isFinite(last)&&now-last<60000){readAt=now;return previous}
   const lock=await db.prepare('UPDATE patch_notes_cache SET lock_until=? WHERE id=? AND lock_until<?').bind(now+45000,'catalog',now).run();
   if(!lock.meta.changes){readAt=now;return previous}
   let next:PatchCatalog;
   try{next=await importCatalog(previous)}catch{next={...previous,attemptedAt:new Date().toISOString(),error:'Não foi possível consultar as notas oficiais. A última cópia válida foi mantida.'}}
   await db.prepare('UPDATE patch_notes_cache SET data=?,lock_until=0 WHERE id=?').bind(JSON.stringify(next),'catalog').run();
   memory=next;readAt=Date.now();return next;
  })().finally(()=>{work=undefined});
  return work;
 }
 async function cached(db:any,defer:(task:Promise<unknown>)=>void):Promise<PatchCatalog>{
  let previous=memory;
  if(!previous){
   // No table creation, network import or in-flight refresh can block this read.
   try{const row=await db.prepare('SELECT data FROM patch_notes_cache WHERE id=?').bind('catalog').first();previous=row?JSON.parse(row.data):undefined}catch{}
   previous=previous||initialPatchCatalog();memory=previous;
  }
  defer(get(db).catch(()=>undefined));
  return previous;
 }
 return {get,cached};
}
const cache=createPatchCatalogCache();
export const getPatchCatalog=cache.get;
export const getCachedPatchCatalog=cache.cached;
