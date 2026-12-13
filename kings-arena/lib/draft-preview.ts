import {canonicalChampionId,sameChampion} from './champion-identity.ts';
import type {Arena,Match} from './arena';
import {sequence} from './arena.ts';
import {assertTimer} from './draft-timer.ts';
export type DraftPreview={champion:string;index:number;teamId:string;at:number};
export function setDraftPreview(m:Match,c:any,teamId:string,locked:string[]=[],now=Date.now()){
 if(m.winner||!m.a||!m.b||m.draft.length>=sequence.length)throw Error('Draft indisponível para prévia.');
 if(!Number.isInteger(c.index)||c.index!==m.draft.length)throw Error('A vez do draft mudou. Escolha novamente.');
 assertTimer(m.timer,now);
 if(typeof c.champion!=='string'||!/^[A-Za-z0-9]{1,40}$/.test(c.champion)||m.draft.some(id=>sameChampion(id,c.champion))||locked.some(id=>sameChampion(id,c.champion)))throw Error('Campeão indisponível para prévia.');
 m.preview={champion:canonicalChampionId(c.champion),index:c.index,teamId,at:now};
}
export function visiblePreview(m:Match|undefined,now=Date.now()){
 const p=m?.preview;if(!p||!m||m.winner||m.timer?.paused||p.index!==m.draft.length||p.index>=sequence.length||now-p.at>150000||m.timer?.deadline&&m.timer.deadline<=now)return null;
 const expected=sequence[p.index][1]==='a'?m.draftBlue||m.a:m.draftRed||m.b;
 return p.teamId===expected&&!m.draft.some(id=>sameChampion(id,p.champion))?p:null;
}
export function clearPreview(m?:Match){if(m)delete m.preview}
export function previewMatch(s:Arena,matchId:string,c:any){const m=s.matches.find(m=>m.id===matchId);if(!m)throw Error('Partida não encontrada.');if(s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m.id))throw Error('A prévia desta série é controlada pelos capitães.');const side=sequence[m.draft.length]?.[1];setDraftPreview(m,c,side==='a'?m.draftBlue||m.a!:m.draftRed||m.b!);return s}
export function appendedDraftAction(before:{key:string;draft:string[]},after:{key:string;draft:string[]}){
 if(before.key!==after.key||after.draft.length<=before.draft.length||!before.draft.every((id,i)=>after.draft[i]===id)||after.draft.length>sequence.length)return null;
 const index=after.draft.length-1;return{champion:after.draft[index],index,kind:sequence[index][0],side:sequence[index][1]};
}
