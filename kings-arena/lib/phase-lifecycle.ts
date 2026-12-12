import type {Arena} from './arena';
import {controlTimer} from './draft-timer.ts';
export function pausePhase(s:Arena,id=s.activeStage||'main',now=Date.now()){
 const matches=[...(id===(s.activeStage||'main')?s.matches:[]),...(s.stages?.find(p=>p.id===id)?.matches||[])];
 for(const m of matches){delete m.preview;if(m.timer&&!m.timer.paused)m.timer=controlTimer(m.timer,'pause',undefined,now);}
 for(const r of s.rooms||[])if(r.stageId===id&&r.timer&&!r.timer.paused)r.timer=controlTimer(r.timer,'pause',undefined,now);
}
