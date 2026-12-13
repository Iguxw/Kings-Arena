import type {Arena,Match} from './arena';
import {scheduledTarget} from './countdown.ts';

export function normalizeMatchTime(value:unknown){
 if(value==='')return '';
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)||!Number.isFinite(Date.parse(value)))throw Error('Data e hora inválidas. Use os campos da agenda.');
 const iso=new Date(value).toISOString();if(value!==iso&&value!==iso.replace('.000Z','Z'))throw Error('Data ou hora inexistente.');return iso;
}
// Match planning may include past dates; countdown configuration has its own future-date rule.
export function matchTimeFromCalendar(value:string){return scheduledTarget(value,-Infinity)}
export function matchTimeLabel(value:string|undefined){return value&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleString('pt-BR',{timeZone:'America/Fortaleza',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'Sem data definida'}
const timestamp=(m:Match)=>m.scheduledAt&&Number.isFinite(Date.parse(m.scheduledAt))?Date.parse(m.scheduledAt):Infinity;
export function scheduledMatches(matches:Match[]){return matches.map((match,index)=>({match,index})).sort((a,b)=>{const x=timestamp(a.match),y=timestamp(b.match);return x===y?a.index-b.index:x<y?-1:1}).map(row=>row.match)}
export function matchUnderway(s:Arena,m:Match|undefined){return !!m&&!m.winner&&!!(m.startedAt||m.draft.length||m.scoreA||m.scoreB||s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m.id&&(r.phase==='drafting'||r.phase==='result'||r.games.length)))}
export function nextScheduledMatch(s:Arena){
 const pending=scheduledMatches(s.matches.filter(m=>m.a&&m.b&&!m.winner)),active=s.matches.find(m=>m.id===s.activeMatch),hasAgenda=pending.some(m=>Number.isFinite(timestamp(m)));
 // An unstarted default active match is still eligible to be the next scheduled game.
 if(matchUnderway(s,active))return pending.find(m=>m.id!==s.activeMatch);
 if(hasAgenda)return pending[0];
 return pending.find(m=>m.id!==s.activeMatch)||pending[0];
}
export function setMatchSchedules(s:Arena,c:any){
 const stage=typeof c.stageId==='string'?c.stageId:s.activeStage||'main',matches=stage===(s.activeStage||'main')?s.matches:s.stages?.find(p=>p.id===stage)?.matches;
 if(!matches)throw Error('Fase não encontrada.');if(!Array.isArray(c.entries)||!c.entries.length||c.entries.length>256)throw Error('Informe os horários dos confrontos.');
 const seen=new Set<string>(),updates=c.entries.map((e:any)=>{if(!e||typeof e.matchId!=='string'||seen.has(e.matchId)||!matches.some(m=>m.id===e.matchId))throw Error('Confronto inválido ou repetido nesta fase.');seen.add(e.matchId);return {id:e.matchId,time:normalizeMatchTime(e.scheduledAt)}});
 for(const update of updates){const match=matches.find(m=>m.id===update.id)!;if(update.time)match.scheduledAt=update.time;else delete match.scheduledAt}return s;
}
