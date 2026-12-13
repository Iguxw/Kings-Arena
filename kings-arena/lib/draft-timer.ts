export type DraftTimer={seconds:number;deadline:number|null;remaining:number;paused:boolean};
export function timerSeconds(value:any){if(!Number.isInteger(value)||value<10||value>120)throw Error('Escolha de 10 a 120 segundos por ação.');return value as number;}
export function startTimer(seconds=45,now=Date.now()):DraftTimer{return {seconds:timerSeconds(seconds),deadline:now+seconds*1000,remaining:seconds*1000,paused:false}}
export function timerRemaining(timer:DraftTimer,now=Date.now()){return Math.max(0,timer.paused?timer.remaining:(timer.deadline||now)-now)}
export function assertTimer(timer?:DraftTimer,now=Date.now()){if(!timer)return;if(timer.paused)throw Error('Draft pausado pelo organizador.');if(timerRemaining(timer,now)<=0)throw Error('Tempo esgotado. Aguarde a decisão do organizador.');}
// The room waits briefly for confirmations that were already on their way.
export const CAPTAIN_CONFIRM_GRACE_MS=5000;
export function assertCaptainTimer(timer:DraftTimer|undefined,receivedAt:number){
 if(!timer||timer.paused||!timer.deadline)return assertTimer(timer,receivedAt);
 if(receivedAt>=timer.deadline+CAPTAIN_CONFIRM_GRACE_MS)assertTimer(timer,receivedAt);
}
export function controlTimer(timer:DraftTimer|undefined,action:string,seconds?:number,now=Date.now()):DraftTimer{if(action==='start')return startTimer(seconds??timer?.seconds??45,now);if(!timer)throw Error('Inicie o cronômetro primeiro.');if(action==='pause')return {...timer,remaining:timerRemaining(timer,now),deadline:null,paused:true};if(action==='resume')return {...timer,deadline:now+(timer.remaining>0?timer.remaining:timer.seconds*1000),paused:false};if(action==='restart')return startTimer(timer.seconds,now);throw Error('Controle de tempo inválido.');}
export function stopTimer(timer:DraftTimer):DraftTimer{return {...timer,deadline:null,remaining:0,paused:true};}
