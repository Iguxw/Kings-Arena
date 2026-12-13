import {canonicalChampionId,normalizedChampionCatalog} from './champion-catalog.ts';
import type {Arena} from './arena';
import {championSnapshot} from './champion-snapshot.ts';
const bundled=new Set<string>(championSnapshot);
let cache:{time:number;ids:Set<string>}|undefined,pending:Promise<void>|undefined;
export async function validateChampion(s:Arena,id:any){
 if(typeof id!=='string'||!/^[A-Za-z0-9]{1,40}$/.test(id))throw Error('Campeão inválido.');
 const custom=normalizedChampionCatalog(s.champions)[canonicalChampionId(id)];if(custom){if(!custom.enabled)throw Error('Campeão desabilitado pelo organizador.');return}
 // Existing champions do not depend on a live network request during the draft.
 if(bundled.has(canonicalChampionId(id))||cache?.ids.has(canonicalChampionId(id)))return;
 if(!cache||Date.now()-cache.time>600000){
  pending=pending|| (async()=>{const v=await fetch('https://ddragon.leagueoflegends.com/api/versions.json',{signal:AbortSignal.timeout(10000)});if(!v.ok)throw Error();const versions=await v.json() as string[];if(!Array.isArray(versions)||!/^\d+\.\d+\.\d+$/.test(versions[0]||''))throw Error();const r=await fetch(`https://ddragon.leagueoflegends.com/cdn/${versions[0]}/data/pt_BR/champion.json`,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const data=await r.json() as any;if(!data.data||typeof data.data!=='object')throw Error();cache={time:Date.now(),ids:new Set(Object.keys(data.data))}})().finally(()=>{pending=undefined});
  try{await pending}catch{throw Error('Catálogo Riot indisponível. Para um campeão recém-lançado, cadastre o ID oficial na aba Campeões. Os demais continuam disponíveis.')}
 }
 if(!cache?.ids.has(canonicalChampionId(id)))throw Error('Campeão não encontrado no catálogo.');
}
