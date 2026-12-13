import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { vpnOrigin, readOrigin, assertAssigned } from './local-network-config.mjs';
const ip=process.argv[2],origin=ip?vpnOrigin(ip.includes('://')?ip:`http://${ip}:5173`):readOrigin();
assertAssigned(origin);
writeFileSync('.env.local',`VITE_LOCAL_OUTPUT_ORIGIN=${origin}\n`);
if(!existsSync('.dev.vars')){
 const password=randomBytes(18).toString('base64url');
 writeFileSync('.dev.vars',`LOCAL_ADMIN_PASSWORD=${password}\nBROADCAST_SERVICE_KEY=${randomBytes(32).toString('hex')}\nINTEGRATION_ENCRYPTION_KEY=${randomBytes(32).toString('base64')}\n`,{flag:'wx',mode:0o600});
 console.log('Senha local do organizador (guarde em segurança): '+password);
}else console.log('Configuração e senha existentes preservadas. Veja LOCAL_ADMIN_PASSWORD em .dev.vars caso precise recuperar a senha.');
console.log(`Endereço: ${origin}\nExecute npm run dev:lan. Não publique .dev.vars nem a base local.`);
