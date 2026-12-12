import {nextScheduledMatch} from './match-schedule.ts';
import {lanes} from './champion-roles.ts';
import {canonicalChampionId} from './champion-identity.ts';
import type {CompositionOptions} from './composition';
import {stageList,currentStage} from './competition.ts';
import type {Arena,Match} from './arena';
export const scenes=['score','draft','bracket','standby','next','teamstats','composition','live'] as const;
export type Scene=typeof scenes[number];
export const sceneLabels:Record<Scene,string>={score:'Placar',draft:'Pick e ban',bracket:'Chaveamento',standby:'Espera',next:'Próxima partida',teamstats:'Estatísticas',composition:'Análise de composições',live:'Partida ao vivo'};
export const scenePaths:Record<Scene,string>={score:'placar',draft:'draft',bracket:'chaveamento',standby:'espera',next:'proxima-partida',teamstats:'estatisticas',composition:'analise-comp',live:'ao-vivo'};
const buildEnv=(import.meta as any).env||{};
export const localNetworkMode=buildEnv.VITE_LOCAL_NETWORK_MODE==='true';
export const outputOrigin=localNetworkMode
 ? (buildEnv.VITE_LOCAL_OUTPUT_ORIGIN|| (typeof window!=='undefined'?window.location.origin:''))
 : 'https://transmissao.example.com';
