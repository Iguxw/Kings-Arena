import type {Arena} from './arena';
import {stageList} from './competition.ts';
import {flowRows,propagateFlow} from './flow.ts';
export function correctResult(s:Arena,c:any){
 const m=s.matches.find(m=>m.id===c.matchId);if(!m?.winner||!m.a||!m.b)throw Error('Selecione uma série encerrada.');
 if(typeof c.reason!=='string'||c.reason.trim().length<8||c.reason.length>300)throw Error('Explique o motivo da correção (8 a 300 caracteres).');
 const stageId=s.activeStage||'main',phases=stageList(s),phase=phases.find(p=>p.id===stageId);
 if(phase?.qualifiedTo)throw Error('A fase já enviou classificados. A correção exige resolver primeiro a fase seguinte.');
 const rows=flowRows(s.matches),affected=new Set([m.id]);let changed=true;
 while(changed&&!m.groupId){changed=false;for(const row of rows)if(!affected.has(row.id)&&[row.sourceA,row.sourceB].some(v=>!v.startsWith('team:')&&affected.has(v.split(':')[1]))){affected.add(row.id);changed=true}}
 for(const other of s.matches)if(other.id!==m.id&&affected.has(other.id)&&(other.winner||other.startedAt||other.draft.length||s.rooms?.some(r=>r.stageId===stageId&&r.matchId===other.id&&(!r.closed||r.games.length))))throw Error('Uma partida dependente já possui sala ou histórico. A correção foi bloqueada para preservar o campeonato.');
 const rooms=(s.rooms||[]).filter(r=>r.stageId===stageId&&r.matchId===m.id&&r.games.length),latest=rooms.at(-1),win=Math.ceil((m.bestOf||s.bestOf)/2);
 let a=c.scoreA,b=c.scoreB;
 if(latest){
  const index=latest.games.findIndex(g=>g.number===c.gameNumber);if(index<0||![m.a,m.b].includes(c.winner))throw Error('Escolha o jogo e o vencedor correto.');
  const games=structuredClone(latest.games);games[index].winner=c.winner;a=0;b=0;
  for(let i=0;i<games.length;i++){const g=games[i];g.winner===m.a?a++:b++;if(Math.max(a,b)===win&&i!==games.length-1)throw Error('Esta correção encerraria a série antes de um jogo já registrado.');}
  if(Math.max(a,b)!==win)throw Error('A correção deixaria a série incompleta. Preserve o histórico e resolva o resultado com a organização.');
  const game=latest.games[index];for(const room of rooms)for(const g of room.games)if(game.id?g.id===game.id:g.number===game.number&&g.finishedAt===game.finishedAt)g.winner=c.winner;
 }
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>win||b>win||((a===win)===(b===win)))throw Error(`O vencedor precisa ter ${win} vitória(s).`);
 m.scoreA=a;m.scoreB=b;m.winner=a>b?m.a:m.b;
 if(!m.groupId){if(s.matches.some(x=>x.flowA||x.flowB))propagateFlow(s.matches);else for(const x of [...s.matches].sort((a,b)=>a.round-b.round)){if(x.round===0)continue;const prev=s.matches.filter(p=>p.round===x.round-1);x.a=prev.find(p=>p.slot===x.slot*2)?.winner||null;x.b=prev.find(p=>p.slot===x.slot*2+1)?.winner||null}}
 return s;
}
