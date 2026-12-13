import type { Plugin } from 'vite';
// The development explorer exposes binding data. It must never be reachable on
// the shared VPN listener. Block tool endpoints before framework middleware.
export function localNetworkGuard():Plugin{return {name:'kings-lan-guard',enforce:'pre',configureServer(server){server.middlewares.use((req,res,next)=>{let path='';try{path=decodeURIComponent(new URL(req.url||'/', 'http://local.invalid').pathname).replace(/\\/g,'/').toLowerCase();}catch{res.statusCode=400;res.end();return;}
 if(path.startsWith('/cdn-cgi/')||path.includes('/.dev.vars')||path.includes('/.env')||path.includes('/.wrangler/')||path.includes('/.sites-runtime/')||path.includes('/.git/')||path.includes('/.vite-lan-cache/')||/\/kings-conexao[^/]*\.json$/.test(path)||/\.(?:sqlite\d*|db|pem|key)(?:$|\/)/.test(path)){res.statusCode=404;res.end();return;}
 next();});}}}
