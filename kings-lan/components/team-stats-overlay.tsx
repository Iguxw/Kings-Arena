'use client';
import {championDisplayName} from '../lib/champion-catalog';
import {orderedRoster,laneLabel} from '../lib/roster';
import PlayerStatsOverlay from './player-stats-overlay';
import type {Arena,Match} from '../lib/arena';
import {useEffect,useState} from 'react';
import {statsRotationTeams,statsRotationIndex} from '../lib/stats-rotation';
import {teamStatsMap,rankText,rankRate} from '../lib/team-stats';
import {LeagueAvatar} from './sync-all';
import {Shield} from 'lucide-react';
import {championAsset} from '../lib/champion-assets';
export default function TeamStatsOverlay({state:s,teamId,playerId,view='team',match}:{state:Arena;teamId?:string;playerId?:string;view?:'team'|'player';match?:Match}){
 const teams=statsRotationTeams(s,teamId,match),active=match||s.matches.find(m=>m.id===s.activeMatch);
 const rotationKey=JSON.stringify([s.championshipId,s.activeStage,active?.id,teamId,view,teams.map(t=>t.id)]),count=teams.length;
 const [rotation,setRotation]=useState({key:rotationKey,index:0});
 useEffect(()=>{const start=Date.now();setRotation({key:rotationKey,index:0});if(count<2)return;const tick=()=>{const index=statsRotationIndex(Date.now()-start,count);setRotation(current=>current.key===rotationKey&&current.index===index?current:{key:rotationKey,index})};const timer=setInterval(tick,1000);return()=>clearInterval(timer)},[rotationKey,count]);
 const team=teams[rotation.key===rotationKey?rotation.index:0]||teams[0];if(!team)return <p>Aguardando os times da partida ativa.</p>;const stats=s.broadcastStats?.[team.id]||teamStatsMap(s)[team.id];const player=stats.players.find(p=>p.id===playerId)||stats.players[0];const account=(p:any)=>({icon:p.icon});
 if(view==='player')return <PlayerStatsOverlay player={player} team={team} catalog={s.champions}/>;
 return <div className="team-stats-art"><div className="team-stats-heading">{team.photo?<img src={team.photo} alt={team.name}/>:<Shield/>}<div><small>{count>1?'TIME EM DESTAQUE · '+(teams.indexOf(team)+1)+' DE '+count:'RAIO-X DO TIME'}</small><h1 title={team.name}>{team.name}</h1><p>{`${stats.players.length} jogadores · ${stats.synced} de ${stats.players.length} contas sincronizadas`}</p></div><div className="team-event-record"><strong>{stats.seriesWins}<span>–</span>{stats.seriesLosses}</strong><small>SÉRIES NESTE CAMPEONATO</small></div></div>
 {<div className="team-stats-roster"><div className="stats-roster-head"><span>JOGADOR / ROTA</span><span>NÍVEL</span><span>SOLO / DUO</span><span>FLEX</span><span>WR SOLO</span></div>{orderedRoster(stats.players).slice(0,6).map(p=><div className="stats-roster-player" key={p.id}><span><LeagueAvatar account={account(p)} size={58}/><b>{p.nick}<small>{laneLabel(p.role)}</small></b></span><strong>{p.level??'—'}</strong><span>{p.updatedAt?rankText(p.solo):'—'}</span><span>{p.updatedAt?rankText(p.flex):'—'}</span><b>{rankRate(p.solo)}</b></div>)}</div>}
 <div className="team-stats-bottom"><section><small>DADOS RANQUEADOS INDIVIDUAIS · SOLO/DUO</small><h3>{stats.rankedWins} vitórias <span>/</span> {stats.rankedLosses} derrotas <b>{stats.rankedWinrate===null?'—':stats.rankedWinrate+'%'}</b></h3><p>Soma dos históricos individuais da fila Solo/Duo. Não representa partidas jogadas em conjunto.</p></section><section><small>CAMPEÕES DO TIME NESTE CAMPEONATO</small><div className="team-champion-picks">{stats.topChampions.length?stats.topChampions.map(c=><div key={c.id}><img src={championAsset(c.id)} alt={c.id}/><span>{championDisplayName(s.champions,c.id)}<small>{c.picks} picks · {c.wins} vitórias</small></span></div>):<p>Os campeões aparecerão após registrar drafts e resultados.</p>}</div></section></div><div className="team-stats-source">Riot Games API · snapshot das contas BR · resultados do campeonato confirmados pelo organizador</div></div>
}
