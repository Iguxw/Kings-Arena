export class RequestError extends Error {status:number;constructor(message:string,status=400){super(message);this.status=status}}
export function assertSameOrigin(req:Request){if(req.headers.get('origin')!==new URL(req.url).origin)throw new RequestError('Origem inválida.',403)}
export async function readJsonLimited(req:Request,maxBytes:number){
 const type=req.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
 if(type!=='application/json')throw new RequestError('Envie uma solicitação JSON.',415);
 const declared=Number(req.headers.get('content-length'));if(Number.isFinite(declared)&&declared>maxBytes)throw new RequestError('Solicitação muito grande.',413);
 const reader=req.body?.getReader();if(!reader)throw new RequestError('Solicitação vazia.');let size=0;const chunks:Uint8Array[]=[];
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes){await reader.cancel();throw new RequestError('Solicitação muito grande.',413)}chunks.push(value)}
 const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.byteLength}
 let body:any;try{body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw new RequestError('JSON inválido.')}
 if(!body||typeof body!=='object'||Array.isArray(body))throw new RequestError('Solicitação inválida.');return body;
}
export function errorStatus(e:unknown,fallback=400){return e instanceof RequestError?e.status:fallback}
export function publicError(e:unknown,fallback='Não foi possível concluir a solicitação.'){
 if(!(e instanceof Error)||/D1_|SQLITE|SQL syntax|bind\(|Cannot read|not a function|Unexpected token|JSON at position/i.test(e.message))return fallback;
 return e.message;
}
export function secureResponse(response:Response,path:string){const headers=new Headers(response.headers);headers.set('Referrer-Policy','no-referrer');headers.set('X-Content-Type-Options','nosniff');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(path.startsWith('/api/')){headers.set('Cache-Control','private, no-store');headers.set('Vary','Cookie, oai-authenticated-user-id, X-Arena-Viewer, X-Room-Link, X-Captain-Key')}
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
