import type {ObservedGame} from './composition-statistics';
type Model={games:number;validationGames:number;brier:number|null;weights:Map<string,number>;counts:Map<string,number>;validated:boolean};
const cache=new Map<string,Model>(),sigmoid=(n:number)=>1/(1+Math.exp(-Math.max(-20,Math.min(20,n))));
export const minimumModelGames=1000;
// Symmetric champion-only logistic regression: no scores, accounts, mastery or manual weights.
export function compositionModel(games:ObservedGame[]){
 const key=games.map(g=>g.id+':'+g.winner+':'+g.patch+':'+g.blue.join(',')+':'+g.red.join(',')).join('|');const saved=cache.get(key);if(saved)return saved;
 const model:Model={games:games.length,validationGames:0,brier:null,weights:new Map(),counts:new Map(),validated:false};
 if(games.length>=minimumModelGames){const sorted=[...games].sort((a,b)=>a.playedAt-b.playedAt||a.id.localeCompare(b.id)),cut=Math.floor(sorted.length*.8),train=sorted.slice(0,cut),test=sorted.slice(cut),ids=[...new Set(train.flatMap(g=>[...g.blue,...g.red]))],index=new Map(ids.map((id,i)=>[id,i])),weights=new Float64Array(ids.length),rows=train.map(g=>({a:g.blue.map(id=>index.get(id)!),b:g.red.map(id=>index.get(id)!),y:g.winner==='blue'?1:0}));
  for(const g of train)for(const id of [...g.blue,...g.red])model.counts.set(id,(model.counts.get(id)||0)+1);
  for(let epoch=0;epoch<160;epoch++){const gradient=new Float64Array(weights.length);for(const r of rows){const score=r.a.reduce((n,i)=>n+weights[i],0)-r.b.reduce((n,i)=>n+weights[i],0),error=sigmoid(score)-r.y;for(const i of r.a)gradient[i]+=error;for(const i of r.b)gradient[i]-=error}for(let i=0;i<weights.length;i++)weights[i]-=.8*(gradient[i]/rows.length+.02*weights[i])}
  model.weights=new Map(ids.map((id,i)=>[id,weights[i]]));model.validationGames=test.length;
  const supported=test.filter(g=>[...g.blue,...g.red].every(id=>model.weights.has(id)));if(supported.length>=100){model.brier=supported.reduce((n,g)=>{const p=sigmoid(g.blue.reduce((n,id)=>n+model.weights.get(id)!,0)-g.red.reduce((n,id)=>n+model.weights.get(id)!,0));return n+(p-(g.winner==='blue'?1:0))**2},0)/supported.length;model.validationGames=supported.length;model.validated=model.brier<.25}
 }
 if(cache.size>=4)cache.delete(cache.keys().next().value!);cache.set(key,model);return model;
}
export function estimateComposition(games:ObservedGame[],blue:string[],red:string[]){const model=compositionModel(games),complete=blue.length===5&&red.length===5,status=!complete?'drafting':model.games<minimumModelGames?'collecting':!model.validated?'unvalidated':[...blue,...red].some(id=>(model.counts.get(id)||0)<30)?'unsupported':'ready',rate=status==='ready'?100*sigmoid(blue.reduce((n,id)=>n+model.weights.get(id)!,0)-red.reduce((n,id)=>n+model.weights.get(id)!,0)):null;return{status,rate,games:model.games,validationGames:model.validationGames,brier:model.brier}}
