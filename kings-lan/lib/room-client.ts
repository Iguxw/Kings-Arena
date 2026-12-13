import {serverOffset,staleReply} from './arena-client.ts';
function roomClock(previous:any,serverNow:unknown,sent:number,received:number){
 const roundTrip=received-sent;
 const saved={serverOffset:previous?.serverOffset||0,clockSample:previous?.clockSample};
 if(typeof serverNow!=='number'||!Number.isFinite(serverNow)||roundTrip<0)return saved;
 const last=previous?.clockSample;
 if(last&&received-last.at<30000&&roundTrip>last.roundTrip+100)return saved;
 return {serverOffset:serverOffset(serverNow,sent,received,saved.serverOffset),clockSample:{at:received,roundTrip}};
}
export function mergeRoomReply(previous:any,incoming:any,sent:number,received:number,measureClock=true){
 if(!incoming?.room||staleReply(previous,incoming))return previous;
 const shared=Object.fromEntries(['champions','teams','players','locked'].map(key=>[key,previous&&JSON.stringify(previous[key])===JSON.stringify(incoming[key])?previous[key]:incoming[key]]));
 return {...incoming,...shared,...roomClock(previous,measureClock?incoming.serverNow:undefined,sent,received)};
}

export function mergeRoomHeartbeat(previous:any,value:string|null,sent:number,received:number){const now=Number(value);if(!previous||!value||!Number.isFinite(now)||now<=0||Number.isFinite(previous.serverNow)&&now<previous.serverNow)return previous;return {...previous,serverNow:now,...roomClock(previous,now,sent,received)}}

export function mergeDraftReceipt(previous:any,incoming:any) {
 const receipt=incoming?.receipt;
 if(!previous?.room||!receipt||receipt.roomId!==previous.room.id||receipt.gameNumber!==previous.room.games.length+1||staleReply(previous,incoming))return previous;
 return {...previous,revision:incoming.revision,serverNow:incoming.serverNow,
  room:{...previous.room,draft:receipt.draft,timer:receipt.timer,phase:receipt.phase,autoDraft:receipt.autoDraft,draftIssue:undefined}};
}
