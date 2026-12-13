// Copyright (c) 2026 Igor Santos Barros and Pedro Gustavo de Sousa Beckman.
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// See LICENSE and NOTICE in the repository root.
import type {Stage} from './competition';
import {groupMatches,groupStandings} from './championships.ts';
export function pointsSettings(value:any,count:number){const winPoints=value.winPoints??1,lossPoints=value.lossPoints??0,qualifierCount=value.qualifierCount??(count>=4?4:2);if(!Number.isInteger(winPoints)||winPoints<1||winPoints>10||!Number.isInteger(lossPoints)||lossPoints<0||lossPoints>=winPoints)throw Error('Vitória deve valer de 1 a 10 pontos; derrota deve valer menos que vitória.');if(![2,4,8,16].includes(qualifierCount)||qualifierCount>count)throw Error('Escolha 2, 4, 8 ou 16 classificados, sem exceder os participantes.');return {winPoints,lossPoints,qualifierCount};}
export function pointsSchedule(ids:string[]){const result=groupMatches(ids,1);result.groups[0].name='Classificação geral';for(const m of result.matches)m.label=`Fase de pontos · Rodada ${m.round+1}`;return result;}
export function pointsTieGroups(stage:Stage){const rows=(groupStandings(stage)[0]?.rows||[]).map(r=>({...r,points:r.wins*(stage.winPoints??1)+r.losses*(stage.lossPoints??0)}));return [...new Set(rows.map(r=>r.points))].map(points=>rows.filter(r=>r.points===points).map(r=>r.id)).filter(ids=>ids.length>1)}
export function pointsTable(stage:Stage){const groups=pointsTieGroups(stage);const decision=(a:any,b:any)=>{if(!a||!b||!groups.some(g=>g.length===2&&g.includes(a.id)&&g.includes(b.id)))return 0;const game=stage.matches.find(m=>m.pointsTiebreaker&&m.winner&&[m.a,m.b].includes(a.id)&&[m.a,m.b].includes(b.id));return game?game.winner===a.id?-1:1:0};const rows=(groupStandings(stage)[0]?.rows||[]).map(r=>({...r,points:r.wins*(stage.winPoints??1)+r.losses*(stage.lossPoints??0)})).sort((a,b)=>b.points-a.points||decision(a,b)||b.wins-a.wins||b.difference-a.difference||b.gameWins-a.gameWins);const places=stage.qualifierCount??Math.min(4,rows.length);const tied=(a:any,b:any)=>a&&b&&!decision(a,b)&&a.points===b.points&&a.wins===b.wins&&a.difference===b.difference&&a.gameWins===b.gameWins;const cutoff=rows[places-1];const cutoffTie=places<rows.length&&!!tied(cutoff,rows[places]);return {rows,places,complete:stage.matches.length>0&&stage.matches.every(m=>m.winner),cutoffTie,required:cutoffTie?rows.slice(0,rows.findIndex(r=>tied(r,cutoff))).map(r=>r.id):rows.slice(0,places).map(r=>r.id),tiedIds:cutoffTie?rows.filter(r=>tied(r,cutoff)).map(r=>r.id):[]};}
export function qualificationSeeds(ids:string[]){if(![2,4,8,16].includes(ids.length))throw Error('Número de classificados inválido.');let order=[1,2];for(let size=4;size<=ids.length;size*=2)order=order.flatMap(n=>[n,size+1-n]);return order.map(n=>ids[n-1]);}
export function qualificationPositions(stage:Stage,table=pointsTable(stage)){
 const unresolved=pointsTieGroups(stage).filter(ids=>ids.length!==2||!stage.matches.some(m=>m.pointsTiebreaker&&m.winner&&ids.includes(m.a!)&&ids.includes(m.b!)));
 return table.rows.slice(0,table.places).map(row=>{
  const group=unresolved.find(ids=>ids.includes(row.id));
  return {id:row.id,options:group?table.rows.filter(r=>group.includes(r.id)).map(r=>r.id):[row.id]};
 });
}

export function selectQualifiers(stage:Stage,chosen?:string[],confirmTie=false){
 const table=pointsTable(stage);
 if(!table.complete)throw Error('Conclua todos os confrontos da fase de pontos antes de classificar.');
 if(table.cutoffTie&&!confirmTie)throw Error('Há empate na última vaga. Confirme os classificados após resolver o desempate.');
 const positions=qualificationPositions(stage,table);
 if(!confirmTie)return positions.map(row=>row.id);
 if(!Array.isArray(chosen)||chosen.length!==positions.length||new Set(chosen).size!==positions.length||
    positions.some((position,index)=>!position.options.includes(chosen[index])))
  throw Error('Mantenha os classificados em suas posições e ordene apenas os times empatados, sem repetir equipes.');
 return [...chosen];
}

export function pointsDisplayRows(stage:Stage,rows=pointsTable(stage).rows){
 const order=stage.qualifiedTeamIds||[];
 if(!order.length)return rows;
 const byId=new Map(rows.map(row=>[row.id,row]));
 return [...order.flatMap(id=>byId.has(id)?[byId.get(id)!]:[]),...rows.filter(row=>!order.includes(row.id))];
}

export function pagePlayoffRows([first,second,third,fourth]:string[],bestOf:number){
 return [
  {id:'page-qualifier',label:'Classificatória à final',bestOf,sourceA:'team:'+first,sourceB:'team:'+second},
  {id:'page-elimination',label:'Eliminatória',bestOf,sourceA:'team:'+third,sourceB:'team:'+fourth},
  {id:'page-semifinal',label:'Semifinal',bestOf,sourceA:'loser:page-qualifier',sourceB:'winner:page-elimination'},
  {id:'page-final',label:'Grande final',bestOf,sourceA:'winner:page-qualifier',sourceB:'winner:page-semifinal'},
 ];
}
