import {scoutingSnapshot} from './composition-scouting-snapshot.ts';
export type Guidance={ally:string[];enemy:string[]};
export type Scouting={version:string;champions:Record<string,Guidance>};
const memory=new Map<string,Guidance>(),pending=new Map<string,Promise<void>>(),attempted=new Map<string,number>();
export function validGuidance(value:any):value is Guidance{return !!value&&['ally','enemy'].every(k=>Array.isArray(value[k])&&value[k].length<=12&&value[k].every((t:any)=>typeof t==='string'&&t.length<=3000))}
export function scoutingFor(version:string):Scouting{return {version,champions:version===scoutingSnapshot.version?{...scoutingSnapshot.champions}:Object.fromEntries([...memory].filter(([k])=>k.startsWith(version+':')).map(([k,v])=>[k.slice(version.length+1),v]))}}
export function shortGuidance(tips:string[]|undefined){const text=(tips?.find(t=>t.trim())||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();if(!text)return '';const words=text.split(' ');return words.length>23?words.slice(0,23).join(' ')+'…':text}
// Refresh only the selected draft, outside the response path. No Riot key is used.
export function cachedScouting(version:string,ids:string[],defer:(task:Promise<unknown>)=>void,fetcher:typeof fetch=fetch):Scouting{
 if(!/^\d+\.\d+\.\d+$/.test(version))return {version:'',champions:{}};
 const result=scoutingFor(version);for(const id of [...new Set(ids)].slice(0,10)){if(!/^[A-Za-z0-9]{1,40}$/.test(id)||result.champions[id])continue;const key=version+':'+id;if(pending.has(key)||Date.now()-(attempted.get(key)||0)<600000)continue;attempted.set(key,Date.now());const task=(async()=>{try{const r=await fetcher(`https://ddragon.leagueoflegends.com/cdn/${version}/data/pt_BR/champion/${id}.json`,{redirect:'manual',signal:AbortSignal.timeout(4000)});if(!r.ok)return;const text=await r.text();if(text.length>500000)return;const c=JSON.parse(text)?.data?.[id],guidance={ally:c?.allytips,enemy:c?.enemytips};if(validGuidance(guidance))memory.set(key,guidance)}catch{}finally{pending.delete(key)}})();pending.set(key,task);defer(task)}return result;
}
