'use client';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import type {Arena,Match} from '../lib/arena';
import type {OverlayConfig} from '../lib/overlays';
import {championAsset} from '../lib/champion-assets';
import {advanceInsightDirector,createInsightDirector,restoreInsightDirector,insightMemory,type LiveInsight,CARD_DURATION} from '../lib/live-insights';

export default function LiveOverlay({state:s,match:m,config:c,offline=false}:{state:Arena;match?:Match;config:OverlayConfig;offline?:boolean}){
 const feed=s.liveData,ids=feed?.teams||{blue:m?.draftBlue||m?.a,red:m?.draftRed||m?.b};
 const context=[s.championshipId,s.activeStage,m?.id,m?.scoreA,m?.scoreB,m?.startedAt,ids.blue,ids.red,feed?.snapshot?.players.blue.map(p=>p.champion+':'+p.nick).join('|'),feed?.snapshot?.players.red.map(p=>p.champion+':'+p.nick).join('|')].join('/');
 const current=useRef({feed,context,offline}),director=useRef(createInsightDirector(context,Date.now()));
 current.current={feed,context,offline};
 const [card,setCard]=useState<LiveInsight|null>(null),[leaving,setLeaving]=useState(false);
 useEffect(()=>{
  let restored='',previous='';
  const storageKey=(context:string)=>{let h=2166136261;for(let i=0;i<context.length;i++)h=Math.imul(h^context.charCodeAt(i),16777619);return 'kings-live-insights:v2:'+h.toString(16)};
  const tick=()=>{const {feed,context,offline}=current.current,now=Date.now(),connected=!offline&&feed?.status==='live'&&now-feed.receivedAt<=10000;
   if(restored!==context){try{director.current=restoreInsightDirector(context,now,JSON.parse(localStorage.getItem(storageKey(context))||'null'))}catch{director.current=createInsightDirector(context,now)}restored=context;previous=''}
   director.current=advanceInsightDirector(director.current,feed?.snapshot||null,context,connected,now);
   const fingerprint=JSON.stringify([director.current.shown,director.current.players,director.current.nextAt]);if(connected&&fingerprint!==previous){try{localStorage.setItem(storageKey(context),JSON.stringify(insightMemory(director.current,now)))}catch{}previous=fingerprint}
   setCard(director.current.active);setLeaving(!!director.current.active&&director.current.endAt-now<=450);
  };tick();const timer=setInterval(tick,250);return()=>clearInterval(timer);
 },[]);
 // Waiting, disconnected and expired feeds stay fully transparent in OBS.
 if(!card||offline||director.current.context!==context||feed?.status!=='live')return null;
 return <aside className={`live-insight-card ${card.side}${leaving?' leaving':''}`} key={context+card.id+director.current.endAt} aria-label="Insight automático da partida" style={{'--insight-duration':`${CARD_DURATION}ms`} as CSSProperties}>
  <div className="live-insight-top">
   <span>{c.showBrand&&s.brand?.image&&<img src={s.brand.image} alt=""/>}Destaque do jogador</span>
   <span className="bc-live-label"><i aria-hidden="true"/>AO VIVO</span>
  </div>
  <div className={`live-insight-main${card.champions.length?'':' no-portrait'}`}>
   {card.champions.length>0&&<div className="live-insight-portraits">{card.champions.map((id,i)=><img key={id+i} src={championAsset(id)} alt={id}/>)}</div>}
   <div className="live-insight-copy"><h2>{card.title}</h2>{card.nick&&<b className="live-insight-nick">{card.nick}</b>}<p>{card.detail}</p></div>
   <strong className="live-insight-metric">{card.value}<small>{card.unit}</small></strong>
  </div>
  <footer title={card.basis}>{card.basis}</footer><div className="live-insight-progress"/>
 </aside>;
}
