import https from 'node:https';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {X509Certificate} from 'node:crypto';

export const localEndpoint='https://127.0.0.1:2999/liveclientdata/allgamedata';
export const destination='http://127.0.0.1:5173/api/live-ingest';
export function allowedDestination(value){try{const u=new URL(value),[a,b]=u.hostname.split('.').map(Number);return u.protocol==='http:'&&!u.username&&!u.password&&u.pathname==='/api/live-ingest'&&!u.search&&!u.hash&&!!u.port&&Number(u.port)>=1024&&(u.hostname==='127.0.0.1'||a===10||a===172&&b>=16&&b<=31||a===192&&b===168||a===100&&b>=64&&b<=127||a===25||a===26)&&/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)}catch{return false}}
export function transportFrame(game,sequence=Date.now()){
 const result={sequence,status:'waiting'};
 if(!game?.allPlayers?.length)return result;
 if(!Array.isArray(game.allPlayers)||game.allPlayers.length!==10)throw Error('Aguardando dez jogadores no Summoner’s Rift.');
 const data=game.gameData||{};
 return {...result,status:'live',gameData:{gameTime:data.gameTime,gameMode:data.gameMode,mapNumber:data.mapNumber},allPlayers:game.allPlayers.map(p=>({riotId:p.riotId||p.summonerName,rawChampionName:p.rawChampionName,championName:p.championName,team:p.team,position:p.position,isBot:p.isBot,isDead:p.isDead,respawnTimer:p.respawnTimer,level:p.level,items:(p.items||[]).slice(0,7).map(x=>({itemID:x.itemID})),scores:Object.fromEntries(['kills','deaths','assists','creepScore'].map(k=>[k,p.scores?.[k]]))}))};
}
export function readConfiguration(filename){
 if(fs.statSync(filename).size>20000)throw Error('Arquivo de conexão inválido.');
 const c=JSON.parse(fs.readFileSync(filename,'utf8').replace(/^\uFEFF/,''));
 if(c.version!==1||!allowedDestination(c.endpoint)||!/^[a-f0-9]{64}$/.test(c.token)||!Number.isFinite(c.expiresAt))throw Error('Use o arquivo Kings-conexao.json gerado no controlador.');
 if(c.expiresAt<=Date.now())throw Error('A conexão expirou. Gere outra no controlador.');
 return c;
}
export function requestJson(url,options={},body,limit=1500000){
 return new Promise((resolve,reject)=>{
  const request=(new URL(url).protocol==='http:'?http:https).request(url,{...options,rejectUnauthorized:true,timeout:options.timeout||8000},response=>{
   let size=0;const chunks=[];response.on('data',chunk=>{size+=chunk.length;if(size>limit){response.destroy(Error('Resposta excedeu o limite.'));return}chunks.push(chunk)});
   response.on('error',reject);response.on('end',()=>{let data;try{data=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return reject(Error('O serviço não retornou dados válidos.'))}resolve({status:response.statusCode,data,tlsValidated:response.socket?.authorized!==false})});
  });
  request.on('timeout',()=>request.destroy(Error('Tempo de conexão esgotado.')));request.on('error',reject);if(body)request.write(body);request.end();
 });
}
export async function readLocalGame(){
 const ca=new X509Certificate(fs.readFileSync(new URL('./riot-root.cer',import.meta.url))).toString();
 const response=await requestJson(localEndpoint,{ca,timeout:3000});
 if(response.status!==200)throw Error('Aguardando a API local do LoL.');return response.data;
}
export function newestConnection(home=os.homedir()){
 const directories=[path.join(home,'Desktop','Kings'),path.join(home,'Downloads'),path.join(home,'Desktop')];
 const candidates=[];
 for(const directory of directories){
  let names;
  try{names=fs.readdirSync(directory)}catch{continue}
  for(const name of names){
   if(!/^Kings-conexao(?: \(\d+\))?\.json$/i.test(name))continue;
   const file=path.join(directory,name);
   try{
    const {expiresAt}=readConfiguration(file);
    candidates.push({file,expiresAt,modified:fs.statSync(file).mtimeMs});
   }catch{}
  }
 }
 candidates.sort((a,b)=>b.expiresAt-a.expiresAt||b.modified-a.modified);
 if(!candidates.length)throw Error('Gere a conexão no controlador, clique em Baixar Kings-conexao.json e salve em Kings, Downloads ou na Área de Trabalho.');
 return candidates[0].file;
}
export async function main(args=process.argv.slice(2)){
 if(args[0]==='--check'){const g=await readLocalGame();console.log(JSON.stringify({tlsValidated:true,players:g.allPlayers?.length||0,time:g.gameData?.gameTime||0,map:g.gameData?.mapNumber}));return}
 const stateDir=path.join(path.dirname(fileURLToPath(import.meta.url)),'.observer-state');fs.mkdirSync(stateDir,{recursive:true});
 const stopFile=path.join(stateDir,'stop'),statusFile=path.join(stateDir,'status.json'),lockFile=path.join(stateDir,'lock.json');
 if(args.includes('--stop')){fs.writeFileSync(stopFile,'stop');console.log('Pedido de encerramento enviado.');return}
 const configIndex=args.indexOf('--config'),filename=configIndex>=0?path.resolve(args[configIndex+1]||''):args.includes('--auto')?newestConnection():null;
 if(!filename)throw Error('Informe --config ou gere uma conexão e use --auto.');
 const config=readConfiguration(filename);
 if(fs.existsSync(lockFile)){try{const previous=JSON.parse(fs.readFileSync(lockFile,'utf8'));process.kill(previous.pid,0);console.log('O conector já está em execução.');return}catch{fs.rmSync(lockFile,{force:true})}}
 const lock=fs.openSync(lockFile,'wx');fs.writeSync(lock,JSON.stringify({pid:process.pid}));fs.closeSync(lock);fs.rmSync(stopFile,{force:true});
 let stopping=false,last='';const stop=()=>{stopping=true};process.on('SIGINT',stop);process.on('SIGTERM',stop);
 const status=(state,message,extra={})=>{const data={state,message,updatedAt:Date.now(),pid:process.pid,...extra};fs.writeFileSync(statusFile,JSON.stringify(data));if(message!==last){console.log(new Date().toLocaleTimeString('pt-BR'),message);last=message}};
 try{
  status('starting','Conector iniciado. Aguardando leitura do LoL.');
  while(!stopping&&!fs.existsSync(stopFile)&&Date.now()<config.expiresAt){
   let game=null;try{game=await readLocalGame()}catch{}
   try{
    const frame=transportFrame(game),body=JSON.stringify(frame);if(Buffer.byteLength(body)>24000)throw Error('Dados excederam o limite.');
    const response=await requestJson(config.endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-Live-Key':config.token},timeout:10000},body,4000);
    if([403,409].includes(response.status)){status('blocked',response.data.error||'Gere outra conexão no controlador.');return}
    if(response.status===422||response.status===400){status('mismatch',response.data.error||'Confira os jogadores e lados no controlador.');await new Promise(r=>setTimeout(r,5000))}
    else if(response.status===429){status('retry','Aguardando o limite do serviço.');for(let i=0;i<60&&!stopping&&!fs.existsSync(stopFile);i++)await new Promise(r=>setTimeout(r,1000))}
    else if(response.status!==200){status('retry','Site temporariamente indisponível. Tentando reconectar.')}
    else status(frame.status,frame.status==='live'?'Conectado. Dados enviados ao overlay.':'Conectado ao site. Aguardando a partida no LoL.',{players:frame.allPlayers?.length||0,gameTime:frame.gameData?.gameTime||0});
   }catch{status('retry','Conexão interrompida. Tentando reconectar.')}
   for(let i=0;i<20&&!stopping&&!fs.existsSync(stopFile);i++)await new Promise(r=>setTimeout(r,100));
  }
  status('stopped',Date.now()>=config.expiresAt?'Conexão expirada. Gere outra no controlador.':'Conector encerrado.');
 }finally{fs.rmSync(lockFile,{force:true});fs.rmSync(stopFile,{force:true});process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop)}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error(error.message);process.exitCode=1});
