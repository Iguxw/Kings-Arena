import type {Arena} from './arena';
import {stageList} from './competition.ts';
import {overlayConfig,overlayCountdownTarget,overlayMatch,sceneLabels,scenes} from './overlays.ts';
export function preflight(s:Arena,links:Record<string,string>={}){
 const m=s.matches.find(x=>x.id===s.activeMatch),stage=stageList(s).find(p=>p.id===(s.activeStage||'main')),ids=[m?.a,m?.b].filter(Boolean),roles=['TOP','JUNGLE','MID','ADC','SUPPORT'];
 const room=s.rooms?.find(r=>!r.closed&&r.stageId===stage?.id&&r.matchId===m?.id);
 const missingLinks=scenes.filter(scene=>!links[`${stage?.id}:${scene}`]);
 return [
 {label:'Campeonato e etapa ativa',ok:!!s.championshipName&&!!stage,detail:stage?`${stage.name} · MD${m?.bestOf||stage.bestOf} · ${stage.draftMode}`:'Configure uma etapa.'},
 {label:'Partida ainda não encerrada',ok:!!m&&!m.winner,detail:m?.winner?'Escolha o próximo confronto para o checklist.':'Confronto disponível para operação.'},
 {label:'Dois times no confronto',ok:ids.length===2&&ids.every(id=>s.teams.some(t=>t.id===id&&!t.deleted)),detail:ids.map(id=>s.teams.find(t=>t.id===id)?.name||'Time ausente').join(' × ')||'Escolha a partida ativa.'},
 {label:'Elencos completos por rota',ok:ids.length===2&&ids.every(id=>roles.every(role=>s.players.some(p=>!p.deleted&&p.teamId===id&&p.role===role))),detail:'TOP, JUNGLE, MID, ADC e SUPORTE em cada time.'},
 {label:'Dados Riot sincronizados',ok:ids.length===2&&ids.every(id=>{const ps=s.players.filter(p=>!p.deleted&&p.teamId===id);return ps.length>0&&ps.every(p=>p.account?.updatedAt&&Date.now()-Date.parse(p.account.updatedAt)<86400000)}),detail:'Dados atualizados nas últimas 24 horas. Sincronize antes da transmissão.'},
 {label:'Logo do campeonato',ok:!!s.brand?.image,detail:s.brand?.image?'Marca configurada.':'Adicione a logo em Personalização.'},
 {label:'Links privados das oito saídas',ok:!!stage&&!missingLinks.length,detail:missingLinks.length?'Confira os links de '+missingLinks.map(scene=>sceneLabels[scene]).join(', ')+'.':'Confira a imagem e o áudio das fontes no OBS.'},
 ...(['standby','next'] as const).map(scene=>{
  const config=overlayConfig(s,scene,stage?.id),match=overlayMatch(s,scene,config);
  const target=overlayCountdownTarget(match,config,scene);
  return {label:scene==='standby'?'Horário da Espera':'Horário da Próxima partida',ok:!!target&&Date.parse(target)>Date.now(),detail:target?new Date(target).toLocaleString('pt-BR',{timeZone:'America/Fortaleza',hour12:false})+' · Brasília':scene==='next'&&!match?'Sem próxima partida agendada.':'Sem cronômetro configurado.'};
 }),
 {label:'Sala e lados dos capitães',ok:!!room&&room.phase!=='complete'&&room.seats.every(x=>x.sessionHash&&x.side)&&room.seats[0].side!==room.seats[1].side,detail:room?`Sala ${room.phase} · confira os dois capitães antes de autorizar.`:'Draft pelo organizador: esta verificação é opcional.'},
 {label:'Tempo do draft',ok:!!(room?.seconds||m?.timer?.seconds),detail:`${room?.seconds||m?.timer?.seconds||0} segundos por ação.`}
 ];
}
