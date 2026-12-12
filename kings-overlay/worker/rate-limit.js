// Bound memory per worker; limits are per trusted edge IP, never an arbitrary client header.
const buckets=new Map();
const recentValid=new Map();
export function invalidRequestsBlocked(ip,path,now=Date.now()){if(!ip)return false;const entry=buckets.get(ip+path+':invalid');return entry?.minute===Math.floor(now/60000)&&entry.count>=30}
export function recordInvalidRequest(ip,path,now=Date.now()){return allowEdgeRequest(ip?ip+path:'','invalid',now)}
// This cache only exempts proven working sources from a bad-guess throttle.
// Every request still goes upstream for authorization and revocation checks.
export function recentlyValid(ip,credential,now=Date.now()){return !!credential&&(recentValid.get(ip+':'+credential)||0)>now}
export function rememberCredential(ip,credential,valid,now=Date.now()){
 if(!credential)return;const key=ip+':'+credential;if(!valid){recentValid.delete(key);return}recentValid.set(key,now+120000);
 if(recentValid.size>5000){for(const [k,expires] of recentValid)if(expires<=now)recentValid.delete(k);if(recentValid.size>5000)recentValid.delete(recentValid.keys().next().value)}
}
export function allowEdgeRequest(ip,kind,now=Date.now()){
 if(!ip)return true;const minute=Math.floor(now/60000),key=ip+':'+kind,limit=kind==='live'?90:kind==='preview'?180:kind==='write'?60:kind==='invalid'?30:900;
 const old=buckets.get(key),entry=old?.minute===minute?old:{minute,count:0};entry.count++;buckets.set(key,entry);
 if(buckets.size>5000){for(const [k,v] of buckets)if(v.minute<minute)buckets.delete(k);if(buckets.size>5000)buckets.delete(buckets.keys().next().value)}
 return entry.count<=limit;
}
