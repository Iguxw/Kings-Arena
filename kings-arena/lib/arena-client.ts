export function serverOffset(serverNow:unknown,sent:number,received:number,previous=0){return typeof serverNow==='number'&&Number.isFinite(serverNow)?serverNow-(sent+received)/2:previous}
export function staleReply(previous:any,incoming:any){
 if(!previous)return false;
 return incoming.revision<previous.revision||incoming.revision===previous.revision&&Number.isFinite(incoming.serverNow)&&Number.isFinite(previous.serverNow)&&incoming.serverNow<previous.serverNow;
}
export function mergeArenaReply(previous:any,incoming:any,sent:number,received:number){
 if(staleReply(previous,incoming))return previous;
 const same=previous?.state&&['championshipId','activeStage','activeMatch'].every(k=>previous.state[k]===incoming.state[k]);
 const compositionGraphs=retainCompositionMatchups(same?previous?.state.compositionGraphs:undefined,incoming.state.compositionGraphs);
 return {...incoming,accessLinks:incoming.accessLinks??previous?.accessLinks,state:{...incoming.state,...(compositionGraphs?{compositionGraphs}:{}),patchCatalog:incoming.state.patchCatalog??previous?.state.patchCatalog},serverOffset:serverOffset(incoming.serverNow,sent,received,previous?.serverOffset||0)};
}
import {retainCompositionMatchups} from './composition-continuity.ts';
