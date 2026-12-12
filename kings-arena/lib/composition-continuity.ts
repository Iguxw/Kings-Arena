import type {CompositionGraphs} from './composition-statistics.ts';
import {canonicalChampionId} from './champion-identity.ts';

type Row=CompositionGraphs['matchups'][number];
const usable=(r:Row)=>r.blue&&r.red&&Number.isSafeInteger(r.games)&&r.games>0&&typeof r.rate==='number'&&Number.isFinite(r.rate)&&r.rate>=0&&r.rate<=100;
// Keep only statistics for the exact same champion pair and lane. Never copy a previous draft's composition.
export function retainCompositionMatchups(previous:CompositionGraphs|undefined,incoming:CompositionGraphs|undefined){
 if(!previous||!incoming||!Array.isArray(previous.matchups)||!Array.isArray(incoming.matchups))return incoming;
 let retained=0;const matchups=incoming.matchups.map(row=>{if(usable(row)||!row.blue||!row.red)return row;const old=previous.matchups.find(p=>p.role===row.role&&usable(p)&&canonicalChampionId(p.blue!.id)===canonicalChampionId(row.blue!.id)&&canonicalChampionId(p.red!.id)===canonicalChampionId(row.red!.id));if(!old)return row;retained++;return {...old,blue:row.blue,red:row.red,preserved:true}});
 if(!retained)return incoming;
 return {...incoming,matchups,aggregates:{...incoming.aggregates,source:incoming.aggregates?.source||'https://op.gg/lol/champions',scope:'Cópia salva · fonte e período em cada confronto',available:matchups.filter(usable).length,total:matchups.filter(r=>r.blue&&r.red).length,stale:Math.max(incoming.aggregates?.stale||0,retained),historical:matchups.filter(r=>r.source==='LoLalytics'&&usable(r)).length,retained:matchups.filter(r=>r.preserved).length}};
}
