const initialized=new WeakSet<object>();
let lastPruned=0;
export async function allowAction(db:any,identity:string,limit=60,now=Date.now(),background?:(task:Promise<unknown>)=>void){
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(identity))),n=>n.toString(16).padStart(2,'0')).join('');
 if(!initialized.has(db)){
  await db.prepare('CREATE TABLE IF NOT EXISTS arena_rate (id TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)').run();
  initialized.add(db);
 }
 const window=Math.floor(now/60000),id=hash+':'+window;
 const row=await db.prepare('INSERT INTO arena_rate (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind(id,(window+2)*60000).first();
 if(now-lastPruned>=60000){
  lastPruned=now;
  const prune=db.prepare('DELETE FROM arena_rate WHERE expires<?').bind(now).run();
  if(background)background(prune.catch(()=>{lastPruned=0}));else await prune;
 }
 return row.count<=limit;
}
