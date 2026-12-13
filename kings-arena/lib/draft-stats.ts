import {sameChampion} from './champion-identity.ts';
import type {Arena} from './arena';
import {championStats} from './competition.ts';
export type DraftStats=ReturnType<typeof championStats>;
export function draftStats(s:Arena):DraftStats{return s.draftStats||championStats(s)}
export function pickNumbers(stats:DraftStats,id:string){const matching=stats.rows.filter(r=>sameChampion(r.id,id)),picks=matching.reduce((n,r)=>n+r.picks,0),wins=matching.reduce((n,r)=>n+r.wins,0);return {picks,wins,pickrate:stats.totalGames?100*picks/stats.totalGames:null,winrate:picks?100*wins/picks:null}}
export const percent=(n:number|null)=>n===null?'—':`${Math.round(n)}%`;
