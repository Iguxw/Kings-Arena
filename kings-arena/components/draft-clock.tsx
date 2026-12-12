'use client';
import {useEffect,useState} from 'react';
import {Clock3,Pause,Play,RotateCcw} from 'lucide-react';
import type {DraftTimer} from '../lib/draft-timer';
import {timerRemaining} from '../lib/draft-timer';
export default function DraftClock({timer,offset=0,done=false,initialSeconds=45}:{timer?:DraftTimer;offset?:number;done?:boolean;initialSeconds?:number}){
 const [now,setNow]=useState(Date.now());useEffect(()=>{setNow(Date.now());const interval=setInterval(()=>setNow(Date.now()),100);return()=>clearInterval(interval)},[]);
 const ms=timer?timerRemaining(timer,now+offset):initialSeconds*1000,seconds=Math.ceil(ms/1000),expired=!!timer&&!timer.paused&&ms<=0;
 return <div className={`draft-clock ${expired?'expired':timer?.paused?'paused':timer?'running':''} ${!done&&seconds<=5&&timer&&!timer.paused?'urgent':''}`} role="timer" aria-label={done?'Draft concluído':`${seconds} segundos · ${expired?'tempo esgotado':timer?.paused?'pausado':timer?'em andamento':'aguardando início'}`}><div><Clock3 size={18}/><span>{done?'DRAFT CONCLUÍDO':expired?'TEMPO ESGOTADO':timer?.paused?'PAUSADO':timer?'TEMPO DA AÇÃO':'AGUARDANDO INÍCIO'}</span></div><strong>{done?'✓':`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}</strong><div className="clock-progress"><i style={{width:`${done?100:Math.min(100,ms/((timer?.seconds||initialSeconds)*1000)*100)}%`}}/></div></div>
}
export function TimerControls({timer,busy,send,roomId,matchId}:{timer?:DraftTimer;busy:boolean;send:(c:any)=>Promise<boolean>;roomId?:string;matchId?:string}){
 const [seconds,setSeconds]=useState(timer?.seconds||45);const control=(action:string)=>send({type:roomId?'roomTimer':'matchTimer',roomId,matchId,action,seconds});
 return <div className="timer-controls"><label>Segundos por ação<input type="number" min={10} max={120} value={seconds} onChange={e=>setSeconds(Number(e.target.value))}/></label><button className="button" disabled={busy||!Number.isInteger(seconds)||seconds<10||seconds>120} onClick={()=>control('start')}><Clock3 size={14}/>{timer?'Aplicar e reiniciar':'Iniciar cronômetro'}</button>{timer&&<><button className="button" disabled={busy} onClick={()=>control(timer.paused?'resume':'pause')}>{timer.paused?<Play size={14}/>:<Pause size={14}/ >}{timer.paused?'Retomar':'Pausar'}</button><button className="button" disabled={busy} onClick={()=>control('restart')}><RotateCcw size={14}/>Renovar tempo</button></>}<small>No fim do tempo: ban perdido ou pick aleatório. Pausar interrompe a contagem.</small></div>
}
