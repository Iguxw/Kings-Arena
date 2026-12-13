import {canonicalChampionId} from './champion-identity.ts';
import {opggChampionIds} from './opgg-champions.ts';
import {lanes,type Lane} from './champion-roles.ts';
import {statisticsPatch} from './composition-statistics.ts';

const positions:Record<Lane,string>={TOP:'top',JUNGLE:'jungle',MID:'middle',ADC:'bottom',SUPPORT:'support'};
const numeric=(id:string)=>(opggChampionIds as Record<string,number>)[canonicalChampionId(id)];
const slug=(id:string)=>canonicalChampionId(id)==='MonkeyKing'?'wukong':canonicalChampionId(id).toLowerCase();
export type HistoricalMatchup={blue:string;red:string;role:Lane;period:string;catalogPatch:string;rate:number;games:number;source:'LoLalytics';scope:string;sourceUrl:string;fetchedAt:number};
export class HistoricalError extends Error{retryAfter:number;constructor(message='Histórico de confrontos temporariamente indisponível.',retryAfter=3600){super(message);this.retryAfter=retryAfter}}
export function historicalUrl(blue:string,red:string,role:Lane,period:string){
 if(!numeric(blue)||!numeric(red)||!lanes.includes(role)||!(period==='30'||/^\d{1,2}\.\d{1,2}$/.test(period)))throw new HistoricalError('Confronto histórico inválido.');
 const u=new URL(`https://lolalytics.com/lol/${slug(blue)}/vs/${slug(red)}/build/`);u.search=new URLSearchParams({lane:positions[role],tier:'all',vslane:positions[role],patch:period}).toString();return u.href;
}
export function historicalPeriods(patch:string){const p=statisticsPatch(patch).split('.').map(Number);if(p.length!==2||p.some(n=>!Number.isInteger(n)||n<1))return ['30'];const out=['30'];let [year,version]=p;for(let i=0;i<2;i++){if(--version===0){year--;version=24}out.push(`${year}.${version}`)}return out}

// Read only plain JSON references needed for identity and published statistics. Never execute page scripts.
export function parseHistoricalMatchup(html:string,blue:string,red:string,role:Lane,period:string,now=Date.now()):HistoricalMatchup{
 const url=historicalUrl(blue,red,role,period),raw=/<script\b[^>]*type=["']qwik\/json["'][^>]*>([\s\S]*?)<\/script>/i.exec(html)?.[1];if(!raw)throw new HistoricalError('A fonte histórica não retornou estatísticas verificáveis.');
 let q:any;try{q=JSON.parse(raw)}catch{throw new HistoricalError('Resposta histórica inválida.')}
 const objects=q?.objs;if(!Array.isArray(objects)||objects.length>40000)throw new HistoricalError('Resposta histórica inválida.');
 const value=(ref:any)=>typeof ref==='string'&&/^[0-9a-z]{1,5}$/.test(ref)?objects[parseInt(ref,36)]:undefined;
 const resolve=(o:any)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,value(v)]));
 const navs=objects.filter((o:any)=>o&&typeof o==='object'&&!Array.isArray(o)&&'path' in o&&'cid' in o&&'vsCid' in o&&'currentPatch' in o).map(resolve);
 const headers=objects.filter((o:any)=>o&&typeof o==='object'&&!Array.isArray(o)&&'cid' in o&&'vs' in o&&'queue' in o&&'wr' in o&&'n' in o&&'vsLane' in o).map(resolve);
 const nav=navs.find((o:any)=>o.cid===numeric(blue)&&o.vsCid===numeric(red)&&o.path===new URL(url).pathname&&o.lane===positions[role]&&o.vsLane===positions[role]&&String(o.patch)===period&&o.mode==='ranked'&&o.tier==='all'&&o.region==='all'&&o.status===200);
 const h=headers.find((o:any)=>o.cid===numeric(blue)&&o.vs===numeric(red)&&o.queue===420&&o.lane===positions[role]&&o.vsLane===positions[role]&&String(o.patch)===period);
 if(!nav||!h||!/^\d{1,2}\.\d{1,2}$/.test(String(nav.currentPatch))||!Number.isSafeInteger(h.n)||h.n<=0||h.n>100000000||typeof h.wr!=='number'||!Number.isFinite(h.wr)||h.wr<0||h.wr>100)throw new HistoricalError('Sem amostra histórica confirmada para estes dois campeões nesta rota.');
 return {blue:canonicalChampionId(blue),red:canonicalChampionId(red),role,period,catalogPatch:statisticsPatch(String(nav.currentPatch)),rate:h.wr,games:h.n,source:'LoLalytics',scope:'Solo/Duo · todas as regiões e elos',sourceUrl:url,fetchedAt:now};
}
export function validHistoricalMatchup(data:any,blue:string,red:string,role:Lane):data is HistoricalMatchup{
 try{return !!data&&data.blue===canonicalChampionId(blue)&&data.red===canonicalChampionId(red)&&data.role===role&&data.source==='LoLalytics'&&data.scope==='Solo/Duo · todas as regiões e elos'&&data.sourceUrl===historicalUrl(blue,red,role,data.period)&&/^\d{1,2}\.\d{1,2}$/.test(data.catalogPatch)&&typeof data.rate==='number'&&Number.isFinite(data.rate)&&data.rate>=0&&data.rate<=100&&Number.isSafeInteger(data.games)&&data.games>0&&data.games<=100000000&&Number.isFinite(data.fetchedAt)&&data.fetchedAt>0&&data.fetchedAt<=Date.now()+60000}catch{return false}
}
export async function fetchHistoricalMatchup(blue:string,red:string,role:Lane,period:string,fetcher:typeof fetch=fetch){
 const url=historicalUrl(blue,red,role,period);let r:Response;try{r=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(7000)})}catch{throw new HistoricalError()}
 if(!r.ok)throw new HistoricalError(r.status===429?'A fonte histórica pediu uma pausa.':'A fonte histórica está indisponível.',r.status===429?Math.min(3600,Math.max(60,Number(r.headers.get('Retry-After'))||300)):3600);
 const reader=r.body?.getReader();if(!reader)throw new HistoricalError();const chunks:Uint8Array[]=[];let size=0;while(true){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;if(size>2000000){await reader.cancel();throw new HistoricalError('Resposta histórica excedeu o limite.')}chunks.push(next.value)}const bytes=new Uint8Array(size);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length}return parseHistoricalMatchup(new TextDecoder().decode(bytes),blue,red,role,period);
}
