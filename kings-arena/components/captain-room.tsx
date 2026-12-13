'use client';
import {nextPollDelay} from '../lib/polling';
import {mergeChampionCatalog,championDisplayName} from '../lib/champion-catalog';
import {championSnapshotCatalog} from '../lib/champion-snapshot';
import DraftBoard from './draft-board';
import {useEffect,useState,useRef,useMemo} from 'react';
import {mergeDraftReceipt,mergeRoomReply,mergeRoomHeartbeat} from '../lib/room-client';
import {CAPTAIN_CONFIRM_GRACE_MS} from '../lib/draft-timer';
import {isSkippedBan} from '../lib/draft-automation';
import {sequence} from '../lib/arena';
import {Crown,Swords,Shield,RefreshCw} from 'lucide-react';
function randomHex(byteLength:number){return Array.from(crypto.getRandomValues(new Uint8Array(byteLength)),value=>value.toString(16).padStart(2,'0')).join('')}
export default function CaptainRoom(){
 const [link,setLink]=useState(''),[session,setSession]=useState(''),[data,setData]=useState<any>(null),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[champions,setChampions]=useState<any[]>(championSnapshotCatalog.map(c=>({...c}))),[offline,setOffline]=useState(false),[latency,setLatency]=useState(0),[confirmLatency,setConfirmLatency]=useState<number|null>(null),dataRef=useRef<any>(null),actionInFlight=useRef(false),refreshRef=useRef<()=>Promise<void>>(async()=>{}),etagRef=useRef('');
 function apply(d:any,sent:number,measureClock=true){const merged=mergeRoomReply(dataRef.current,d,sent,Date.now(),measureClock);dataRef.current=merged;setData(merged)}
 useEffect(()=>{function open(){const token=location.hash.slice(1);dataRef.current=null;etagRef.current='';setData(null);setMessage('');setOffline(false);if(!/^[a-f0-9]{64}$/.test(token)){setLink('');setSession('');if(token)setMessage('Link incompleto ou inválido. Abra o endereço enviado pelo organizador.');return}setLink(token);let saved;try{saved=JSON.parse(localStorage.getItem('captain:'+token)||'null')}catch{}if(!saved||!/^[a-f0-9]{64}$/.test(saved.key||'')){saved={key:randomHex(32),team:''};try{localStorage.setItem('captain:'+token,JSON.stringify(saved))}catch{}}setSession(saved.key)}open();window.addEventListener('hashchange',open);return()=>window.removeEventListener('hashchange',open)},[]);
 useEffect(()=>{
  if(!link||!session)return;let live=true,running=false,timer:ReturnType<typeof setTimeout>,failures=0,terminal=false,retryAt=0;const controller=new AbortController();etagRef.current='';
  async function read(){if(!live||running||terminal||Date.now()<retryAt)return;running=true;const sent=Date.now();try{
   const r=await fetch('/api/room',{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]),headers:{'X-Room-Link':link,'X-Captain-Key':session,...(etagRef.current&&dataRef.current?{'If-None-Match':etagRef.current}:{})},cache:'no-store'});
   if(r.status===304){if(live&&dataRef.current){const next=mergeRoomHeartbeat(dataRef.current,r.headers.get('X-Arena-Server-Time'),sent,Date.now());dataRef.current=next;setData(next);setLatency(Date.now()-sent);setOffline(false);setMessage(old=>old.startsWith('Reconectando à sala.')?'':old);failures=0}return}
   if([401,403,404].includes(r.status)){if(live){failures++;terminal=[401,403].includes(r.status);etagRef.current='';dataRef.current=null;setData(null);setMessage('Sala encerrada, acesso revogado ou link inválido. Solicite o link atual ao organizador.');setOffline(true)}return}
   if(r.status===429)retryAt=Date.now()+Math.min(60000,Math.max(1,Number(r.headers.get('Retry-After'))||60))*1000;
   const d:any=await r.json();if(!r.ok)throw Error(d.error);if(live){retryAt=0;etagRef.current=r.headers.get('ETag')||'';apply(d,sent);setLatency(Date.now()-sent);setOffline(false);setMessage(old=>old.startsWith('Reconectando à sala.')?'':old);failures=0}
  }catch(e){if(live){failures++;setMessage('Reconectando à sala. O servidor ainda pode receber sua confirmação.');setOffline(true)}}finally{running=false}}
  async function loop(){const sent=Date.now();await read();if(live&&!terminal)timer=setTimeout(loop,retryAt>Date.now()?retryAt-Date.now():failures?Math.min(5000,700*2**failures):nextPollDelay(sent,Date.now(),document.hidden?1200:dataRef.current?.room.phase==='drafting'?300:1000))}
  refreshRef.current=read;void loop();const focus=()=>{void read()};window.addEventListener('focus',focus);window.addEventListener('online',focus);return()=>{live=false;clearTimeout(timer);controller.abort();window.removeEventListener('focus',focus);window.removeEventListener('online',focus)};
 },[link,session]);
 useEffect(()=>{let live=true;fetch('https://ddragon.leagueoflegends.com/api/versions.json',{signal:AbortSignal.timeout(8000)}).then(r=>r.json()).then((v:any)=>fetch(`https://ddragon.leagueoflegends.com/cdn/${v[0]}/data/pt_BR/champion.json`,{signal:AbortSignal.timeout(8000)})).then(r=>r.json()).then((d:any)=>{if(live)setChampions(Object.values(d.data).map((c:any)=>({id:c.id,name:c.name})))}).catch(()=>{});return()=>{live=false}},[]);
 async function act(c:any){
  if(actionInFlight.current)return false;
  actionInFlight.current=true;
  setBusy(true);setMessage('');
  const sent=Date.now(),draft=c.type==='draft';
  const payload=draft?{...c,receiptOnly:true}:c;
  const request=()=>fetch('/api/room',{
   method:'POST',signal:AbortSignal.timeout(draft?4000:10000),
   headers:{'Content-Type':'application/json','X-Room-Link':link,'X-Captain-Key':session},
   body:JSON.stringify(payload),
  });
  try{
   let response:Response|undefined;
   try{response=await request()}catch(error){if(!draft||location.hash.slice(1)!==link)throw error}
   if(draft&&(!response||response.status===503)&&location.hash.slice(1)===link){
    setMessage('Reconectando e conferindo a confirmação…');
    response=await request();
   }
   if(!response||location.hash.slice(1)!==link)return false;
   const reply:any=await response.json();
   if(location.hash.slice(1)!==link)return false;
   if(reply.room)apply(reply,sent,false);
   if(!response.ok)throw Error(reply.error);
   if(reply.receipt){
    const merged=mergeDraftReceipt(dataRef.current,reply);
    dataRef.current=merged;setData(merged);
   }
   if(draft)setConfirmLatency(Date.now()-sent);
   setMessage(draft?sequence[c.index]?.[0]==='ban'?'Banimento confirmado.':'Escolha confirmada.':'');
   setOffline(false);
   if(c.type==='claim')try{localStorage.setItem('captain:'+link,JSON.stringify({key:session,team:c.teamId}))}catch{}
   return true;
  }catch(e){
   if(location.hash.slice(1)===link){
    setMessage(e instanceof Error&&['TimeoutError','AbortError'].includes(e.name)?'A confirmação demorou. Conferindo o estado da sala…':e instanceof Error?e.message:'Não foi possível confirmar. Confira o estado da sala.');
    await refreshRef.current();
   }
   return false;
  }finally{actionInFlight.current=false;setBusy(false)}
 }
 useEffect(()=>{if(data?.room.phase==='drafting')document.querySelector('.draft-workspace')?.scrollIntoView({behavior:'smooth',block:'start'})},[data?.room.phase]);
 useEffect(()=>{const original=document.title;return()=>{document.title=original}},[]);
 useEffect(()=>{const r=data?.room;if(!r)return;const step=sequence[r.draft.length],seat=r.seats.find((x:any)=>x.teamId===data.myTeam),mine=r.phase==='drafting'&&data.active&&step&&seat?.side===(step[1]==='a'?'blue':'red');document.title=mine?`SUA VEZ · ${step[0]==='ban'?'BAN':'PICK'} · Kings Arena`:`${r.phase==='drafting'?'Draft em andamento':'Sala dos capitães'} · Kings Arena`},[data?.room.phase,data?.room.draft.length,data?.myTeam,data?.active]);
 const catalog=useMemo(()=>mergeChampionCatalog(champions,data?.champions),[champions,data?.champions]);
 if(!data)return <div className="loading"><Crown size={40}/><h2>SALA DOS CAPITÃES</h2><p>{message||'Conectando à série…'}</p>{!link&&<p>Abra o link completo enviado pelo organizador, incluindo o trecho depois de #.</p>}</div>;
 const r=data.room,myTeam=data.myTeam||'',seat=r.seats.find((x:any)=>x.teamId===myTeam),step=sequence[r.draft.length],turn=step&&seat?.side===(step[1]==='a'?'blue':'red'),team=(id:string)=>data.teams.find((t:any)=>t.id===id);
 return <div className={`captain-shell phase-${r.phase}`} style={{'--brand-primary':data.brand?.accent||'#c5a365'} as any}><header><div className="bc-brand">{data.brand?.image?<img className="bc-championship-logo" src={data.brand.image} alt={data.brand?.name||'Campeonato'}/>:<Crown/>}{data.brand?.name||'KINGS ARENA'} <span>SALA DOS CAPITÃES</span></div><span className="badge gold">MD{r.bestOf} · {r.mode.toUpperCase()}</span></header><main><p className="eyebrow">{data.title}</p><h1>Sala de draft</h1><p className="helper">Mantenha este link e este navegador durante toda a série. O organizador libera cada jogo. Não compartilhe a identificação salva do seu navegador.</p><div className="captain-score">{data.teams.map((t:any)=><div key={t.id}>{t.photo?<img src={t.photo} alt={t.name}/>:<Shield/>}<h2>{t.name}</h2><strong>{r.games.filter((g:any)=>g.winner===t.id).length}</strong></div>)}</div><div className="notice">{!data.active?'Esta etapa está inativa. Aguarde o organizador.':r.phase==='complete'?'Série encerrada. Obrigado por competir.':r.phase==='waiting'?`Jogo ${r.games.length+1}: escolha os lados e aguarde aprovação do organizador.`:r.phase==='result'?'Draft concluído. Aguarde o resultado e a liberação do próximo jogo.':`${step?.[0]==='ban'?'BANIMENTO':'ESCOLHA'} · vez do lado ${step?.[1]==='a'?'AZUL':'VERMELHO'}`}</div><div className={`captain-connection ${offline?'offline':latency>1200?'slow':''}`} role="status"><i/>{offline?'Reconectando':`${latency>1200?'Conexão lenta':'Conectado'} · ${latency} ms`}<span>{r.seconds||45}s por ação · {CAPTAIN_CONFIRM_GRACE_MS/1000}s de margem para confirmação · Ban perdido / pick aleatório no tempo esgotado</span>{confirmLatency!==null&&<span>Última confirmação: {confirmLatency} ms</span>}</div>{r.draftIssue&&<p className="notice" role="alert">{r.draftIssue}</p>}{message&&<p className="notice" role="status">{message}</p>}{offline&&<p className="notice">A consulta da sala falhou. Se ainda for sua vez, você pode enviar a escolha já selecionada.</p>}<details className="captain-setup" open={r.phase==='waiting'}><summary>Capitães e escolha dos lados</summary><div className="captain-choices">{r.seats.map((x:any)=><section className="panel" key={x.teamId}><h3>{team(x.teamId)?.name}</h3><p className="helper">{x.claimed?(myTeam===x.teamId?'Seu time':'Vaga ocupada'):'Aguardando capitão'}</p><button className="button primary" disabled={busy||offline||!data.active||r.phase!=='waiting'||x.claimed&&myTeam!==x.teamId} onClick={()=>act({type:'claim',teamId:x.teamId})}>{myTeam===x.teamId?'Reconectar meu time':'Sou o capitão deste time'}</button>{myTeam===x.teamId&&x.claimed&&<div className="side-buttons">{['blue','red'].map(side=><button className={`button ${x.side===side?'primary':''}`} key={side} disabled={busy||offline||r.phase!=='waiting'||!data.active} onClick={()=>act({type:'side',side})}>{side==='blue'?'Lado azul':'Lado vermelho'}</button>)}</div>}<small className="block">Lado escolhido: {x.side==='blue'?'Azul':x.side==='red'?'Vermelho':'a definir'}</small></section>)}</div></details><DraftBoard draft={r.draft} automatic={r.autoDraft} catalog={catalog} locked={data.locked} blue={team(r.seats.find((x:any)=>x.side==='blue')?.teamId)||data.teams[0]} red={team(r.seats.find((x:any)=>x.side==='red')?.teamId)||data.teams[1]} players={data.players||[]} canAct={!!turn&&data.active} confirmationGraceMs={CAPTAIN_CONFIRM_GRACE_MS} busy={busy} onConfirm={(champion,index)=>act({type:'draft',champion,index,gameNumber:r.games.length+1,turnDeadline:r.timer?.deadline})} onPreview={async(champion,index,signal)=>{const sent=Date.now(),response=await fetch('/api/room',{method:'POST',signal,headers:{'Content-Type':'application/json','X-Room-Link':link,'X-Captain-Key':session},body:JSON.stringify({type:'preview',champion,index,gameNumber:r.games.length+1})});if(response.ok&&location.hash.slice(1)===link){const d:any=await response.json();if(d.room)apply(d,sent,false)}}} timer={r.timer} offset={data.serverOffset||0} phase={r.phase} defaultSeconds={r.seconds||45}/><section className="panel captain-history"><h3>Histórico da série</h3>{r.games.length?r.games.map((g:any)=><div key={g.number}><b>Jogo {g.number} · Vitória de {g.teams.find((t:any)=>t.id===g.winner)?.name}</b><p className="helper">Azul: {team(g.blue)?.tag} · Vermelho: {team(g.red)?.tag} · {new Date(g.finishedAt).toLocaleString('pt-BR')}</p><small>{g.draft.map((id:string,i:number)=>`${sequence[i][0]}: ${isSkippedBan(id)?'Ban perdido':championDisplayName(data.champions,id)}`).join(' · ')}</small></div>):<p className="helper">Nenhum jogo concluído.</p>}</section></main></div>
}
