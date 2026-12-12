import type {CompositionGraphs} from './composition-statistics';

// Each lane has equal weight, regardless of its historical sample size.
export function matchupAverage(graph:Pick<CompositionGraphs,'complete'|'matchups'>){
 const roles=['TOP','JUNGLE','MID','ADC','SUPPORT'];
 const valid=roles.flatMap(role=>{const rows=graph.matchups.filter(row=>row.role===role);if(rows.length!==1)return [];const row=rows[0];return row.blue&&row.red&&Number.isSafeInteger(row.games)&&row.games>0&&row.rate!==null&&Number.isFinite(row.rate)&&row.rate>=0&&row.rate<=100?[row]:[]});
 const available=valid.length;
 if(!graph.complete||!available)return {rate:null,opponentRate:null,available};
 const rate=valid.reduce((sum,row)=>sum+row.rate!,0)/available;
 // Round only after averaging; keep the displayed sides complementary.
 const displayed=Math.round(rate*10)/10;
 return {rate:displayed,opponentRate:100-displayed,available};
}
