import {test} from 'node:test';import assert from 'node:assert/strict';import gateway from './index.js';
const origin='https://transmissao.example.com',env={SOURCE_AUTH:'internal-auth',BROADCAST_SERVICE_KEY:'internal-service'};
test('live ingress accepts only POST, requires a private key, rejects browser origins and bounds bodies',async()=>{
 for(const [method,headers,status] of [['GET',{},405],['POST',{},403],['POST',{'X-Live-Key':'a'.repeat(64),Origin:origin},403]]){const r=await gateway.fetch(new Request(origin+'/api/live-ingest',{method,headers}),env);assert.equal(r.status,status)}
 const r=await gateway.fetch(new Request(origin+'/api/live-ingest',{method:'POST',headers:{'X-Live-Key':'a'.repeat(64)},body:'x'.repeat(24001)}),env);assert.equal(r.status,413);
 assert.equal((await gateway.fetch(new Request(origin+'/api/live'),env)).status,404);
});
test('live data forwarding strips client headers, keeps authentication internal and rejects upstream redirects',async()=>{
 const original=globalThis.fetch;let calls=0;globalThis.fetch=async(url,options)=>{calls++;assert.equal(url,'https://arena.example.com/api/live-ingest');assert.equal(options.headers['X-Live-Key'],'a'.repeat(64));assert.equal(options.headers['X-Arena-Broadcast'],'internal-service');assert.equal(options.headers['oai-authenticated-user-id'],undefined);assert.equal(options.headers.Origin,undefined);assert.equal(options.redirect,'manual');return calls===1?Response.json({ok:true}):new Response(null,{status:302,headers:{Location:'https://outside.test'}})};
 try{for(const expected of [200,503]){const r=await gateway.fetch(new Request(origin+'/api/live-ingest',{method:'POST',headers:{'X-Live-Key':'a'.repeat(64),'oai-authenticated-user-id':'forged'},body:'{}'}),env);assert.equal(r.status,expected);assert.ok(!JSON.stringify([...r.headers]).includes('internal-'));assert.ok(!r.headers.has('Access-Control-Allow-Origin'))}}finally{globalThis.fetch=original}
});
test('new live overlay path is allowed with a stage; the root and unknown admin routes stay denied',async()=>{assert.equal((await gateway.fetch(new Request(origin+'/ao-vivo'),env)).status,403);assert.equal((await gateway.fetch(new Request(origin+'/'),env)).status,403);assert.equal((await gateway.fetch(new Request(origin+'/api/arena'),env)).status,404)});
