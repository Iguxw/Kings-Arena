import {test} from 'node:test';import assert from 'node:assert/strict';
import {RequestError,readJsonLimited,assertSameOrigin,secureResponse,publicError} from '../lib/request-security.ts';
const request=(body,headers={})=>new Request('https://arena.test/api/arena',{method:'POST',headers:{'Content-Type':'application/json',...headers},body});
test('request limits count real UTF-8 bytes even if Content-Length lies or is absent',async()=>{
 const body=JSON.stringify({name:'é'.repeat(20)});await assert.rejects(()=>readJsonLimited(request(body,{'Content-Length':'1'}),40),e=>e instanceof RequestError&&e.status===413);
 assert.deepEqual(await readJsonLimited(request('{"ok":true}'),11),{ok:true});
 await assert.rejects(()=>readJsonLimited(request('{}',{'Content-Length':'9999'}),40),e=>e.status===413);
});
test('invalid roots, malformed JSON and unsupported content types fail before business commands',async()=>{for(const b of ['null','[]','false','1','{broken'])await assert.rejects(()=>readJsonLimited(request(b),100),e=>e.status===400);await assert.rejects(()=>readJsonLimited(request('{}',{'Content-Type':'text/plain'}),100),e=>e.status===415);});
test('writes require exact origin and fail closed when Origin is missing',()=>{for(const origin of [undefined,'null','https://arena.test.evil.test','https://evil.test','http://arena.test'])assert.throws(()=>assertSameOrigin(request('{}',origin?{Origin:origin}:{})),e=>e.status===403);assert.doesNotThrow(()=>assertSameOrigin(request('{}',{Origin:'https://arena.test'})));});
test('private APIs always disable caching and browser referrers without changing their response',async()=>{const r=secureResponse(Response.json({ok:true}),'/api/arena');assert.equal(r.headers.get('Cache-Control'),'private, no-store');assert.equal(r.headers.get('Referrer-Policy'),'no-referrer');assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');assert.match(r.headers.get('Permissions-Policy'),/camera=\(\)/);assert.deepEqual(await r.json(),{ok:true});});
test('internal storage/parser errors are not reflected to visitors',()=>{assert.equal(publicError(new Error('D1_ERROR: SQL query table private_state')),'Não foi possível concluir a solicitação.');assert.equal(publicError(new Error("Cannot read properties of undefined")),'Não foi possível concluir a solicitação.');assert.equal(publicError(new RequestError('JSON inválido.')),'JSON inválido.');});