export function overlayOutputUrl(scene:Scene,stage:string,token:string){
 if(localNetworkMode)return `${outputOrigin}/overlay/${scene}?stage=${encodeURIComponent(stage)}#access=${token}`;
 return `${outputOrigin}/${scenePaths[scene]}?etapa=${encodeURIComponent(stage)}#access=${token}`;
}
export type OverlayConfig=CompositionOptions & {scoreLayout?:'spectator'|'bar';draftPatch?:string;showRecord?:boolean;statsTeamId?:string;statsPlayerId?:string;statsView?:'team'|'player';followBrand?:boolean;followMatchSchedule?:boolean;accent:string;background:string;opacity:number;x:number;y:number;scale:number;showBrand:boolean;showTeams:boolean;showEmblems:boolean;showSeries:boolean;showPlayers:boolean;title:string;subtitle:string;scheduledAt:string;matchId:string;visible:boolean};
export function overlayConfig(s:Arena,scene:Scene,stageId?:string,defaults=false):OverlayConfig{const stored=defaults?undefined:(s.overlays?.[`${stageId||currentStage(s)}:${scene}`]||s.overlays?.[scene]);const follow=stored?stored.followBrand===true:true;const validMatch=stored?.matchId&&s.matches.some(m=>m.id===stored.matchId)?stored.matchId:'';return {compositionFocus:'TOP',compositionFor:'',draftPatch:'26.22',scoreLayout:'spectator',showRecord:true,statsTeamId:'',statsPlayerId:'',statsView:'team',followBrand:follow,accent:s.brand?.accent||'#c5a365',background:'#13171f',opacity:95,x:0,y:0,scale:100,showBrand:true,showTeams:true,showEmblems:true,showSeries:true,showPlayers:scene==='draft'||scene==='composition',title:scene==='composition'?'Análise das composições':scene==='standby'?'A transmissão começa em instantes':scene==='next'?'O próximo confronto':s.title,subtitle:scene==='standby'?s.broadcast.headline:'',scheduledAt:'',followMatchSchedule:scene==='next',visible:true,...stored,matchId:validMatch,...(follow?{accent:s.brand?.accent||'#c5a365',background:'#13171f'}:{})};}
export function validateConfig(value:any,s:Arena):OverlayConfig{
 if(!value||typeof value!=='object')throw Error('Configuração inválida.');
 if(value.scoreLayout!==undefined&&!['spectator','bar'].includes(value.scoreLayout))throw Error('Formato do placar inválido.');if(value.showRecord!==undefined&&typeof value.showRecord!=='boolean')throw Error('Visibilidade da campanha inválida.');
 if(value.followMatchSchedule!==undefined){if(typeof value.followMatchSchedule!=='boolean')throw Error('Opção de agenda inválida.');}
 if(value.draftPatch!==undefined&&!/^\d{2}\.\d{1,2}$/.test(value.draftPatch))throw Error('Patch inválido.');
 const out:any={compositionFocus:value.compositionFocus||'TOP',compositionFor:value.compositionFor||'',draftPatch:value.draftPatch||'26.22',scoreLayout:value.scoreLayout||'spectator',showRecord:value.showRecord!==false,statsTeamId:typeof value.statsTeamId==='string'?value.statsTeamId:'',statsPlayerId:typeof value.statsPlayerId==='string'?value.statsPlayerId:'',statsView:value.statsView==='player'?'player':'team',followBrand:value.followBrand===true};for(const k of ['accent','background']){if(!/^#[0-9a-f]{6}$/i.test(value[k]))throw Error('Cor inválida.');out[k]=value[k];}
 for(const [k,min,max] of [['opacity',0,100],['x',0,1700],['y',0,900],['scale',35,100]] as const){if(!Number.isInteger(value[k])||value[k]<min||value[k]>max)throw Error('Posição, escala ou opacidade fora do limite.');out[k]=value[k];}
 if(value.followMatchSchedule!==undefined)out.followMatchSchedule=value.followMatchSchedule;
 for(const k of ['showBrand','showTeams','showEmblems','showSeries','showPlayers','visible']){if(typeof value[k]!=='boolean')throw Error('Opção inválida.');out[k]=value[k];}
 for(const [k,max] of [['title',120],['subtitle',180],['scheduledAt',40],['matchId',50]] as const){if(typeof value[k]!=='string'||value[k].length>max)throw Error('Texto inválido.');out[k]=value[k].trim();}
 if(!lanes.includes(out.compositionFocus)||typeof out.compositionFor!=='string'||out.compositionFor.length>1000)throw Error('Contexto da análise inválido.');
 if(value.compositionFavorite!==undefined&&!['','blue','red','even'].includes(value.compositionFavorite))throw Error('Favorito editorial inválido.');out.compositionFavorite=value.compositionFavorite||'';
 if(value.compositionReason!==undefined&&(typeof value.compositionReason!=='string'||value.compositionReason.length>180))throw Error('Justificativa deve ter até 180 caracteres.');out.compositionReason=(value.compositionReason||'').trim();
 if(value.compositionMatchups!==undefined){if(!value.compositionMatchups||typeof value.compositionMatchups!=='object'||Array.isArray(value.compositionMatchups))throw Error('Leitura de rotas inválida.');out.compositionMatchups={};for(const [lane,row]of Object.entries(value.compositionMatchups) as [string,any][]){if(!lanes.includes(lane as any)||!row||typeof row!=='object'||Array.isArray(row)||!['blue','red','even'].includes(row.edge)||typeof row.note!=='string'||row.note.length>120||Object.keys(row).some(k=>!['edge','note'].includes(k)))throw Error('Informe vantagem válida e comentário de até 120 caracteres por rota.');out.compositionMatchups[lane]={edge:row.edge,note:row.note.trim()}}}
 for(const field of ['compositionRoles','compositionNotes','compositionRatings'] as const){const data=value[field];if(data===undefined)continue;if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Análise inválida.');out[field]={};for(const side of ['blue','red'] as const){const row=data[side];if(row===undefined)continue;if(field==='compositionNotes'){if(typeof row!=='string'||row.length>180)throw Error('Comentário deve ter até 180 caracteres.');out[field][side]=row.trim();continue}if(!row||typeof row!=='object'||Array.isArray(row))throw Error('Análise inválida.');const record:any={};if(field==='compositionRoles'){const seen=new Set<string>();for(const [lane,id] of Object.entries(row)){if(!lanes.includes(lane as any)||typeof id!=='string'||id&&!/^[A-Za-z0-9]{1,40}$/.test(id))throw Error('Rota de campeão inválida.');const canonical=id?canonicalChampionId(id):'';if(canonical&&seen.has(canonical))throw Error('Um campeão não pode ocupar duas rotas na mesma composição.');if(canonical)seen.add(canonical);record[lane]=canonical}}else for(const [key,n]of Object.entries(row)){if(!['frontline','engage','scaling'].includes(key)||!Number.isInteger(n)||Number(n)<0||Number(n)>5)throw Error('Avaliação editorial deve ser de 0 a 5.');record[key]=n}out[field][side]=record}}
 if(out.statsTeamId&&!s.teams.some(t=>t.id===out.statsTeamId))throw Error('Time inválido para estatísticas.');if(out.statsPlayerId&&!s.players.some(p=>p.id===out.statsPlayerId&&(!out.statsTeamId||p.teamId===out.statsTeamId)))throw Error('Jogador inválido para este time.');
 if(out.scheduledAt&&(!/^\d{4}-\d{2}-\d{2}T/.test(out.scheduledAt)||!Number.isFinite(Date.parse(out.scheduledAt))))throw Error('Horário inválido.');
 if(out.matchId&&!s.matches.some(m=>m.id===out.matchId))throw Error('Partida não encontrada.');return out;
}
export function overlayMatch(s:Arena,scene:Scene,c:OverlayConfig):Match|undefined{if(scene==='teamstats'&&!c.statsTeamId)return s.matches.find(m=>m.id===s.activeMatch);const selected=s.matches.find(m=>m.id===c.matchId);if(selected)return selected;if(scene==='next')return nextScheduledMatch(s);return s.matches.find(m=>m.id===s.activeMatch)||s.matches[0];}

export function overlayStage(s:Arena,id?:string):Arena{if(!id||id===currentStage(s))return s;const stage=stageList(s).find(x=>x.id===id);if(stage)return {...s,activeStage:stage.id,title:stage.name,bestOf:stage.bestOf,matches:stage.matches,activeMatch:stage.activeMatch};for(const c of s.championships||[]){if(c.id===(s.championshipId||'legacy'))continue;const p=c.stages.find(x=>x.id===id);if(p)return {...s,championshipId:c.id,championshipName:c.name,champions:c.champions||{},championshipPatch:c.championshipPatch||'26.22',brand:c.brand,broadcast:c.broadcast||{mode:'standby',headline:''},overlays:c.overlays,draftStats:(c as any).draftStats,broadcastStats:(c as any).broadcastStats,stages:c.stages,rooms:c.rooms||[],activeStage:p.id,title:p.name,bestOf:p.bestOf,matches:p.matches,activeMatch:p.activeMatch};}return {...s,matches:[],activeMatch:''};}

export function overlayCountdownTarget(match:Match|undefined,c:OverlayConfig,scene?:Scene){
 if(scene==='next'&&!match)return '';
 return c.followMatchSchedule&&match?.scheduledAt&&Number.isFinite(Date.parse(match.scheduledAt))?match.scheduledAt:c.scheduledAt;
}
