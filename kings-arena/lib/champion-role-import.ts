import {canonicalChampionId} from './champion-catalog.ts';
import type {Lane,RoleReference} from './champion-roles';
export const rolePaths={metadata:'/content-metadata.json',statistics:'/plugins/rcp-fe-lol-champion-statistics/global/default/rcp-fe-lol-champion-statistics.js',champions:'/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json'};
export const versionSource='https://ddragon.leagueoflegends.com/api/versions.json';
export function clientPatch(version:unknown){if(typeof version!=='string'||!/^\d{1,2}\.\d{1,2}(?:\.\d{1,12}(?:\+[-A-Za-z0-9.]+)?)?$/.test(version))throw Error('Patch do cliente inválido.');return version.split('.').slice(0,2).join('.')}
export function patchOrder(a:string,b:string){const x=a.split('.').map(Number),y=b.split('.').map(Number);return x[0]-y[0]||x[1]-y[1]}
const positions:Record<string,Lane>={TOP:'TOP',JUNGLE:'JUNGLE',MIDDLE:'MID',BOTTOM:'ADC',SUPPORT:'SUPPORT'};
export function parseClientRoles(text:string,summary:unknown,metadata:any,patch:string,updatedAt:string):RoleReference{
 if(clientPatch(metadata?.version)!==patch)throw Error('Dados de outro patch.');
 if(text.length>1000000||!Array.isArray(summary))throw Error('Catálogo de posições inválido.');
 // Extract only a static JSON literal. Never execute the downloaded plugin.
 const matches=[...text.matchAll(/\.exports\s*=\s*JSON\.parse\('([^'\\]*)'\)/g)];
 let rows:any;
 for(const match of matches){try{const value=JSON.parse(match[1]);if(value&&Object.keys(value).length===5&&Object.keys(positions).every(key=>value[key]&&typeof value[key]==='object'&&!Array.isArray(value[key]))){rows=value;break}}catch{}}
 if(!rows)throw Error('Formato de posições não reconhecido.');
 const keys=new Map<string,string>();
 for(const c of summary){if(c&&Number.isInteger(c.id)&&c.id>0&&typeof c.alias==='string'&&/^[A-Za-z0-9]{1,40}$/.test(c.alias))keys.set(String(c.id),canonicalChampionId(c.alias))}
 const rates:RoleReference['rates']=Object.create(null);
 for(const [position,lane] of Object.entries(positions)){
  const entries=Object.entries(rows[position]);if(entries.length<10||entries.length>1000)throw Error('Posições incompletas.');
  let total=0;
  for(const [key,n] of entries){if(!/^\d{1,7}$/.test(key)||typeof n!=='number'||!Number.isFinite(n)||n<0||n>1)throw Error('Frequência inválida.');total+=n;const id=keys.get(key);if(!id)throw Error('Campeão ausente do catálogo do patch.');if(n>0)(rates[id]||={})[lane]=Number((n*100).toFixed(5))}
  if(total<.5||total>1.5)throw Error('Frequência de rota incompleta.');
 }
 if(Object.keys(rates).length<100)throw Error('Catálogo incompleto.');
 return {patch,updatedAt:Number.isFinite(Date.parse(updatedAt))?new Date(updatedAt).toISOString():'',rates,source:`https://raw.communitydragon.org/${patch}${rolePaths.statistics}`,sourceName:'CommunityDragon · dados do cliente'};
}
export async function fetchClientRoles(fetcher:typeof fetch=fetch,onLatest?:(patch:string)=>void):Promise<RoleReference>{
 async function read(url:string,max:number){const r=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error('Fonte indisponível.');const text=await r.text();if(text.length>max)throw Error('Resposta muito grande.');return {text,modified:r.headers.get('last-modified')||''}}
 const versions=JSON.parse((await read(versionSource,50000)).text);if(!Array.isArray(versions)||!versions.length)throw Error('Lista de patches inválida.');
 const patch=clientPatch(versions[0]);onLatest?.(patch);
 const base=`https://raw.communitydragon.org/${patch}`;
 const [script,summary,metadata]=await Promise.all([read(base+rolePaths.statistics,1000000),read(base+rolePaths.champions,1000000),read(base+rolePaths.metadata,1000)]);
 return {...parseClientRoles(script.text,JSON.parse(summary.text),JSON.parse(metadata.text),patch,script.modified),latestPatch:patch,checkedAt:new Date().toISOString(),stale:false};
}
