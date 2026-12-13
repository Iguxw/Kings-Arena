import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { randomBytes } from 'node:crypto';
export function vpnOrigin(value) {
 const u=new URL(value); const parts=u.hostname.split('.').map(Number);
 if(u.protocol!=='http:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||parts.length!==4||parts.some(n=>!Number.isInteger(n)||n<0||n>255)||!u.port||Number(u.port)<1024)throw Error('Use http://IP-DA-VPN:5173 (IPv4 e porta acima de 1023).');
 const [a,b]=parts; if(!(a===127&&u.hostname==='127.0.0.1'||a===10||a===172&&b>=16&&b<=31||a===192&&b===168||a===100&&b>=64&&b<=127||a===25||a===26))throw Error('Use um IP privado ou de VPN (Tailscale, Hamachi, Radmin).');
 return u.origin;
}
export function readOrigin(){const text=existsSync('.env.local')?readFileSync('.env.local','utf8'):'';const line=text.split(/\r?\n/).find(l=>l.startsWith('VITE_LOCAL_OUTPUT_ORIGIN='));return vpnOrigin(line?.split('=').slice(1).join('=').trim()||'http://127.0.0.1:5173');}
export function assertAssigned(origin){const ip=new URL(origin).hostname;if(ip!=='127.0.0.1'&&!Object.values(networkInterfaces()).flat().some(a=>a?.family==='IPv4'&&a.address===ip))throw Error(`O IP ${ip} não está conectado neste computador. Ligue a VPN e confira o IP do anfitrião.`);}
