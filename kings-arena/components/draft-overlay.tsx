'use client';
import {isSkippedBan} from '../lib/draft-automation';
import {championDisplayName} from '../lib/champion-catalog';
import {useEffect,useState,type ReactNode} from 'react';
import {visiblePreview} from '../lib/draft-preview';
import {useDraftConfirmation} from '../hooks/use-draft-confirmation';
import DraftLockNotice from './draft-lock-notice';
import type {Arena,Match,Team} from '../lib/arena';
import {sequence} from '../lib/arena';
import type {OverlayConfig} from '../lib/overlays';
import {championAsset,championFallback} from '../lib/champion-assets';
import {draftStats,pickNumbers,percent} from '../lib/draft-stats';
import {teamStatsMap,rankText} from '../lib/team-stats';
import {championBalance} from '../lib/patch-balance';
import {seriesGame} from '../lib/scoreboard';
import {draftSeriesHistory} from '../lib/draft-series-history';
import DraftClock from './draft-clock';
function Portrait({id,kind='loading'}:{id:string;kind?:'tiles'|'loading'}){if(isSkippedBan(id))return <span className="bc-skip-symbol">∅</span>;return <img key={id} src={championAsset(id,kind)} alt={id} onError={e=>{const image=e.currentTarget;if(!image.dataset.fallback){image.dataset.fallback='true';image.src=championFallback(id)}else image.style.opacity='0'}}/>}
export default function DraftOverlay({state:s,match:m,blue,red,config:c,header,serverOffset}:{state:Arena;match?:Match;blue?:Team;red?:Team;config:OverlayConfig;header:ReactNode;serverOffset:number}){
 const stats=draftStats(s),teams=s.broadcastStats||teamStatsMap(s),draft=m?.draft||[],step=sequence[draft.length];
 const [now,setNow]=useState(Date.now());useEffect(()=>{const tick=setInterval(()=>setNow(Date.now()),150);return()=>clearInterval(tick)},[]);const preview=visiblePreview(m,now+serverOffset),confirmation=useDraftConfirmation(`${s.activeStage}:${m?.id}:${(m?.scoreA||0)+(m?.scoreB||0)}`,draft),name=(id:string)=>championDisplayName(s.champions,id);
 const bestOf=m?.bestOf||s.bestOf,game=seriesGame(m,bestOf);
 const balanceChampion=bestOf===1?draft.findLast(id=>!isSkippedBan(id)):undefined;
 const balance=bestOf===1?championBalance(balanceChampion,s.championshipPatch||c.draftPatch||'26.22',s.patchCatalog):null;
 function slots(side:string,kind:string){
  return sequence.flatMap(([type,owner],index)=>type===kind&&owner===side?[index]:[]).map((index,position)=>{
   const confirmed=draft[index];
   const candidate=preview?.index===index?preview.champion:undefined;
   const id=confirmed||candidate;
   const status=confirmed?(isSkippedBan(confirmed)?'TEMPO ESGOTADO':kind==='ban'?'BANIDO':'CONFIRMADO'):'PRÉ-SELEÇÃO';
   const classes=['bc-slot',draft.length===index&&'turn',confirmed&&'locked',
    isSkippedBan(id)&&'skipped-ban',!confirmed&&candidate&&'preview'].filter(Boolean).join(' ');
   const numbers=id&&kind==='pick'?pickNumbers(stats,id):null;
   return (
    <div className={classes} key={index}>
     {id?<Portrait id={id} kind={kind==='pick'?'loading':'tiles'}/>:<span>{kind==='pick'?'PICK':'BAN'} {position+1}</span>}
     {id&&kind==='pick'&&<>
      <small className="bc-pick-number">{status}</small>
      <div>
       <b className={name(id).length>11?'bc-pick-long-name':undefined}>{name(id)}</b>
       {numbers&&<div className="bc-pick-rates">
        <span><small>WINRATE</small><strong>{percent(numbers.winrate)}</strong></span>
        <span><small>PICKRATE</small><strong>{percent(numbers.pickrate)}</strong></span>
       </div>}
      </div>
     </>}
     {id&&kind==='ban'&&<div className="bc-ban-label"><b>{name(id)}</b><small>{status}</small></div>}
    </div>
   );
  });
 }

 const turn=step?.[1]==='a'?blue:red;
 const sideLabel=step?.[1]==='a'?'lado azul':'lado vermelho';
 const draftDone=!!m?.winner||draft.length>=sequence.length;
 const ready=!!m?.a&&!!m?.b&&!draftDone;
 const action=draftDone?'Draft concluído':!ready?'Aguardando os times':m?.draftIssue||m?.timer?.paused?'Draft pausado':!m?.timer&&!draft.length?'Aguardando início':(step?.[0]==='ban'?'Banimento':'Escolha')+' · '+(c.showTeams&&turn?.tag||sideLabel);
 const draftTeams=[['a',blue],['b',red]] as const;
 const seriesHistory=s.draftSeriesHistory?.matchId===m?.id?s.draftSeriesHistory:draftSeriesHistory(s,m);
 return <>
  <header className="bc-draft-top">
   <div className={c.showBrand?'bc-draft-bar':'bc-draft-bar no-brand'}>
    {c.showBrand&&header}
    <div className="bc-draft-feedback">
     <div className="bc-draft-stage">
      <div className="bc-draft-stage-meta">
       {c.showSeries&&<span>{game?(game.complete?'Série encerrada':'Jogo '+game.number)+' · ':''}MD{bestOf}</span>}
       {ready&&<span>Ação {draft.length+1} de {sequence.length}</span>}
      </div>
      <div className="bc-draft-message">
       {confirmation?<DraftLockNotice event={confirmation} name={name} automatic={m?.autoDraft?.some(a=>a.index===confirmation.index)}/>:<strong>{action}</strong>}
      </div>
      <div className="bc-draft-timeline" aria-hidden="true">
       {sequence.map(([kind,side],index)=><i key={index} data-kind={kind} data-side={side} data-state={index<draft.length?'done':index===draft.length&&ready?'current':'waiting'}/>)}
      </div>
     </div>
    </div>
    <DraftClock timer={m?.timer} offset={serverOffset} done={draftDone}/>
   </div>
  </header>
  <div className="bc-draft-sides" data-history-games={seriesHistory?.games.length}>
   {draftTeams.map(([side,t])=>(
    <section key={side} className={ready&&step?.[1]===side?'bc-team-turn':undefined}>
     <h2>
      {c.showEmblems&&<span className="bc-draft-emblem">{t?.photo?<img src={t.photo} alt=""/>:<b>{t?.tag||'TBD'}</b>}</span>}
      {c.showTeams&&<span className="bc-draft-team-name" title={t?.name}>{t?.name||'A definir'}</span>}
      <small>{side==='a'?'Lado azul':'Lado vermelho'}</small>
     </h2>
     <div className="bc-picks" aria-label="Escolhas">{slots(side,'pick')}</div>
     <div className="bc-bans" aria-label="Banimentos">{slots(side,'ban')}</div>
     {c.showPlayers&&<div className="bc-roster">
      {['TOP','JUNGLE','MID','ADC','SUPPORT'].map(role=>{
       const p=t&&teams[t.id]?.players.find(player=>player.role===role),rank=p?.solo||p?.flex;
       return <div key={role}>
        <small>{role}</small><b title={p?.nick}>{p?.nick||'A definir'}</b>
        <span className={'bc-player-rank rank-'+(rank?.tier?.toLowerCase()||'none')}>{p?.updatedAt?rankText(rank):'Não sincronizado'}</span>
        {!p?.solo&&p?.flex&&<em>FLEX</em>}
       </div>
      })}
     </div>}
    </section>
   ))}
  </div>
  {seriesHistory&&<section className="bc-fearless-history" aria-label="Histórico do Fearless">
   <div className="bc-fearless-history-heading"><strong>Fearless</strong><span>Histórico da série</span></div>
   <div className="bc-fearless-games" data-games={seriesHistory.games.length}>
    {seriesHistory.games.map(game=><section key={game.number} className="bc-fearless-game" aria-label={`Jogo ${game.number}`}>
     <h3>Jogo {game.number}</h3>
     {([{label:'Bloqueados',ids:game.picks},{label:'Banidos',ids:game.bans}]).map(({label,ids})=><div className="bc-fearless-row" key={label}>
      <span>{label}</span>
      <div className="bc-fearless-portraits">
       {ids.length?ids.map((id,index)=><span key={`${id}:${index}`} title={name(id)} aria-label={name(id)}><Portrait id={id} kind="tiles"/></span>):<small>—</small>}
      </div>
     </div>)}
    </section>)}
   </div>
  </section>}
  {balance&&<div className={'bc-draft-insight bc-balance-insight balance-'+balance.kind}>
   <div className="bc-balance-champion">
    {balanceChampion&&<Portrait id={balanceChampion} kind="tiles"/>}
    <span><small>Balanceamento · Summoner’s Rift</small><b>{balanceChampion?name(balanceChampion):'Notas do patch'}</b></span>
   </div>
   <div className="bc-balance-detail"><span className="bc-balance-badge">{balance.label}</span><p>{balance.summary}</p></div>
   <div className="bc-balance-source"><strong>Patch {balance.patch}</strong><small>Notas oficiais Riot</small></div>
  </div>}
 </>
}
