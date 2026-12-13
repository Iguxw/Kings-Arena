import type {LiveSnapshot} from './live-game';
type Side='blue'|'red';
export type LiveInsight={id:string;side:Side;kind:string;title:string;value:string;unit:string;detail:string;basis:string;priority:number;champions:string[];nick?:string};
export type InsightSample={snapshot:LiveSnapshot;at:number};
export const CARD_DURATION=9000,CARD_GAP=180000,CARD_INITIAL_DELAY=15000;
const sides=['blue','red'] as const;
const pct=(n:number,d:number)=>Math.min(100,Math.round(n/d*100));
const decimal=(n:number)=>n.toFixed(1).replace('.',',');
const family=(kind:string)=>{
 if(kind.startsWith('farm-')||kind==='pace')return 'farm';
 if(kind.startsWith('level-'))return 'levels';
 if(kind==='survival'||kind==='deathless')return 'survival';
 return 'fights';
};

// Descriptive calculations only: no inferred damage, gold, objectives or win odds.
export function liveInsights(s:LiveSnapshot,history:InsightSample[]=[]):LiveInsight[]{
 if(s.gameTime<120)return [];
 const out:LiveInsight[]=[];
 for(const side of sides){
  const players=s.players[side],kills=s.kills[side];
  const other=side==='blue'?'red':'blue';
  const totalAssists=players.reduce((sum,p)=>sum+p.assists,0);
  const mostAssists=[...players].sort((a,b)=>b.assists-a.assists)[0];
  if(mostAssists&&mostAssists.assists>=10&&totalAssists>=20&&pct(mostAssists.assists,totalAssists)>=45){
   out.push({id:`assist-share:${side}`,side,kind:'assist-share',title:'Assistências do time',
    value:String(pct(mostAssists.assists,totalAssists)),unit:'%',nick:mostAssists.nick,champions:[mostAssists.champion],
    detail:'das assistências da equipe',basis:`${mostAssists.assists} de ${totalAssists} assistências somadas`,priority:89});
  }
  for(const player of players){
   const opponents=s.players[other].filter(p=>p.role===player.role);
   const gap=opponents.length===1?player.level-opponents[0].level:0;
   if(s.gameTime>=480&&player.role!=='SEM ROTA'&&players.filter(p=>p.role===player.role).length===1&&gap>=2){
    out.push({id:`level-lead:${side}:${player.champion}`,side,kind:'level-lead',title:'Vantagem de nível',
     value:'+'+gap,unit:'níveis',nick:player.nick,champions:[player.champion],detail:'sobre o rival de rota',
     basis:`Nível ${player.level} contra ${opponents[0].level}`,priority:92});
   }
   if(s.gameTime>=900&&!player.dead&&player.deaths===0&&s.kills[other]>=10&&player.kills+player.assists>=5){
    out.push({id:`deathless:${side}:${player.champion}`,side,kind:'deathless',title:'Intacto sob pressão',
     value:String(Math.floor(s.gameTime/60)),unit:'min',nick:player.nick,champions:[player.champion],detail:'sem morrer desde o início',
     basis:`${player.kills+player.assists} participações · ${s.kills[other]} abates do adversário`,priority:96});
   }
  }
  if(kills>=6){
   const involved=[...players].sort((a,b)=>(b.kills+b.assists)-(a.kills+a.assists))[0];
   const share=involved?pct(involved.kills+involved.assists,kills):0;
   if(involved&&share>=85&&involved.kills+involved.assists>=12)out.push({id:`participation:${side}`,side,kind:'participation',title:'No centro das jogadas',value:String(share),unit:'%',nick:involved.nick,champions:[involved.champion],detail:'de participação nos abates',basis:`${involved.kills+involved.assists} participações em ${kills} abates`,priority:80+share/10});
   const carry=[...players].sort((a,b)=>b.kills-a.kills)[0];
   if(carry&&carry.kills>=8&&pct(carry.kills,kills)>=60)out.push({id:`kill-share:${side}`,side,kind:'kill-share',title:'Eliminações concentradas',value:String(pct(carry.kills,kills)),unit:'%',nick:carry.nick,champions:[carry.champion],detail:'dos abates do time',basis:`${carry.kills} dos ${kills} abates da equipe`,priority:65});
   const adc=players.find(p=>p.role==='ADC'),support=players.find(p=>p.role==='SUPPORT');
   if(adc&&support&&adc.kills+support.kills>=6&&pct(adc.kills+support.kills,kills)>=60)out.push({id:`bot:${side}`,side,kind:'bot',title:'Peso da dupla do bot',value:String(pct(adc.kills+support.kills,kills)),unit:'%',champions:[adc.champion,support.champion],detail:'dos abates vêm de ADC e suporte',basis:`${adc.kills+support.kills} dos ${kills} abates · sem somar assistências`,priority:70});
   const involvement=players.reduce((n,p)=>n+p.kills+p.assists,0)/kills;
   if(kills>=8&&involvement>=3.4&&involvement<=5)out.push({id:`collective:${side}`,side,kind:'collective',title:'Envolvimento coletivo',value:decimal(involvement),unit:'jogadores',champions:[],detail:'envolvidos, em média, por abate da equipe',basis:`(Abates + assistências) dos 5 jogadores ÷ ${kills} abates`,priority:60});
  }
  const core=players.filter(p=>['TOP','JUNGLE','MID','ADC'].includes(p.role)),cs=core.reduce((n,p)=>n+p.cs,0),farm=[...core].sort((a,b)=>b.cs-a.cs);
  if(core.length===4&&new Set(core.map(p=>p.role)).size===4&&cs>=500&&farm[0].cs/cs>=.4&&farm[0].cs-farm[1].cs>=60)out.push({id:`farm-share:${side}`,side,kind:'farm-share',title:'Distribuição de farm',value:String(pct(farm[0].cs,cs)),unit:'%',nick:farm[0].nick,champions:[farm[0].champion],detail:'do farm entre top, jungle, mid e ADC',basis:`${farm[0].cs} de ${cs} tropas e monstros · suporte excluído`,priority:55});
  const fast=[...core].sort((a,b)=>b.cs-a.cs)[0];
  if(fast&&s.gameTime>=720&&fast.cs/(s.gameTime/60)>=10.5)out.push({id:`pace:${side}`,side,kind:'pace',title:'Ritmo de farm',value:decimal(fast.cs/(s.gameTime/60)),unit:'/ min',nick:fast.nick,champions:[fast.champion],detail:'tropas e monstros por minuto de partida',basis:'Média desde o início do jogo · inclui a jungle',priority:50});
 }
 const prior=(seconds:number)=>history.find(h=>s.gameTime-h.snapshot.gameTime>=seconds-2&&s.gameTime-h.snapshot.gameTime<=seconds+12)?.snapshot;
 const recent=prior(120),long=prior(480);
 for(const side of sides)for(const p of s.players[side]){
  const before=recent?.players[side].find(x=>x.champion===p.champion&&x.nick===p.nick);
  if(before&&recent&&recent.gameTime>=300){
   const seconds=s.gameTime-recent.gameTime,gained=p.cs-before.cs,rate=gained/(seconds/60),average=before.cs/(recent.gameTime/60);
   const assists=p.assists-before.assists;
   if(assists>=4&&p.deaths===before.deaths){
    out.push({id:`assist-surge:${side}:${p.champion}`,side,kind:'assist-surge',title:'Sequência de assistências',
     value:'+'+assists,unit:'assist.',nick:p.nick,champions:[p.champion],detail:'sem morrer no recorte',
     basis:`${assists} assistências nos últimos ${Math.round(seconds)}s`,priority:97});
   }
   if(gained>=30&&rate>=12&&average>=3&&rate>=average*1.35)out.push({id:`farm-acceleration:${side}:${p.champion}`,side,kind:'farm-acceleration',title:'Aceleração de farm',value:'+'+Math.round((rate/average-1)*100),unit:'%',nick:p.nick,champions:[p.champion],detail:'no ritmo de farm em relação à média anterior',basis:`${gained} tropas e monstros nos últimos ${Math.round(seconds)}s · ${decimal(rate)}/min`,priority:94});
   const other:Side=side==='blue'?'red':'blue',opponents=s.players[other].filter(x=>x.role===p.role),past=recent.players[other].filter(x=>x.role===p.role);
   if(p.role!=='SEM ROTA'&&opponents.length===1&&past.length===1&&opponents[0].champion===past[0].champion){
    const deficit=past[0].cs-before.cs,current=opponents[0].cs-p.cs,recovered=deficit-current;
    if(deficit>=40&&recovered>=30)out.push({id:`farm-recovery:${side}:${p.champion}`,side,kind:'farm-recovery',title:'Recuperação de farm',value:String(recovered),unit:'de diferença',nick:p.nick,champions:[p.champion],detail:'recuperados contra o rival de rota',basis:`Diferença: ${deficit} para ${current} · últimos ${Math.round(seconds)}s`,priority:104});
    const levels=p.level-before.level,opponentLevels=opponents[0].level-past[0].level;
    if(before.level>=8&&levels>=2&&opponentLevels>=0&&levels-opponentLevels>=2)out.push({id:`level-pace:${side}:${p.champion}`,side,kind:'level-pace',title:'Evolução acelerada',value:'+'+levels,unit:'níveis',nick:p.nick,champions:[p.champion],detail:'ganhos no recorte recente',basis:`Adversário: +${opponentLevels} níveis · últimos ${Math.round(seconds)}s`,priority:93});
   }
  }
  const earlier=long?.players[side].find(x=>x.champion===p.champion&&x.nick===p.nick);
  if(long&&earlier&&!p.dead&&p.deaths===earlier.deaths){const involved=p.kills+p.assists-earlier.kills-earlier.assists;if(involved>=8)out.push({id:`survival:${side}:${p.champion}`,side,kind:'survival',title:'Impacto sem cair',value:'8',unit:'minutos',nick:p.nick,champions:[p.champion],detail:'sem morrer no recorte',basis:`${involved} participações em abates nesse intervalo`,priority:98})}
 }
 const old=history.find(h=>s.gameTime-h.snapshot.gameTime>=118&&s.gameTime-h.snapshot.gameTime<=130);
 if(old){
  const blue=s.kills.blue-old.snapshot.kills.blue,red=s.kills.red-old.snapshot.kills.red;
  if(blue>=0&&red>=0&&Math.abs(blue-red)>=3){const side:Side=blue>red?'blue':'red';out.push({id:`recent:${side}`,side,kind:'recent',title:'Ritmo dos últimos 2 minutos',value:`${Math.max(blue,red)} : ${Math.min(blue,red)}`,unit:'abates',champions:[],detail:'saldo favorável neste recorte da partida',basis:`Janela observada de ${Math.round(s.gameTime-old.snapshot.gameTime)} segundos`,priority:100});}
 }
 return out.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
}

