import type {Arena,Match} from './arena';
import {canonicalChampionId} from './champion-identity.ts';
import {championSnapshotCatalog} from './champion-snapshot.ts';
import {RequestError} from './request-security.ts';
const identity=(v:string)=>v.trim().normalize('NFC').toLocaleLowerCase('pt-BR');
const canonicalNames=new Map(championSnapshotCatalog.flatMap(c=>[[identity(c.name).replace(/[^\p{L}\p{N}]/gu,''),c.id],[c.id.toLowerCase(),c.id]]));
export type LivePlayer={nick:string;role:string;champion:string;level:number;kills:number;deaths:number;assists:number;cs:number;items:number[];dead:boolean;respawn:number};
export type LiveSnapshot={gameTime:number;players:{blue:LivePlayer[];red:LivePlayer[]};kills:{blue:number;red:number}};
export type LiveFeed={status:'waiting'|'live'|'stale'|'unlinked'|'expired'|'different-game';receivedAt:number;expiresAt:number;snapshot:LiveSnapshot|null;teams?:{blue:string;red:string}};
export function liveGameKey(s:Arena,m:Match){const room=s.rooms?.find(r=>!r.closed&&r.matchId===m.id&&r.stageId===(s.activeStage||'main'));return `${s.championshipId||'legacy'}:${s.activeStage||'main'}:${m.id}:${room?room.games.length:m.scoreA+m.scoreB}`}
function number(v:any,max:number,integer=true){if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max||integer&&!Number.isInteger(v))throw new RequestError('Dados da partida inválidos.');return v}
export function normalizeLiveGame(raw:any,s:Arena,m:Match,blueId:string):LiveSnapshot{
 if(!m.a||!m.b||m.winner||![m.a,m.b].includes(blueId))throw new RequestError('A partida vinculada não está disponível.',409);
 if(!raw||raw.gameData?.mapNumber!==11||raw.gameData?.gameMode!=='CLASSIC'||!Array.isArray(raw.allPlayers)||raw.allPlayers.length!==10)throw new RequestError('Aguardando uma partida 5 contra 5 no Summoner’s Rift.',422);
 const players:{blue:LivePlayer[];red:LivePlayer[]}={blue:[],red:[]},seen=new Set<string>();
 for(const p of raw.allPlayers){
  if(!p||!['ORDER','CHAOS'].includes(p.team)||typeof p.riotId!=='string'||p.riotId.length>80||!p.riotId.trim())throw new RequestError('O LoL não identificou todos os jogadores desta partida.',422);
  const side=p.team==='ORDER'?'blue':'red';
  if(seen.has(identity(p.riotId)))throw new RequestError('A partida contém participantes duplicados.',422);
  const roleMap:Record<string,string>={TOP:'TOP',JUNGLE:'JUNGLE',MIDDLE:'MID',BOTTOM:'ADC',UTILITY:'SUPPORT'};
  const participant={nick:p.riotId.split('#')[0].trim().slice(0,32),role:Object.prototype.hasOwnProperty.call(roleMap,p.position)?roleMap[p.position]:'SEM ROTA'};if(!participant.nick)throw new RequestError('Nome do participante inválido.',422);seen.add(identity(p.riotId));
  const rawId=typeof p.rawChampionName==='string'?p.rawChampionName.replace(/^game_character_displayname_/,''):'';
  // Mega Gnar is a live-client form, not a separate Data Dragon champion.
  const champion=canonicalChampionId((rawId.toLowerCase()==='gnarbig'?'Gnar':rawId)||canonicalNames.get(identity(String(p.championName||'')).replace(/[^\p{L}\p{N}]/gu,''))||'');
  if(!/^[A-Za-z0-9]{1,40}$/.test(champion))throw new RequestError('Campeão inválido na partida observada.',422);
  if(!Array.isArray(p.items)||p.items.length>7)throw new RequestError('Inventário inválido.');
  const score=p.scores||{};players[side].push({nick:participant.nick,role:participant.role,champion,level:number(p.level,30),kills:number(score.kills,1000),deaths:number(score.deaths,1000),assists:number(score.assists,2000),cs:number(score.creepScore,20000),items:p.items.map((x:any)=>number(x.itemID,1000000)),dead:p.isDead===true,respawn:number(p.respawnTimer??0,600,false)});
 }
 if(players.blue.length!==5||players.red.length!==5)throw new RequestError('Os lados precisam ter cinco jogadores.',422);
 const order=['TOP','JUNGLE','MID','ADC','SUPPORT','SEM ROTA'];for(const side of ['blue','red'] as const)players[side].sort((a,b)=>order.indexOf(a.role)-order.indexOf(b.role));
 return {gameTime:number(raw.gameData.gameTime,86400,false),players,kills:{blue:players.blue.reduce((n,p)=>n+p.kills,0),red:players.red.reduce((n,p)=>n+p.kills,0)}};
}
