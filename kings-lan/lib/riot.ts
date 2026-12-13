export class RiotError extends Error {
 status:number;retryAfter:number;upstreamStatus:number; constructor(message:string,status=502,retryAfter=0,upstreamStatus=0){super(message);this.status=status;this.retryAfter=retryAfter;this.upstreamStatus=upstreamStatus}
}
export async function riotGet(url:string,key:string,timeoutMs=12000):Promise<any>{
 let endpoint:URL;try{endpoint=new URL(url)}catch{throw new RiotError('Endereço da Riot inválido.',400)}
 if(endpoint.protocol!=='https:'||!['br1.api.riotgames.com','americas.api.riotgames.com'].includes(endpoint.hostname)||endpoint.port||endpoint.username||endpoint.password||!/^\/(?:lol|riot)\//.test(endpoint.pathname))throw new RiotError('A chave só pode ser enviada aos servidores oficiais da Riot.',400);
 let r:Response;
 try{r=await fetch(url,{headers:{'X-Riot-Token':key},redirect:'manual',signal:AbortSignal.timeout(timeoutMs)})}catch{throw new RiotError('A Riot não respondeu a tempo. Tente novamente.');}
 if(!r.ok){const retry=Math.min(3600,Math.max(1,Number(r.headers.get('Retry-After'))||60));throw new RiotError(r.status===429?`Limite da Riot atingido. Aguarde ${retry} segundos.`:r.status===404?'Conta não encontrada. Confira o Riot ID e se a conta pertence ao servidor BR.':r.status===401?'A Riot não autenticou a chave (401). Confira se ela foi copiada inteira e continua ativa no Developer Portal.':r.status===403?'A Riot recusou o acesso (403). Isso pode indicar expiração, permissão do aplicativo ou bloqueio da requisição; a resposta não confirma sozinha que a chave está incorreta. Confira o acesso a League of Legends no Developer Portal.':'Serviço da Riot indisponível. Tente novamente.',r.status===429?429:r.status===404?404:r.status===401||r.status===403?422:502,r.status===429?retry:0,r.status);}
 try{return await r.json()}catch{throw new RiotError('A Riot retornou uma resposta inesperada. Tente novamente; isso não confirma problema na chave.')}
}
export async function validateRiotKey(key:string){
 // Status is public and cannot prove that this credential authorizes player data.
 const data=await riotGet('https://br1.api.riotgames.com/lol/league/v4/challengerleagues/by-queue/RANKED_SOLO_5x5',key);
 if(!data||typeof data!=='object'||!Array.isArray(data.entries)||data.queue!=='RANKED_SOLO_5x5')throw new RiotError('A Riot não confirmou o acesso aos dados de League of Legends. Nenhuma chave foi substituída.');
}
export async function fetchPlayer(riotId:string,key:string){
 const index=riotId.lastIndexOf('#');if(index<1)throw new RiotError('Use Nome#TAG no Riot ID.',400);
 const name=riotId.slice(0,index),tag=riotId.slice(index+1);
 const account=await riotGet(`https://americas.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`,key);
 const summoner=await riotGet(`https://br1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(account.puuid)}`,key);
 const ranks=await riotGet(`https://br1.api.riotgames.com/lol/league/v4/entries/by-puuid/${encodeURIComponent(account.puuid)}`,key);
 if(!account.puuid||!Number.isFinite(summoner.summonerLevel)||!Array.isArray(ranks))throw new RiotError('Resposta incompleta da Riot. Nenhum dado foi substituído.');
 return {puuid:account.puuid,riotId:`${account.gameName||name}#${account.tagLine||tag}`,level:summoner.summonerLevel,icon:summoner.profileIconId,ranks:ranks.map((r:any)=>({queueType:r.queueType,tier:r.tier,rank:r.rank,leaguePoints:r.leaguePoints,wins:r.wins,losses:r.losses})),region:'BR1',updatedAt:new Date().toISOString()};
}
export async function encrypt(value:string,secret:string){
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(secret),c=>c.charCodeAt(0)),'AES-GCM',false,['encrypt']);const iv=crypto.getRandomValues(new Uint8Array(12));const result=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(value));return JSON.stringify({iv:Array.from(iv),data:Array.from(new Uint8Array(result))});
}
export async function decrypt(value:string,secret:string){
 const v=JSON.parse(value);const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(secret),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(v.iv)},key,new Uint8Array(v.data)));
}

