import {canonicalChampionId} from './champion-identity.ts';
import {championKeys,roleSnapshot,roleSource} from './champion-role-snapshot.ts';
export const lanes=['TOP','JUNGLE','MID','ADC','SUPPORT'] as const;
export type Lane=typeof lanes[number];
export const laneNames:Record<Lane,string>={TOP:'Top',JUNGLE:'Jungle',MID:'Mid',ADC:'ADC',SUPPORT:'Suporte'};
export type RoleReference={patch:string;updatedAt:string;rates:Record<string,Partial<Record<Lane,number>>>;source?:string;sourceName?:string;latestPatch?:string;checkedAt?:string;stale?:boolean};
export function validRoleReference(value:any):value is RoleReference{return !!value&&/^\d{1,2}\.\d{1,2}$/.test(value.patch)&&typeof value.updatedAt==='string'&&!!value.rates&&typeof value.rates==='object'&&!Array.isArray(value.rates)&&Object.keys(value.rates).length>=100&&Object.entries(value.rates).every(([id,row])=>/^[A-Za-z0-9]{1,40}$/.test(id)&&!!row&&typeof row==='object'&&!Array.isArray(row)&&Object.entries(row).every(([lane,n])=>lanes.includes(lane as Lane)&&typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=100))&&(!value.source||/^https:\/\/raw\.communitydragon\.org\/\d{1,2}\.\d{1,2}\/plugins\/rcp-fe-lol-champion-statistics\/global\/default\/rcp-fe-lol-champion-statistics\.js$/.test(value.source))}
const sourceLanes={TOP:'TOP',JUNGLE:'JUNGLE',MIDDLE:'MID',BOTTOM:'ADC',UTILITY:'SUPPORT'} as const;
export function parseRoleReference(value:any,updatedAt:string):RoleReference{
 if(!value||!/^\d{1,2}\.\d{1,2}$/.test(value.patch)||!value.data||typeof value.data!=='object')throw Error('Referência de rotas inválida.');
 const rates:RoleReference['rates']={};
 for(const [key,row] of Object.entries(value.data)){const rawId=championKeys[key],id=rawId?canonicalChampionId(rawId):rawId;if(!id||!row||typeof row!=='object')continue;const out:Partial<Record<Lane,number>>={};for(const [source,lane] of Object.entries(sourceLanes)){const n=(row as any)[source]?.playRate;if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>100)throw Error('Frequência inválida.');if(n>0)out[lane]=n}rates[id]=out}
 if(Object.keys(rates).length<100)throw Error('Referência de rotas incompleta.');
 return {patch:value.patch,updatedAt:Number.isFinite(Date.parse(updatedAt))?new Date(updatedAt).toISOString():'',rates};
}
export const bundledRoleReference:RoleReference={...parseRoleReference(roleSnapshot,roleSnapshot.updatedAt||''),source:roleSource,sourceName:'CommunityDragon · dados do cliente'};
// Requested alternate use; no fabricated popularity is assigned to it.
const alternatives:Record<string,Lane[]>={Morgana:['JUNGLE']};
export function championLanes(id:string,reference=bundledRoleReference,extra?:readonly Lane[]){const canonical=canonicalChampionId(id);const rates=reference.rates[canonical]||{};return lanes.filter(lane=>(rates[lane]||0)>0||alternatives[canonical]?.includes(lane)||extra?.includes(lane));}
export function championsInLane<T extends {id:string;name:string;roles?:Lane[]}>(catalog:T[],lane:Lane|'all',reference=bundledRoleReference){return catalog.filter(c=>lane==='all'||championLanes(c.id,reference,c.roles).includes(lane)).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR',{sensitivity:'base',numeric:true})||a.id.localeCompare(b.id));}
