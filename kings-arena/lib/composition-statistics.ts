import {canonicalChampionId} from './champion-identity.ts';
import {sequence,type Arena,type Match} from './arena.ts';
import {championDisplayName} from './champion-catalog.ts';
import {traitSnapshot} from './composition-traits-snapshot.ts';
import {assignComposition,compositionKey,type CompositionOptions} from './composition.ts';
import {lanes,type Lane} from './champion-roles.ts';
import {estimateComposition} from './composition-model.ts';
export type ObservedGame={id:string;patch:string;blue:string[];red:string[];winner:'blue'|'red';duration:number;playedAt:number;roles?:{blue:Record<Lane,string>;red:Record<Lane,string>}};
export type CompositionDataset={games:ObservedGame[];status:'collecting'|'ready'|'missing-key'|'missing-players'|'rate-limited'|'auth-denied'|'unavailable';updatedAt:number|null;patch?:string};
export const minimumCompositionSample=30;
function validRoles(g:any){return !g.roles||['blue','red'].every(side=>g.roles[side]&&lanes.every(l=>typeof g.roles[side][l]==='string'&&g[side].includes(g.roles[side][l]))&&new Set(lanes.map(l=>g.roles[side][l])).size===5)}
export function statisticsPatch(value:string){const p=/^(\d{1,2})\.(\d{1,2})(?:\.|$)/.exec(value);if(!p)return '';const major=Number(p[1]);return `${major>=25?major-10:major}.${Number(p[2])}`}
export function validObservedGame(g:any):g is ObservedGame{return !!g&&/^BR1_\d+$/.test(g.id)&&/^\d{1,2}\.\d{1,2}$/.test(g.patch)&&['blue','red'].includes(g.winner)&&Number.isFinite(g.duration)&&g.duration>=300&&Number.isFinite(g.playedAt)&&g.playedAt>0&&['blue','red'].every(side=>Array.isArray(g[side])&&g[side].length===5&&g[side].every((id:any)=>typeof id==='string'&&/^[A-Za-z0-9]{1,40}$/.test(id)))&&new Set([...g.blue,...g.red].map(canonicalChampionId)).size===10&&validRoles(g)}
export function parseObservedGame(raw:any,id:string):ObservedGame|null{
 const i=raw?.info,p=i?.participants;if(raw?.metadata?.matchId!==id||i?.queueId!==420||!Array.isArray(p)||p.length!==10||p.some((x:any)=>!x||x.gameEndedInEarlySurrender||typeof x.championName!=='string'||typeof x.win!=='boolean'||![100,200].includes(x.teamId)))return null;
 const a=p.filter((x:any)=>x.teamId===100),b=p.filter((x:any)=>x.teamId===200);if(a.length!==5||b.length!==5||a.some((x:any)=>x.win!==a[0].win)||b.some((x:any)=>x.win!==b[0].win)||a[0].win===b[0].win)return null;
 const g:ObservedGame={id,patch:statisticsPatch(i.gameVersion||''),blue:a.map((x:any)=>canonicalChampionId(x.championName||'')),red:b.map((x:any)=>canonicalChampionId(x.championName||'')),winner:a[0].win?'blue' as const:'red' as const,duration:i.gameDuration,playedAt:i.gameCreation};const mapping={TOP:'TOP',JUNGLE:'JUNGLE',MID:'MIDDLE',ADC:'BOTTOM',SUPPORT:'UTILITY'};const roles=(players:any[])=>Object.fromEntries(lanes.map(l=>[l,players.find(p=>p.teamPosition===mapping[l])?.championName])).valueOf() as Record<Lane,string>,ra=roles(a),rb=roles(b);if(lanes.every(l=>typeof ra[l]==='string'&&typeof rb[l]==='string')&&new Set(Object.values(ra)).size===5&&new Set(Object.values(rb)).size===5)g.roles={blue:Object.fromEntries(lanes.map(l=>[l,canonicalChampionId(ra[l])])) as Record<Lane,string>,red:Object.fromEntries(lanes.map(l=>[l,canonicalChampionId(rb[l])])) as Record<Lane,string>};return validObservedGame(g)?g:null;
}
export function observedRate(wins:number,games:number){
 if(!Number.isInteger(wins)||!Number.isInteger(games)||wins<0||games<0||wins>games)throw Error('Invalid observed counts');
 if(!games)return {wins:0,losses:0,games:0,rate:null,low:null,high:null};
 const z=1.959963984540054,p=wins/games,d=1+z*z/games,center=(p+z*z/(2*games))/d,margin=z*Math.sqrt(p*(1-p)/games+z*z/(4*games*games))/d;
 return {wins,losses:games-wins,games,rate:100*p,low:100*Math.max(0,center-margin),high:100*Math.min(1,center+margin)};
}
function picks(m:Match|undefined,side:'blue'|'red'){return (m?.draft||[]).filter((_,i)=>sequence[i]?.[0]==='pick'&&sequence[i]?.[1]===(side==='blue'?'a':'b')).map(canonicalChampionId)}
const same=(a:string[],b:string[])=>a.length===5&&b.length===5&&[...a].sort().join('|')===[...b].sort().join('|');
export function buildCompositionGraphs(s:Arena,m:Match|undefined,dataset?:CompositionDataset,config:CompositionOptions={}){
 const patch=statisticsPatch(s.championshipPatch||dataset?.patch||traitSnapshot.version),seen=new Set<string>(),games=(dataset?.games||[]).filter(g=>{if(!validObservedGame(g)||g.patch!==patch||seen.has(g.id))return false;seen.add(g.id);return true}),blue=picks(m,'blue'),red=picks(m,'red'),complete=blue.length===5&&red.length===5&&new Set([...blue,...red]).size===10;
 function count(predicate:(team:string[])=>boolean){let n=0,w=0;for(const g of games)for(const side of ['blue','red'] as const)if(predicate(g[side])){n++;if(g.winner===side)w++}return observedRate(w,n)}
 const team=(ids:string[])=>({champions:ids.map(id=>({id,name:championDisplayName(s.champions,id),...count(team=>team.includes(id))})),composition:count(team=>same(team,ids))});
 let n=0,w=0;if(complete)for(const g of games){if(same(g.blue,blue)&&same(g.red,red)){n++;if(g.winner==='blue')w++}else if(same(g.blue,red)&&same(g.red,blue)){n++;if(g.winner==='red')w++}}
 const headToHead=observedRate(w,n),edge=headToHead.games>=minimumCompositionSample&&headToHead.low!>50?'blue':headToHead.games>=minimumCompositionSample&&headToHead.high!<50?'red':null;
 const manual=config.compositionFor===compositionKey(m)?config.compositionRoles:undefined,ar=assignComposition(blue,manual?.blue).assignments,br=assignComposition(red,manual?.red).assignments,matchups=lanes.map(role=>{const a=ar[role],b=br[role];let n=0,w=0;if(a&&b)for(const g of games){const x=g.roles?.blue?.[role],y=g.roles?.red?.[role];if(x===a&&y===b){n++;if(g.winner==='blue')w++}else if(x===b&&y===a){n++;if(g.winner==='red')w++}}const stats=observedRate(w,n);return{role,blue:a?{id:a,name:championDisplayName(s.champions,a)}:null,red:b?{id:b,name:championDisplayName(s.champions,b)}:null,...stats,rate:stats.rate as number|null,low:stats.low as number|null,high:stats.high as number|null,wins:w as number|null,losses:(n-w) as number|null,preserved:false,source:'Riot BR',scope:'Solo/Duo BR',asOf:null as number|null,dataPeriod:`Patch ${patch}`,sourceUrl:'https://developer.riotgames.com/apis#match-v5'}});
 return {patch,complete,source:'Riot Match-V5 · partidas públicas Solo/Duo BR',sampledGames:games.length,status:dataset?.status||'collecting',updatedAt:dataset?.updatedAt||null,minimumSample:minimumCompositionSample,blue:team(blue),red:team(red),headToHead,edge,matchups,estimate:estimateComposition(games,blue,red)};
}
export type CompositionGraphs=ReturnType<typeof buildCompositionGraphs> & {aggregates?:{available:number;total:number;stale:number;source:string;scope:string;historical?:number;retained?:number}};
