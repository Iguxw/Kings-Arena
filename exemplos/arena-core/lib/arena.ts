// Copyright (c) 2026 Igor Santos Barros and Pedro Gustavo de Sousa Beckman.
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// See LICENSE and NOTICE in the repository root.
import {setMatchSchedules} from './match-schedule.ts';
import {correctDraft} from './draft-correction.ts';
import {canonicalChampionId} from './champion-identity.ts';
import type {CompositionGraphs} from './composition-statistics';
import {previewMatch} from './draft-preview.ts';
import type {DraftPreview} from './draft-preview';
import type {Lane} from './champion-roles';
import {correctResult} from './result-correction.ts';
import type {TeamBroadcastStats} from './team-stats';
import type {Championship} from './championships';
import {startTimer,assertTimer,controlTimer,stopTimer} from './draft-timer.ts';
import type {DraftTimer} from './draft-timer';
import {buildFlow,propagateFlow} from './flow.ts';
import {competitionCommand,stageList} from './competition.ts';
import type {Stage,Room} from './competition';
import {scenes,validateConfig,overlayStage} from './overlays.ts';
import type {Scene,OverlayConfig} from './overlays';
export type Team = {id:string; name:string; tag:string; color:string;coach?:string;photo?:string;deleted?:boolean};
export type Player = {id:string; nick:string; riotId:string; role:string; teamId:string; account?:any;photo?:string;deleted?:boolean};
export type Match = {id:string; round:number; slot:number; a:string|null; b:string|null; scoreA:number; scoreB:number; winner:string|null; draft:string[]; startedAt:number|null;scheduledAt?:string;pointsTiebreaker?:boolean;groupId?:string;draftBlue?:string;draftRed?:string;flowA?:string;flowB?:string;label?:string;bestOf?:number;timer?:DraftTimer;preview?:DraftPreview;previewGeneration?:number;autoTimeouts?:boolean;autoDraft?:import('./draft-automation').AutoDraftAction[];draftIssue?:string};
export type Arena = {draftSeriesHistory?:import('./draft-series-history').DraftSeriesHistory;draftCorrections?:import('./draft-correction').DraftCorrection[];liveData?:import('./live-game').LiveFeed;compositionGraphs?:CompositionGraphs;composition?:import('./composition').CompositionAnalysis;title:string;rehearsal?:boolean;draftStats?:import('./draft-stats').DraftStats;broadcastStats?:Record<string,TeamBroadcastStats>;championshipId?:string;championshipPatch?:string;patchCatalog?:import('./patch-import').PatchCatalog;championshipName?:string;championshipTeamIds?:string[];championships?:Championship[]; bestOf:number; teams:Team[]; players:Player[]; matches:Match[]; activeMatch:string; demo:boolean; stages?:Stage[];stageTrash?:import('./competition').StageTrash[];activeStage?:string;rooms?:Room[];champions?:Record<string,{id:string;name:string;enabled:boolean;roles?:Lane[]}>; overlays?:Record<string,OverlayConfig|undefined>; brand?:{name:string;accent:string;image?:string;secondary?:string;background?:string;surface?:string}; archives?:{title:string;date:string;matches:Match[];bestOf:number}[]; broadcast:{mode:string; headline:string}};
export const sequence = [ ['ban','a'],['ban','b'],['ban','a'],['ban','b'],['ban','a'],['ban','b'],['pick','a'],['pick','b'],['pick','b'],['pick','a'],['pick','a'],['pick','b'],['ban','b'],['ban','a'],['ban','b'],['ban','a'],['pick','b'],['pick','a'],['pick','a'],['pick','b'] ];
export function bracket(ids:string[]):Match[] {
 if(![2,4,8,16].includes(ids.length) || new Set(ids).size!==ids.length) throw Error('Selecione 2, 4, 8 ou 16 times diferentes.');
 const out:Match[]=[]; for(let r=0;r<Math.log2(ids.length);r++) for(let i=0;i<ids.length/2**(r+1);i++) out.push({id:`r${r}m${i}`,round:r,slot:i,a:r===0?ids[i*2]:null,b:r===0?ids[i*2+1]:null,scoreA:0,scoreB:0,winner:null,draft:[],startedAt:null}); return out;
}
export function demoInitial():Arena {
 const teams=[['Kings Legends','KLG','#c5a365'],['Shadow Wolves','SW','#8e88dc'],['Imperial Five','IMP','#66ab94'],['Red Phoenix','RPX','#e57a6f'],['Storm Riders','STR','#77a8d0'],['Void Esports','VOID','#ae80cd'],['Golden Lions','GL','#e0ba64'],['Night Ravens','NR','#7d99ae']].map(([name,tag,color],i)=>({id:`t${i}`,name,tag,color}));
 return {title:'Kings Cup · Edição inaugural',bestOf:3,teams,players:[['Aslan','Aslan#BR1','TOP','t0'],['Ghost','Ghost#BR1','JUNGLE','t0'],['Kairo','Kairo#BR1','MID','t0'],['Arrow','Arrow#BR1','ADC','t0'],['Lumi','Lumi#BR1','SUPPORT','t0']].map(([nick,riotId,role,teamId],i)=>({id:`p${i}`,nick,riotId,role,teamId})),matches:bracket(teams.map(t=>t.id)),activeMatch:'r0m0',demo:true,broadcast:{mode:'score',headline:'O próximo capítulo começa na arena.'}};
}
function str(v:any,max=80) {if(typeof v!=='string'||!v.trim()||v.length>max)throw Error('Preencha os campos corretamente.');return v.trim()}
export function command(s:Arena,c:any):Arena {
 s=structuredClone(s);
 const m=s.matches.find(m=>m.id===(c.matchId||s.activeMatch));
 switch(c.type){
 case 'matchSchedule': return setMatchSchedules(s,c);
 case 'preview': return previewMatch(s,c.matchId||s.activeMatch,c);
 case 'resultCorrect': return correctResult(s,c);
 case 'draftCorrect': return correctDraft(s,c);
 case 'teamEdit': {const t=s.teams.find(t=>t.id===c.id);if(!t)throw Error('Time não encontrado.');const tag=str(c.tag,5).toUpperCase();if(s.teams.some(x=>x.id!==t.id&&!x.deleted&&x.tag===tag))throw Error('Sigla já utilizada.');t.name=str(c.name);t.tag=tag;if(!/^#[0-9a-f]{6}$/i.test(c.color))throw Error('Cor inválida.');t.color=c.color;t.coach=typeof c.coach==='string'?c.coach.slice(0,80):'';t.photo=photo(c.photo);break;}
 case 'teamDelete': {const t=s.teams.find(t=>t.id===c.id);if(!t)throw Error('Time não encontrado.');t.deleted=true;break;}
 case 'teamRestore': {const t=s.teams.find(t=>t.id===c.id);if(!t)throw Error('Time não encontrado.');if(s.teams.some(x=>!x.deleted&&x.tag===t.tag&&x.id!==t.id))throw Error('A sigla está sendo usada por outro time.');t.deleted=false;break;}
 case 'matchTimer': {if(!m?.a||!m.b||m.winner||m.draft.length>=20)throw Error('Partida indisponível para cronômetro.');if(s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m.id))throw Error('Controle o tempo na sala da série.');m.timer=controlTimer(m.timer,c.action,c.seconds);m.autoTimeouts=true;delete m.draftIssue;break;}
 case 'flowSave': s.matches=buildFlow(s,c.matches);if(!s.matches.some(m=>m.id===s.activeMatch))s.activeMatch=s.matches[0].id;break;
 case 'playerTeam': {const p=s.players.find(p=>p.id===c.playerId&&!p.deleted);if(!p)throw Error('Jogador não encontrado.');if(!s.teams.some(t=>t.id===c.teamId&&!t.deleted))throw Error('Escolha um time ativo.');p.teamId=c.teamId;break;}
 case 'playerEdit': {const p=s.players.find(p=>p.id===c.id);if(!p)throw Error('Jogador não encontrado.');const riotId=str(c.riotId);if(!/^.{1,32}#[\p{L}\p{N}]{2,8}$/u.test(riotId))throw Error('Use Nome#TAG.');if(s.players.some(x=>x.id!==p.id&&!x.deleted&&x.riotId.toLowerCase()===riotId.toLowerCase()))throw Error('Conta já cadastrada.');if(!s.teams.some(t=>t.id===c.teamId&&!t.deleted))throw Error('Escolha um time ativo.');if(!['TOP','JUNGLE','MID','ADC','SUPPORT','RESERVA'].includes(c.role))throw Error('Rota inválida.');if(p.riotId!==riotId)delete p.account;Object.assign(p,{nick:str(c.nick,32),riotId,role:c.role,teamId:c.teamId,photo:photo(c.photo)});break;}
 case 'playerDelete': {const p=s.players.find(p=>p.id===c.id);if(!p)throw Error('Jogador não encontrado.');p.deleted=true;break;}
 case 'playerRestore': {const p=s.players.find(p=>p.id===c.id);if(!p)throw Error('Jogador não encontrado.');if(s.players.some(x=>!x.deleted&&x.id!==p.id&&x.riotId.toLowerCase()===p.riotId.toLowerCase()))throw Error('Conta já cadastrada.');p.deleted=false;break;}
 case 'team': {const name=str(c.name),tag=str(c.tag,5).toUpperCase();if(s.teams.some(t=>!t.deleted&&t.tag===tag))throw Error('Esta sigla já está em uso.');s.teams.push({id:crypto.randomUUID(),name,tag,coach:typeof c.coach==='string'?c.coach.slice(0,80):'',photo:photo(c.photo),color:/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#c5a365'});break;}
 case 'player': {if(!s.teams.some(t=>!t.deleted&&t.id===c.teamId))throw Error('Time inválido.');const riotId=str(c.riotId);if(!/^.{1,32}#[\p{L}\p{N}]{2,8}$/u.test(riotId))throw Error('Use o Riot ID no formato Nome#TAG.');if(s.players.some(p=>!p.deleted&&p.riotId.toLowerCase()===riotId.toLowerCase()))throw Error('Jogador já cadastrado.');if(!['TOP','JUNGLE','MID','ADC','SUPPORT','RESERVA'].includes(c.role))throw Error('Rota inválida.');s.players.push({id:crypto.randomUUID(),nick:str(c.nick,32),riotId,role:c.role,teamId:c.teamId,photo:photo(c.photo)});break;}
 case 'tournament': return competitionCommand(s,{...c,type:'championshipCreate'});
 case 'brand': if(!/^#[0-9a-f]{6}$/i.test(c.accent))throw Error('Cor inválida.');for(const key of ['secondary','background','surface'])if(c[key]!==undefined&&!/^#[0-9a-f]{6}$/i.test(c[key]))throw Error('Cor inválida.');if(s.championshipName||s.matches.length)s.championshipName=str(c.name,40);s.brand={...s.brand,name:str(c.name,40),accent:c.accent,...(c.image!==undefined?{image:photo(c.image)}:{}),...(c.secondary?{secondary:c.secondary}:{}),...(c.background?{background:c.background}:{}),...(c.surface?{surface:c.surface}:{})};break;
 case 'active': if(!m?.a||!m.b||m.winner)throw Error('Selecione uma partida disponível.');s.activeMatch=m.id;break;
 case 'draft': {const champion=canonicalChampionId(str(c.champion,40));if(s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m?.id))throw Error('Use a sala de capitães para este draft.');if(!m?.a||!m.b||m.winner)throw Error('Partida indisponível.');if(m.draft.length>=20)throw Error('Draft encerrado.');if(m.draft.map(canonicalChampionId).includes(champion))throw Error('Campeão já selecionado.');assertTimer(m.timer);delete m.preview;m.draft.push(champion);m.autoTimeouts=true;m.startedAt=Date.now();m.timer=m.draft.length<20?startTimer(m.timer?.seconds||45):stopTimer(m.timer||startTimer(45));break;}
 case 'undo': if(s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m?.id))throw Error('Use o controle da sala para desfazer ações.');if(!m||m.winner)throw Error('Partida encerrada.');delete m.preview;m.draft.pop();m.autoDraft=m.autoDraft?.filter(a=>a.index<m.draft.length);delete m.draftIssue;m.startedAt=null;m.timer={...startTimer(m.timer?.seconds||45),deadline:null,paused:true};break;
 case 'resetDraft': if(s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m?.id))throw Error('O histórico da sala não pode ser apagado pelo draft externo.');if(!m||m.winner)throw Error('Partida encerrada.');delete m.preview;m.previewGeneration=(m.previewGeneration||0)+1;delete m.autoDraft;delete m.draftIssue;m.draft=[];m.startedAt=null;delete m.timer;break;
 case 'result': {if(!c.fromRoom&&s.rooms?.some(r=>!r.closed&&r.stageId===(s.activeStage||'main')&&r.matchId===m?.id))throw Error('Registre o resultado na sala da série.');if(!m?.a||!m.b||m.winner)throw Error('Partida indisponível ou já encerrada.');const win=Math.ceil((m.bestOf||s.bestOf)/2);const a=c.scoreA,b=c.scoreB;if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>win||b>win||((a===win)===(b===win)))throw Error(`O vencedor deve ter ${win} vitória(s), e o adversário menos que isso.`);delete m.preview;m.scoreA=a;m.scoreB=b;m.winner=a>b?m.a:m.b;if(m.groupId)break;if(s.matches.some(x=>x.flowA||x.flowB)){s.matches=propagateFlow(s.matches);break;}const next=s.matches.find(x=>x.round===m.round+1&&x.slot===Math.floor(m.slot/2));if(next){if(m.slot%2===0)next.a=m.winner;else next.b=m.winner;}break;}
 case 'overlay': if(!scenes.includes(c.scene))throw Error('Overlay inválido.');if(c.stageId&&!stageList(s).some(x=>x.id===c.stageId))throw Error('Etapa inválida.');s.overlays={...s.overlays,[c.stageId?`${c.stageId}:${c.scene}`:c.scene]:validateConfig(c.config,overlayStage(s,c.stageId))};break;
 case 'broadcast': if(!['score','draft','bracket','standby'].includes(c.mode))throw Error('Tela inválida.');s.broadcast={mode:c.mode,headline:str(c.headline||s.broadcast.headline,120)};break;
 default:return competitionCommand(s,c);
 } return s;
}


function photo(value:any){if(!value)return '';if(typeof value!=='string'||value.length>350000||!(/^(https:\/\/[^\s]+|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/.test(value)))throw Error('Use imagem PNG/JPG/WebP ou endereço HTTPS.');return value;}

export function initial():Arena {return {title:'',bestOf:1,teams:[],players:[],matches:[],activeMatch:'',demo:false,stages:[],rooms:[],archives:[],champions:{},overlays:{},broadcast:{mode:'standby',headline:''}};}