export type InsightDirector={context:string;history:InsightSample[];lastAt:number;lastGameTime:number;active:LiveInsight|null;endAt:number;nextAt:number;shown:Record<string,number>;lastSide:Side|null;players:Record<string,{lastAt:number;count:number}>};
export function createInsightDirector(context:string,now:number):InsightDirector{return {context,history:[],lastAt:0,lastGameTime:0,active:null,endAt:0,nextAt:now+CARD_INITIAL_DELAY,shown:{},lastSide:null,players:{}}}
// Windows use game time and require an unbroken feed. Display uses elapsed wall time.
export function advanceInsightDirector(d:InsightDirector,s:LiveSnapshot|null,context:string,connected:boolean,now:number):InsightDirector{
 const changed=context!==d.context||!!s&&s.gameTime<d.lastGameTime-2;
 if(changed)d=createInsightDirector(context,now);
 if(!connected||!s)return {...createInsightDirector(context,now),shown:d.shown,lastSide:d.lastSide,players:d.players,nextAt:Math.max(d.nextAt,now+CARD_INITIAL_DELAY),lastGameTime:d.lastGameTime};
 if(d.lastAt&&now-d.lastAt>10000)d={...createInsightDirector(context,now),shown:d.shown,lastSide:d.lastSide,players:d.players,nextAt:Math.max(d.nextAt,now+CARD_INITIAL_DELAY),lastGameTime:d.lastGameTime};
 if(d.history.length&&s.gameTime-d.lastGameTime>12)d={...createInsightDirector(context,now),shown:d.shown,lastSide:d.lastSide,players:d.players,nextAt:Math.max(d.nextAt,now+CARD_INITIAL_DELAY),lastGameTime:d.lastGameTime};
 if(s.gameTime!==d.lastGameTime||!d.history.length){const keep=d.history.filter(h=>s.gameTime-h.snapshot.gameTime<=612),record=!keep.length||s.gameTime-keep[keep.length-1].snapshot.gameTime>=5;d={...d,history:(record?[...keep,{snapshot:s,at:now}]:keep).slice(-125),lastGameTime:s.gameTime};}
 d={...d,lastAt:now};
 if(d.active&&now<d.endAt)return d;
 if(d.active)d={...d,active:null,nextAt:now+CARD_GAP};
 if(now<d.nextAt)return d;
 const playerKey=(i:LiveInsight)=>`${i.side}:${i.champions.join(',')}:${i.nick}`,factKey=(i:LiveInsight)=>`${i.kind}:${playerKey(i)}`;
 const entries=Object.entries(d.shown).sort((a,b)=>b[1]-a[1]);
 const usedKinds=new Set(entries.map(([key])=>key.split(':',1)[0]));
 const lastKind=entries[0]?.[0].split(':',1)[0];
 const lastFamily=lastKind?family(lastKind):null;
 const eligible=liveInsights(s,d.history).filter(i=>{
  if(!i.nick||usedKinds.has(i.kind))return false;
  const p=d.players[playerKey(i)];
  return !p||p.count<2&&now-p.lastAt>=600000;
 });
 const varied=eligible.filter(i=>family(i.kind)!==lastFamily);
 const pool=varied.length?varied:eligible;
 const next=pool.find(i=>i.side!==d.lastSide)||pool[0];
 return next?{...d,active:next,endAt:now+CARD_DURATION,nextAt:now+CARD_DURATION+CARD_GAP,lastSide:next.side,shown:{...d.shown,[factKey(next)]:now},players:{...d.players,[playerKey(next)]:{lastAt:now,count:(d.players[playerKey(next)]?.count||0)+1}}}:d;
}

