import type {Arena, Match} from './arena';
import {sequence} from './arena.ts';
import {canonicalChampionId} from './champion-identity.ts';
import {isSkippedBan} from './draft-automation.ts';

export type DraftSeriesHistory = {matchId:string;games:{number:number;picks:string[];bans:string[]}[]};

export function draftSeriesHistory(state:Arena,match?:Match):DraftSeriesHistory|undefined {
 if(!match)return;
 const rooms=(state.rooms||[]).filter(room=>room.stageId===(state.activeStage||'main')&&room.matchId===match.id);
 const room=rooms.find(room=>!room.closed)||rooms.findLast(room=>room.games.length>0);
 if(room?.mode!=='fearless'||![3,5].includes(room.bestOf))return;

 const currentGame=match.scoreA+match.scoreB+(match.winner?0:1);
 const games=room.games.filter(game=>game.number<currentGame).slice(0,room.bestOf-1).map(game=>{
  const picks:string[]=[],bans:string[]=[];
  for(const [index,id] of game.draft.entries()){
   const step=sequence[index];
   if(step&&id&&!isSkippedBan(id))(step[0]==='pick'?picks:bans).push(canonicalChampionId(id));
  }
  return {number:game.number,picks,bans};
 });
 if(games.length)return {matchId:match.id,games};
}
