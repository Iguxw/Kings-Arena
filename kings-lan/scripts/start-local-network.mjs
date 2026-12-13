import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { readOrigin,assertAssigned } from './local-network-config.mjs';
if(!existsSync('.env.local')||!existsSync('.dev.vars'))throw Error('Execute scripts/setup-local-network.ps1 antes de iniciar.');
const origin=readOrigin();assertAssigned(origin);
const vars=readFileSync('.dev.vars','utf8');
for(const key of ['LOCAL_ADMIN_PASSWORD','BROADCAST_SERVICE_KEY','INTEGRATION_ENCRYPTION_KEY'])if(!new RegExp(`^${key}=.+$`,'m').test(vars))throw Error('Configuração incompleta: '+key);
process.env.VITE_LOCAL_OUTPUT_ORIGIN=origin;
process.env.XDG_CONFIG_HOME=path.resolve('.sites-runtime/xdg');
mkdirSync(process.env.XDG_CONFIG_HOME,{recursive:true});
process.argv=[process.execPath,'vite','--host',new URL(origin).hostname,'--port',new URL(origin).port,'--strictPort'];
await import('../node_modules/vite/bin/vite.js');

