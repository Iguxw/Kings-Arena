export function formatCountdown(ms:number){const seconds=Math.max(0,Math.ceil(ms/1000));return [Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}
export function countdownTarget(value:string,now=Date.now()){const m=/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/.exec(value);if(!m)throw Error('Use HH:MM:SS, de 00:00:00 até 23:59:59.');return new Date(now+(Number(m[1])*3600+Number(m[2])*60+Number(m[3]))*1000).toISOString()}
// Brasília stays UTC-03; never interpret the operator's computer timezone.
export function scheduledTarget(value:string,now=Date.now()){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value))throw Error('Escolha o dia e a hora de início.');
 const iso=new Date(value+'-03:00');
 if(!Number.isFinite(iso.getTime())||calendarValue(iso.toISOString())!==(value.length===16?value+':00':value))throw Error('Data ou hora inválida.');
 if(iso.getTime()<=now)throw Error('Escolha uma data e hora no futuro.');
 return iso.toISOString();
}
export function calendarValue(iso:string){if(!iso||!Number.isFinite(Date.parse(iso)))return '';return new Date(Date.parse(iso)-3*3600000).toISOString().slice(0,19)}
