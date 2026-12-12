'use client';
import {useEffect,useState} from 'react';
import {formatCountdown,countdownTarget,scheduledTarget,calendarValue} from '../lib/countdown';
const countdownUnits = ['Horas', 'Minutos', 'Segundos'] as const;
export default function OverlayCountdown({target,offset=0,scene}:{target:string;offset?:number;scene:string}){
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{setNow(Date.now());const id=setInterval(()=>setNow(Date.now()),200);return()=>clearInterval(id)},[target]);
 const remaining=Math.max(0,Date.parse(target)-now-offset);
 if(!Number.isFinite(remaining))return null;
 const done=remaining===0,formatted=formatCountdown(remaining),digits=formatted.split(':');
 return <div className={done?'bc-countdown done':'bc-countdown'} role="timer" aria-label={'Tempo restante: '+formatted}>
  <small>{done?scene==='next'?'Aguardando início da partida':'Pronto para começar':'Começamos em'}</small>
  <div className="bc-countdown-digits" aria-hidden="true">
   {countdownUnits.map((unit,index)=><div key={unit}><strong>{digits[index]}</strong><span>{unit}</span></div>)}
  </div>
 </div>;
}
export function CountdownSettings({target,onChange}:{target:string;onChange:(target:string)=>void}){
 const [duration,setDuration]=useState('00:15:00'),[date,setDate]=useState(calendarValue(target||new Date().toISOString())),[message,setMessage]=useState('');
 useEffect(()=>{setDate(calendarValue(target||new Date().toISOString()))},[target]);
 function apply(kind:'date'|'duration'){try{onChange(kind==='date'?scheduledTarget(date):countdownTarget(duration));setMessage('Início configurado. Salve esta saída para atualizar o OBS.')}catch(e){setMessage((e as Error).message)}}
 return <fieldset className="countdown-settings"><legend>Data e hora de início</legend><div className="form-row"><label>Dia de início<input type="date" aria-label="Dia de início" value={date.slice(0,10)} onChange={e=>setDate(e.target.value+'T'+(date.split('T')[1]||'20:00:00'))}/></label><label>Hora · 24h (Brasília)<input type="text" aria-label="Hora de início em 24 horas" placeholder="20:30:00" inputMode="numeric" maxLength={8} value={date.split('T')[1]||''} onChange={e=>setDate(date.slice(0,10)+'T'+e.target.value)}/></label></div><button type="button" className="button primary" onClick={()=>apply('date')}>Aplicar data e hora</button><p className="helper">Escolha o dia e o horário no formato 24 horas. O OBS mostra horas, minutos e segundos restantes, inclusive quando faltam mais de 24 horas. Recarregar a fonte mantém o horário programado.</p><details><summary>Iniciar por duração</summary><label>Duração · HH:MM:SS<input aria-label="Duração do cronômetro" value={duration} maxLength={8} placeholder="00:15:00" onChange={e=>setDuration(e.target.value)} inputMode="numeric"/></label><button type="button" className="button" onClick={()=>apply('duration')}>Aplicar tempo a partir de agora</button></details><div className="countdown-settings-actions"><button type="button" className="button" disabled={!target} onClick={()=>{onChange('');setMessage('Cronômetro oculto. Salve esta saída.')}}>Ocultar cronômetro</button></div>{target&&<p className="helper">Início configurado: {new Date(target).toLocaleString('pt-BR',{timeZone:'America/Fortaleza',hour12:false})} · Brasília. Ao terminar, permanece em 00:00:00.</p>}{message&&<p className="notice" role="status">{message}</p>}</fieldset>
}
