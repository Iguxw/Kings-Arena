import type {Arena,Match} from './arena';
import {stageList} from './competition.ts';

export function seriesGame(match: Match | undefined, bestOf: number) {
  if (!match?.a || !match.b) return null;
  const number = Math.min(bestOf, match.scoreA + match.scoreB + 1);
  return { number, complete: !!match.winner };
}
export function scoreTeam(s:Arena,m:Match|undefined,side:'blue'|'red'){const id=side==='blue'?m?.draftBlue||m?.a:m?.draftRed||m?.b;const team=s.teams.find(t=>t.id===id);const seriesScore=id===m?.a?m?.scoreA||0:id===m?.b?m?.scoreB||0:0;const snapshot=id?s.broadcastStats?.[id]:undefined;const matches=stageList(s).flatMap(p=>p.matches).filter(m=>m.winner&&(m.a===id||m.b===id));return {team,seriesScore,wins:snapshot?.seriesWins??matches.filter(m=>m.winner===id).length,losses:snapshot?.seriesLosses??matches.filter(m=>m.winner!==id).length};}
