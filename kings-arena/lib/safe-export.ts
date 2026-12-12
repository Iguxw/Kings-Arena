import type {Arena} from './arena';
// Exports are for sharing. Operational backups stay in the authenticated server.
export function safeExport(s:Arena){
 const clean=structuredClone(s) as any;
 delete clean.draftCorrections;delete clean.patchCatalog;delete clean.accessLinks;delete clean.rehearsal;
 clean.players=clean.players.map(({account,photo,...p}:any)=>p);
 function rooms(list:any[]=[]){return list.map(({token,seats,...r})=>({...r,seats:(seats||[]).map(({sessionHash,...seat}:any)=>seat)}))}
 clean.rooms=rooms(clean.rooms);
 clean.stageTrash=clean.stageTrash?.map((t:any)=>({...t,rooms:rooms(t.rooms)}));
 clean.championships=clean.championships?.map((c:any)=>({...c,rooms:rooms(c.rooms),stageTrash:c.stageTrash?.map((t:any)=>({...t,rooms:rooms(t.rooms)}))}));
 return {version:2,exportedAt:new Date().toISOString(),purpose:'sharing',state:clean};
}
