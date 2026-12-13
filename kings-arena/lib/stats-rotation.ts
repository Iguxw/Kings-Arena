import type {Arena,Match} from './arena';

export const statsRotationMs=15000;
export function statsRotationTeams(s:Pick<Arena,'teams'|'matches'|'activeMatch'>,teamId?:string,match?:Match){
 const teams=s.teams.filter(t=>!t.deleted),selected=teams.find(t=>t.id===teamId);
 if(selected)return [selected];
 const active=match||s.matches.find(m=>m.id===s.activeMatch);
 const pair=[...new Set([active?.a,active?.b].filter(Boolean))].flatMap(id=>{const t=teams.find(t=>t.id===id);return t?[t]:[]});
 return pair;
}
export function statsRotationIndex(elapsed:number,count:number){return count>1?Math.floor(Math.max(0,elapsed)/statsRotationMs)%count:0}
