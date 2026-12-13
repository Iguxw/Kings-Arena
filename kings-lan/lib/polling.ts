// Target intervals include request time, so a slow response does not add a second full delay.
export function nextPollDelay(sent:number,received:number,target:number){return Math.max(100,target-Math.max(0,received-sent))}
export async function roomReplyTag(revision:number,roomId:string,sessionHash:string){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([revision,roomId,sessionHash])));return '"'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')+'"'}
