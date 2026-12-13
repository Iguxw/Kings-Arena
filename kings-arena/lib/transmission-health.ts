import type {Arena} from './arena';
import {overlayConfig,overlayMatch} from './overlays.ts';

type Live={status:string;receivedAt?:number;expiresAt?:number;snapshot?:{players:{blue:unknown[];red:unknown[]}}|null};
export function transmissionHealth(s:Arena,composition:{available:number;total:number;ready?:boolean;retained?:number;pending?:number;error?:string},live:Live,now=Date.now(),active=true){
 const match=s.matches.find(m=>m.id===s.activeMatch),room=s.rooms?.find(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===match?.id),name=(m:typeof match)=>m?[m.a,m.b].map(id=>s.teams.find(t=>t.id===id)?.tag||'A definir').join(' × '):'Sem confronto';
 const cm=overlayMatch(s,'composition',overlayConfig(s,'composition',s.activeStage)),lm=overlayMatch(s,'live',overlayConfig(s,'live',s.activeStage)),claimed=room?.seats.filter(x=>!!x.sessionHash).length||0;
 const phases:Record<string,string>={waiting:'Aguardando autorização',drafting:room?.timer?.paused?'Draft pausado':'Draft em andamento',result:'Aguardando resultado',complete:'Série concluída'};
 const liveLabels:Record<string,string>={unlinked:'Sem conexão criada',expired:'Conexão expirada',waiting:'Aguardando o LoL',live:'Recebendo a partida',stale:'Sem envio recente','different-game':'Conexão de outro jogo',unavailable:'Sinal indisponível'};
 const players=(live.snapshot?.players.blue.length||0)+(live.snapshot?.players.red.length||0),warnings:string[]=[];
 if(!active)warnings.push('Esta etapa está inativa. Os capitães aguardam a etapa ser ativada.');
 if(cm&&match&&cm.id!==match.id)warnings.push(`A composição está fixada em ${name(cm)}; a partida ativa é ${name(match)}.`);
 if(lm&&match&&lm.id!==match.id)warnings.push(`A saída ao vivo está fixada em ${name(lm)}; confira o jogo que será observado.`);
 if(room?.phase==='drafting'&&claimed<2)warnings.push('Há menos de dois capitães identificados nesta sala.');
 return {serverNow:now,active,match:name(match),room:{label:room?phases[room.phase]||room.phase:'Draft do organizador',claimed,actions:room?.draft.length??match?.draft.length??0,seconds:room?.seconds||match?.timer?.seconds||45,detail:room?`${claimed}/2 capitães identificados · ${room.draft.length}/20 ações`:'Nenhuma sala de capitães aberta para este confronto.'},composition:{...composition,match:name(cm),ready:!!composition.ready&&composition.available===5},live:{status:live.status,label:liveLabels[live.status]||'Sinal indisponível',match:name(lm),players,receivedAt:live.receivedAt||null,age:live.receivedAt?Math.max(0,Math.floor((now-live.receivedAt)/1000)):null,ready:live.status==='live'&&players===10&&!!live.receivedAt&&now-live.receivedAt<=10000},warnings};
}
export type TransmissionHealth=ReturnType<typeof transmissionHealth>;
