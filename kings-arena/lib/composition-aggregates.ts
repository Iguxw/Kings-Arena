import {canonicalChampionId} from './champion-identity.ts';
import type {CompositionGraphs} from './composition-statistics.ts';
import {readOpggGraphs,refreshOpggGraphs,opggLoadState} from './opgg-aggregates.ts';
import {fetchHistoricalMatchup,historicalPeriods,validHistoricalMatchup,type HistoricalMatchup} from './historical-matchups.ts';

type Matchup=CompositionGraphs['matchups'][number];
type Row={id:string;data:string|null;retry_at:number;lease_until:number;error:string};
const key=(r:Matchup,reverse=false)=>`${r.role}:${canonicalChampionId((reverse?r.red:r.blue)!.id)}:${canonicalChampionId((reverse?r.blue:r.red)!.id)}`;
const initialized=new WeakSet<object>();
async function initialize(db:any){
  if(initialized.has(db))return;
  await db.prepare("CREATE TABLE IF NOT EXISTS composition_historical_matchups(id TEXT PRIMARY KEY,data TEXT,retry_at INTEGER NOT NULL DEFAULT 0,lease_until INTEGER NOT NULL DEFAULT 0,error TEXT NOT NULL DEFAULT '')").run();
  initialized.add(db);
}
async function readRows(db:any,graph:CompositionGraphs){await initialize(db);const keys=[...new Set(graph.matchups.filter(r=>r.blue&&r.red).flatMap(r=>[key(r),key(r,true)]))];if(!keys.length)return new Map<string,Row>();const rows=await db.prepare(`SELECT * FROM composition_historical_matchups WHERE id IN (${keys.map(()=>'?').join(',')})`).bind(...keys).all();return new Map<string,Row>((rows.results||[]).map((r:Row)=>[r.id,r]))}
function saved(row:Row|undefined,r:Matchup,reverse=false):HistoricalMatchup|null{try{const d=JSON.parse(row?.data||'null');return validHistoricalMatchup(d,(reverse?r.red:r.blue)!.id,(reverse?r.blue:r.red)!.id,r.role)?d:null}catch{return null}}
export function applyHistoricalMatchups(graph:CompositionGraphs,rows:Map<string,Row>):CompositionGraphs{
 let historical=0,stale=graph.aggregates?.stale||0;const matchups=graph.matchups.map(r=>{
  if(r.games||!r.blue||!r.red)return r;
  for(const reverse of [false,true]){const d=saved(rows.get(key(r,reverse)),r,reverse);if(!d)continue;historical++;if(Date.now()-d.fetchedAt>=21600000)stale++;
   // The provider publishes a rounded winrate, not integer victory counts. Preserve it as published.
   return {...r,wins:null,losses:null,rate:reverse?100-d.rate:d.rate,games:d.games,low:null,high:null,source:d.source,preserved:Date.now()-d.fetchedAt>=21600000,scope:d.scope,asOf:d.fetchedAt,dataPeriod:d.period==='30'?'Últimos 30 dias':`Patch ${d.period}`,sourceUrl:d.sourceUrl};
  }return r;
 });
 return {...graph,matchups,aggregates:{available:matchups.filter(r=>r.blue&&r.red&&r.games>0&&r.rate!==null).length,total:matchups.filter(r=>r.blue&&r.red).length,stale,source:'https://op.gg/lol/champions',scope:historical?'Patch atual + histórico · fonte e período em cada confronto':graph.aggregates?.scope||'Confrontos históricos disponíveis',historical,retained:matchups.filter(r=>r.preserved).length}};
}
export async function readCompositionGraphs(db:any,graph:CompositionGraphs){
 const [opgg,history]=await Promise.allSettled([readOpggGraphs(db,graph,true),readRows(db,graph)]);
 if(opgg.status==='rejected'&&history.status==='rejected'&&!graph.matchups.some(r=>r.games>0))throw Error('Estatísticas temporariamente indisponíveis.');
 return applyHistoricalMatchups(opgg.status==='fulfilled'?opgg.value:graph,history.status==='fulfilled'?history.value:new Map());
}
async function refreshHistoricalGraphs(db:any,graph:CompositionGraphs,fetcher:typeof fetch){
 const deadline=Date.now()+23000;
 const boundedFetch:typeof fetch=(url,options)=>{const remaining=deadline-Date.now();if(remaining<=0)throw Error('Tempo de preparação esgotado.');return fetcher(url,{...options,signal:options?.signal?AbortSignal.any([options.signal,AbortSignal.timeout(remaining)]):AbortSignal.timeout(remaining)})};
 const current=await readOpggGraphs(db,graph,true).catch(()=>graph),rows=await readRows(db,graph),pairs=current.matchups.filter(r=>r.blue&&r.red&&!r.games);let cursor=0;
 await Promise.all(Array.from({length:Math.min(2,pairs.length)},async()=>{while(cursor<pairs.length){const r=pairs[cursor++],now=Date.now(),id=key(r),existing=saved(rows.get(id),r)||saved(rows.get(key(r,true)),r,true);if(existing&&now-existing.fetchedAt<21600000)continue;
  if(Date.now()>=deadline)break;
  const latest=await readOpggGraphs(db,graph,true).catch(()=>graph);if(latest.matchups.some(row=>row.role===r.role&&row.games>0))continue;
  const acquired=await db.prepare("INSERT INTO composition_historical_matchups(id,data,retry_at,lease_until,error) VALUES (?,NULL,0,?,'') ON CONFLICT(id) DO UPDATE SET lease_until=excluded.lease_until WHERE composition_historical_matchups.lease_until<=? AND composition_historical_matchups.retry_at<=? AND (CASE WHEN json_valid(composition_historical_matchups.data) THEN COALESCE(json_extract(composition_historical_matchups.data,'$.fetchedAt'),0) ELSE 0 END)<=? RETURNING id").bind(id,now+30000,now,now,now-21600000).first();if(!acquired)continue;
  try{let data:HistoricalMatchup|null=null,last:unknown;for(const period of historicalPeriods(graph.patch)){try{data=await fetchHistoricalMatchup(r.blue!.id,r.red!.id,r.role,period,fetcher);break}catch(e){last=e;if(!(e instanceof Error)||!e.message.startsWith('Sem amostra histórica'))throw e}}if(!data)throw last||Error('Sem histórico disponível.');await db.prepare("UPDATE composition_historical_matchups SET data=?,retry_at=0,lease_until=0,error='' WHERE id=? AND lease_until=?").bind(JSON.stringify(data),id,now+30000).run()}
  catch(e){const error=e instanceof Error?e.message:'Histórico temporariamente indisponível.',retry=typeof (e as any)?.retryAfter==='number'?(e as any).retryAfter:3600;await db.prepare('UPDATE composition_historical_matchups SET retry_at=?,lease_until=0,error=? WHERE id=? AND lease_until=?').bind(Date.now()+retry*1000,error.slice(0,180),id,now+30000).run()}
 }}));
}
export async function refreshCompositionGraphs(db:any,graph:CompositionGraphs,fetcher:typeof fetch=fetch){await Promise.allSettled([refreshOpggGraphs(db,graph,fetcher),refreshHistoricalGraphs(db,graph,fetcher)]);return readCompositionGraphs(db,graph)}
export async function cachedCompositionGraphs(db:any,graph:CompositionGraphs,defer:(p:Promise<unknown>)=>void){const result=await readCompositionGraphs(db,graph);if(graph.matchups.some(r=>r.blue&&r.red))defer(refreshCompositionGraphs(db,graph).catch(()=>{}));return result}
export async function compositionLoadState(db:any,graph:CompositionGraphs){const [state,rows,result]=await Promise.all([opggLoadState(db,graph).catch(()=>({patch:graph.patch,complete:graph.complete,total:graph.matchups.filter(r=>r.blue&&r.red).length,pending:0,retryAt:0,error:'OP.GG temporariamente indisponível.'})),readRows(db,graph).catch(()=>new Map<string,Row>()),readCompositionGraphs(db,graph)]),now=Date.now();return {...state,ready:graph.complete&&result.aggregates!.available===5,available:result.aggregates!.available,stale:result.aggregates!.stale,historical:result.aggregates!.historical||0,retained:result.aggregates!.retained||0,scope:result.aggregates!.scope,pending:state.pending+[...rows.values()].filter(r=>r.lease_until>now).length,error:result.aggregates!.available===result.aggregates!.total?'':state.error,missing:result.matchups.filter(r=>r.blue&&r.red&&!r.games).map(r=>({role:r.role,blue:r.blue!.name,red:r.red!.name,reason:rows.get(key(r))?.error||'Buscando na mesma rota: patch atual, últimos 30 dias e patches anteriores.'})),updatedAt:Math.max(0,...result.matchups.map(r=>r.asOf||0))||null}}