// Persist only suppression metadata, never game frames or connection credentials.
export function restoreInsightDirector(context:string,now:number,saved:any):InsightDirector{
 const d=createInsightDirector(context,now);
 if(!saved||saved.context!==context||!Number.isFinite(saved.savedAt)||now-saved.savedAt>43200000||saved.savedAt>now+60000||!saved.shown||!saved.players||Object.keys(saved.shown).length>200||Object.keys(saved.players).length>30)return d;
 const shown=Object.fromEntries(Object.entries(saved.shown).filter(([k,v])=>k.length<300&&typeof v==='number'&&Number.isFinite(v)&&v<=now+60000));
 const players=Object.fromEntries(Object.entries(saved.players).filter(([k,p]:[string,any])=>k.length<260&&p&&Number.isFinite(p.lastAt)&&p.lastAt<=now+60000&&Number.isInteger(p.count)&&p.count>=1&&p.count<=2));
 return {...d,shown:shown as Record<string,number>,players:players as InsightDirector['players'],nextAt:Number.isFinite(saved.nextAt)?Math.max(d.nextAt,Math.min(saved.nextAt,now+CARD_GAP)):d.nextAt,lastGameTime:Number.isFinite(saved.lastGameTime)?saved.lastGameTime:0};
}
export function insightMemory(d:InsightDirector,now:number){return {context:d.context,savedAt:now,shown:d.shown,players:d.players,nextAt:d.nextAt,lastGameTime:d.lastGameTime}}
